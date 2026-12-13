import React, { useEffect, useRef, useState } from "react";
import {
  FileText,
  Receipt,
  HeartPulse,
  Upload,
  Download,
  ShieldCheck,
  RefreshCw,
  Plus,
  LockKeyhole,
  AlertCircle,
  MessageCircle,
  Send,
  CalendarClock,
  Images,
  Columns,
  ZoomIn,
  ZoomOut,
  RotateCw,
  ScanLine,
} from "lucide-react";
import { dentalApi } from "./api.js";
import { normaliseList } from "./data.js";

const PRIVATE_DOCUMENTS_READY =
  import.meta.env.VITE_PRIVATE_DOCUMENT_STORAGE_READY === "true" &&
  import.meta.env.VITE_DOCUMENT_MALWARE_SCANNING_READY === "true";

const inr = (paise) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format((Number(paise) || 0) / 100);

const dateLabel = (value) => {
  const date = new Date(value || "");
  return Number.isFinite(date.getTime())
    ? date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
    : "Date not recorded";
};

const idempotencyKey = (prefix) =>
  `${prefix}-${globalThis.crypto?.randomUUID?.() || Date.now() + "-" + Math.random().toString(36).slice(2)}`;

function StateMessage({ children, error = false }) {
  return (
    <div className={error ? "care-state care-error" : "care-state"} role={error ? "alert" : "status"}>
      {error ? <AlertCircle size={18} /> : <LockKeyhole size={18} />}
      <span>{children}</span>
    </div>
  );
}

function CareHeader({ eyebrow, title, description, action }) {
  return (
    <div className="care-header">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

function downloadInNewTab(url) {
  const popup = window.open("about:blank", "_blank");
  if (popup) {
    popup.opener = null;
    popup.location.href = url;
  }
  return Boolean(popup);
}

export function DoctorCareManagement({ page, token, activePatient, ping }) {
  const [plans, setPlans] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [loadedScope, setLoadedScope] = useState("");
  const [busy, setBusy] = useState(false);
  const [planTitle, setPlanTitle] = useState("");
  const [planSummary, setPlanSummary] = useState("");
  const [planItem, setPlanItem] = useState("");
  const [invoiceDescription, setInvoiceDescription] = useState("");
  const [invoiceAmount, setInvoiceAmount] = useState("");
  const [taxPercent, setTaxPercent] = useState("0");
  const [receiptDraft, setReceiptDraft] = useState({});
  const [uploadFile, setUploadFile] = useState(null);
  const scopeKey = `${token || ""}:${page}:${activePatient?.id || ""}:${refreshKey}`;

  useEffect(() => {
    let live = true;
    if (!activePatient?.id || !token) {
      setPlans([]);
      setInvoices([]);
      setDocuments([]);
      setLoading(false);
      setError("");
      setLoadedScope(scopeKey);
      return () => { live = false; };
    }
    setLoading(true);
    setLoadedScope("");
    setPlans([]);
    setInvoices([]);
    setDocuments([]);
    setError("");
    const load = async () => {
      try {
        if (page === "treatments") {
          const response = await dentalApi.doctorTreatmentPlans(token, activePatient.id);
          if (live) setPlans(normaliseList(response));
        } else if (page === "billing") {
          const response = await dentalApi.doctorInvoices(token, activePatient.id);
          if (live) setInvoices(normaliseList(response));
        } else if (page === "files") {
          const response = await dentalApi.doctorDocuments(token, activePatient.id);
          if (live) setDocuments(normaliseList(response));
        }
      } catch (err) {
        if (live) setError(err.message || "The clinic service could not load this section.");
      } finally {
        if (live) {
          setLoading(false);
          setLoadedScope(scopeKey);
        }
      }
    };
    load();
    return () => { live = false; };
  }, [page, token, activePatient?.id, refreshKey, scopeKey]);

  const refresh = () => setRefreshKey((value) => value + 1);

  if (!activePatient) {
    return (
      <>
        <CareHeader eyebrow="PATIENT CARE" title={page === "treatments" ? "Treatment plans" : page === "billing" ? "Billing & invoices" : "Private documents"} description="Choose a clinic patient before opening their protected records." />
        <StateMessage>Select a patient from the clinical workspace or patient directory. No sample clinical or financial records are displayed.</StateMessage>
      </>
    );
  }

  if (loading || loadedScope !== scopeKey) {
    return <StateMessage>Loading this patient's protected clinic records…</StateMessage>;
  }

  const patientLabel = activePatient.name || activePatient.id;

  if (page === "treatments") {
    const createPlan = async (event) => {
      event.preventDefault();
      if (planTitle.trim().length < 2 || planItem.trim().length < 1) {
        ping("Add a plan title and at least one treatment item.");
        return;
      }
      setBusy(true);
      try {
        await dentalApi.createTreatmentPlan(token, activePatient.id, {
          title: planTitle.trim(),
          summary: planSummary.trim(),
          items: [{ description: planItem.trim() }],
        });
        setPlanTitle("");
        setPlanSummary("");
        setPlanItem("");
        refresh();
        ping("Draft treatment plan saved privately.");
      } catch (err) {
        setError(err.message);
      } finally {
        setBusy(false);
      }
    };
    return (
      <>
        <CareHeader eyebrow="CLINICAL CARE" title="Treatment plans" description={`Clinician-authored care plans for ${patientLabel}. Treatment plans remain private to the Doctor workspace; patient sharing is not enabled.`} action={<button className="outline" onClick={refresh}><RefreshCw size={16} /> Refresh</button>} />
        {error && <StateMessage error>{error}</StateMessage>}
        {loading ? <StateMessage>Loading treatment plans from the clinic record…</StateMessage> : (
          <div className="care-grid">
            <section className="panel care-panel">
              <div className="care-panel-heading"><HeartPulse /><div><h2>Plans for this patient</h2><p>{plans.length} persistent plan{plans.length === 1 ? "" : "s"}</p></div></div>
              {plans.length ? plans.map((plan) => (
                <article className="care-record" key={plan.id}>
                  <div className="care-record-top"><div><b>{plan.title}</b><small>{plan.status.replaceAll("_", " ")} · Version {plan.version}</small></div><span className="care-pill private">{plan.patient_visible ? "Legacy share flag disabled" : "Clinic only"}</span></div>
                  {plan.summary && <p>{plan.summary}</p>}
                  <ul>{(plan.items || []).map((item) => <li key={item.id}>{item.description}{item.tooth_fdi ? ` · Tooth ${item.tooth_fdi}` : ""}</li>)}</ul>
                  {plan.patient_visible && <small className="care-hint">No patient access is available; this legacy visibility flag is ignored.</small>}
                </article>
              )) : <StateMessage>No treatment plans have been created for this patient.</StateMessage>}
            </section>
            <section className="panel care-panel">
              <div className="care-panel-heading"><Plus /><div><h2>Create a treatment plan</h2><p>New plans are private drafts.</p></div></div>
              <form className="care-form" onSubmit={createPlan}>
                <label>Plan title<input value={planTitle} onChange={(e) => setPlanTitle(e.target.value)} required maxLength={160} placeholder="e.g. Initial restorative care" /></label>
                <label>Clinical summary<textarea value={planSummary} onChange={(e) => setPlanSummary(e.target.value)} maxLength={2000} rows={3} placeholder="A concise clinician-authored summary" /></label>
                <label>First treatment item<input value={planItem} onChange={(e) => setPlanItem(e.target.value)} required maxLength={500} placeholder="e.g. Clinical examination" /></label>
                <button className="primary" disabled={busy}><Plus size={16} /> Save private draft</button>
              </form>
            </section>
          </div>
        )}
      </>
    );
  }

  if (page === "billing") {
    const createInvoice = async (event) => {
      event.preventDefault();
      const rupees = Number(invoiceAmount);
      const tax = Number(taxPercent);
      if (!invoiceDescription.trim() || !Number.isFinite(rupees) || rupees <= 0 || !Number.isFinite(tax) || tax < 0 || tax > 28) {
        ping("Enter a valid invoice description, amount and tax rate.");
        return;
      }
      setBusy(true);
      try {
        await dentalApi.createInvoice(token, activePatient.id, {
          idempotency_key: idempotencyKey("oralyn-invoice"),
          discount_paise: 0,
          patient_note: "",
          items: [{
            description: invoiceDescription.trim(),
            quantity_milli: 1000,
            unit_price_paise: Math.round(rupees * 100),
            tax_rate_bps: Math.round(tax * 100),
          }],
        });
        setInvoiceDescription("");
        setInvoiceAmount("");
        setTaxPercent("0");
        refresh();
        ping("Invoice draft created. Issue it when ready to share.");
      } catch (err) {
        setError(err.message);
      } finally {
        setBusy(false);
      }
    };
    const issueInvoice = async (invoice) => {
      setBusy(true);
      try {
        await dentalApi.issueInvoice(token, invoice.id, {});
        refresh();
        ping("Invoice issued. It remains in the Doctor workspace.");
      } catch (err) {
        setError(err.message);
      } finally {
        setBusy(false);
      }
    };
    const printInvoice = (invoice) => {
      const popup = window.open("", "_blank");
      if (!popup) { ping("Allow pop-ups to print this invoice."); return; }
      popup.opener = null;
      const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
      const money = (paise) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format((Number(paise) || 0) / 100);
      const items = (invoice.items || []).map((item) => `<tr><td>${escapeHtml(item.description || "Dental service")}</td><td class="amount">${money(item.total_paise)}</td></tr>`).join("");
      const issuedDate = invoice.created_at ? new Date(invoice.created_at).toLocaleDateString("en-IN", { day:"2-digit", month:"long", year:"numeric" }) : "—";
      popup.document.write(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Oralyn Invoice ${escapeHtml(invoice.invoice_number)}</title><style>
        *{box-sizing:border-box}body{margin:0;padding:42px;color:#1e293b;font:14px/1.6 Arial,sans-serif}.sheet{max-width:760px;margin:auto}.brand{display:flex;justify-content:space-between;align-items:center;padding-bottom:22px;border-bottom:3px solid #00bfc2}.brand img{width:190px;height:64px;object-fit:contain;object-position:left center}.brand span{color:#547087;font-size:11px;font-weight:700;letter-spacing:.12em}.title{display:flex;justify-content:space-between;gap:20px;margin:32px 0 22px}.title h1{margin:0;color:#102c50;font-size:30px}.meta{color:#64748b;font-size:12px;text-align:right}.patient{padding:17px 20px;border-radius:10px;background:#f1f9fb}.patient b{display:block;color:#102c50;margin-bottom:4px}.patient span{color:#526779}.items{width:100%;border-collapse:collapse;margin:26px 0}.items th,.items td{padding:13px 10px;border-bottom:1px solid #e5eaf0;text-align:left}.items th{color:#526779;font-size:11px;text-transform:uppercase;letter-spacing:.08em}.items .amount{text-align:right;white-space:nowrap}.totals{width:min(100%,330px);margin-left:auto}.totals div{display:flex;justify-content:space-between;padding:7px 0;color:#526779}.totals .grand{margin-top:8px;padding-top:14px;border-top:2px solid #102c50;color:#102c50;font-size:18px;font-weight:800}.note{margin-top:38px;padding-top:17px;border-top:1px solid #e5eaf0;color:#718096;font-size:11px}.note b{color:#102c50}.actions{margin-top:28px;text-align:right}.actions button{padding:10px 18px;border:0;border-radius:7px;background:#102c50;color:white;font-weight:700;cursor:pointer}@media print{body{padding:0}.actions{display:none}.sheet{max-width:none}.brand,.items,.totals,.patient{break-inside:avoid}}
      </style></head><body><main class="sheet"><header class="brand"><img src="/oralyn-approved-master.png" alt="Oralyn"><span>DENTAL CARE · BILLING STATEMENT</span></header><section class="title"><h1>Invoice</h1><div class="meta"><b>${escapeHtml(invoice.invoice_number || "Invoice")}</b><br>Created: ${escapeHtml(issuedDate)}<br>Status: ${escapeHtml(String(invoice.status || "draft").replaceAll("_"," "))}</div></section><section class="patient"><b>Patient</b><span>${escapeHtml(activePatient?.name || activePatient?.full_name || patientLabel || "Patient")}</span></section><table class="items"><thead><tr><th>Description</th><th class="amount">Amount</th></tr></thead><tbody>${items || "<tr><td>Dental services</td><td class='amount'>—</td></tr>"}</tbody></table><section class="totals"><div><span>Paid</span><b>${money(invoice.paid_paise)}</b></div><div><span>Balance due</span><b>${money(invoice.balance_paise)}</b></div><div class="grand"><span>Total</span><b>${money(invoice.total_paise)}</b></div></section><footer class="note"><b>Oralyn</b> · Connected dental practice platform<br>This statement reflects the invoice data currently recorded in the clinic system. For payment queries, contact your clinic.</footer><div class="actions"><button onclick="window.print()">Print / Save as PDF</button></div></main><script>const logo=document.querySelector(".brand img");if(logo.complete){}else logo.onload=()=>{};</script></body></html>`);
      popup.document.close();
    };
    const recordReceipt = async (invoice) => {
      const draft = receiptDraft[invoice.id] || {};
      const amount = Number(draft.amount);
      if (!Number.isFinite(amount) || amount <= 0) {
        ping("Enter the amount received before recording a receipt.");
        return;
      }
      setBusy(true);
      try {
        await dentalApi.recordInvoiceReceipt(token, invoice.id, {
          amount_paise: Math.round(amount * 100),
          method: draft.method || "upi",
          reference: draft.reference || "",
          idempotency_key: idempotencyKey("oralyn-receipt"),
        });
        setReceiptDraft((current) => ({ ...current, [invoice.id]: { method: draft.method || "upi" } }));
        refresh();
        ping("Receipt recorded against the issued invoice.");
      } catch (err) {
        setError(err.message);
      } finally {
        setBusy(false);
      }
    };
    return (
      <>
        <CareHeader eyebrow="PRACTICE FINANCE" title="Billing & invoices" description={`Persistent INR billing for ${patientLabel}. Totals are calculated by the clinic API, never by the browser.`} action={<button className="outline" onClick={refresh}><RefreshCw size={16} /> Refresh</button>} />
        {error && <StateMessage error>{error}</StateMessage>}
        {loading ? <StateMessage>Loading invoices and receipts…</StateMessage> : (
          <div className="care-grid">
            <section className="panel care-panel">
              <div className="care-panel-heading"><Receipt /><div><h2>Patient invoices</h2><p>{invoices.length} persistent invoice{invoices.length === 1 ? "" : "s"}</p></div></div>
              {invoices.length ? invoices.map((invoice) => (
                <article className="care-record" key={invoice.id}>
                  <div className="care-record-top"><div><b>{invoice.invoice_number}</b><small>{invoice.status.replaceAll("_", " ")} · {dateLabel(invoice.created_at)}</small></div><strong>{inr(invoice.total_paise)}</strong></div><button className="outline care-print-invoice" onClick={() => printInvoice(invoice)}><FileText size={15} /> Print / Save PDF</button>
                  <div className="care-finance-row"><span>Paid {inr(invoice.paid_paise)}</span><span>Balance {inr(invoice.balance_paise)}</span></div>
                  <ul>{(invoice.items || []).map((item) => <li key={item.id}>{item.description} · {inr(item.total_paise)}</li>)}</ul>
                  {invoice.status === "draft" && <button className="primary" disabled={busy} onClick={() => issueInvoice(invoice)}>Issue invoice</button>}
                  {["issued", "partially_paid", "overdue"].includes(invoice.status) && (
                    <div className="care-receipt-form">
                      <label>Amount received (₹)<input type="number" min="0.01" step="0.01" value={receiptDraft[invoice.id]?.amount || ""} onChange={(e) => setReceiptDraft((current) => ({ ...current, [invoice.id]: { ...current[invoice.id], amount: e.target.value } }))} /></label>
                      <label>Method<select value={receiptDraft[invoice.id]?.method || "upi"} onChange={(e) => setReceiptDraft((current) => ({ ...current, [invoice.id]: { ...current[invoice.id], method: e.target.value } }))}><option value="upi">UPI</option><option value="cash">Cash</option><option value="bank_transfer">Bank transfer</option><option value="razorpay">Razorpay reference</option><option value="other">Other</option></select></label>
                      <label>Reference (optional)<input value={receiptDraft[invoice.id]?.reference || ""} onChange={(e) => setReceiptDraft((current) => ({ ...current, [invoice.id]: { ...current[invoice.id], reference: e.target.value } }))} maxLength={128} /></label>
                      <button className="outline" disabled={busy} onClick={() => recordReceipt(invoice)}>Record receipt</button>
                    </div>
                  )}
                  {(invoice.receipts || []).map((receipt) => <small className="care-hint" key={receipt.id}>{receipt.receipt_number} · {inr(receipt.amount_paise)} · {receipt.method}</small>)}
                </article>
              )) : <StateMessage>No invoices have been created for this patient.</StateMessage>}
            </section>
            <section className="panel care-panel">
              <div className="care-panel-heading"><Plus /><div><h2>Create an invoice</h2><p>Amounts are submitted in INR and calculated in integer paise by the server.</p></div></div>
              <form className="care-form" onSubmit={createInvoice}>
                <label>Line item<input value={invoiceDescription} onChange={(e) => setInvoiceDescription(e.target.value)} required maxLength={300} placeholder="e.g. Professional cleaning" /></label>
                <label>Amount (₹)<input type="number" min="0.01" step="0.01" value={invoiceAmount} onChange={(e) => setInvoiceAmount(e.target.value)} required /></label>
                <label>Tax rate (%)<input type="number" min="0" max="28" step="0.01" value={taxPercent} onChange={(e) => setTaxPercent(e.target.value)} /></label>
                <button className="primary" disabled={busy}><Plus size={16} /> Create draft invoice</button>
              </form>
              <p className="care-hint">Issuing an invoice keeps it in the Doctor workspace. It does not share patient records or initiate a payment. Receipts record payments already received.</p>
            </section>
          </div>
        )}
      </>
    );
  }

  const uploadDocument = async (event) => {
    event.preventDefault();
    if (!PRIVATE_DOCUMENTS_READY) {
      setError("Private document uploads and sharing are disabled until secure storage and malware scanning are configured and verified.");
      return;
    }
    if (!uploadFile) {
      ping("Choose a PDF or image document first.");
      return;
    }
    const accepted = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
    if (!accepted.includes(uploadFile.type) || uploadFile.size <= 0 || uploadFile.size > 10 * 1024 * 1024) {
      ping("Choose a PDF, JPEG, PNG or WebP file up to 10 MB.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const bytes = await uploadFile.arrayBuffer();
      const digest = await crypto.subtle.digest("SHA-256", bytes);
      const checksum = Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
      const intent = await dentalApi.createDocumentUploadIntent(token, activePatient.id, {
        file_name: uploadFile.name,
        content_type: uploadFile.type,
        size_bytes: uploadFile.size,
        checksum_sha256: checksum,
      });
      const result = intent?.result || intent;
      const uploaded = await fetch(result.upload_url, {
        method: "PUT",
        headers: result.required_headers,
        body: uploadFile,
      });
      if (!uploaded.ok) throw new Error("Private storage rejected the upload. Check the staging bucket CORS policy and signed headers.");
      await dentalApi.completeDocumentUpload(token, result.document.id);
      setUploadFile(null);
      refresh();
      ping("Document verified and stored privately.");
    } catch (err) {
      setError(err.message || "Private document upload failed.");
    } finally {
      setBusy(false);
    }
  };
  const reviewDocument = async (document) => {
    if (!PRIVATE_DOCUMENTS_READY) return;
    setBusy(true);
    setError("");
    try {
      await dentalApi.reviewDocument(token, document.id);
      refresh();
      ping("Document reviewed. It remains private to the Doctor workspace.");
    } catch (err) {
      setError(err.message || "Document review could not be recorded.");
    } finally {
      setBusy(false);
    }
  };
  const downloadDocument = async (document) => {
    if (!PRIVATE_DOCUMENTS_READY) return;
    const popup = window.open("about:blank", "_blank");
    try {
      const response = await dentalApi.doctorDocumentDownloadIntent(token, document.id);
      const url = response?.result?.download_url || response?.result?.url;
      if (!url) throw new Error("The storage service did not return a download link.");
      if (popup) {
        popup.opener = null;
        popup.location.href = url;
      } else {
        throw new Error("Your browser blocked the document tab. Allow pop-ups and try again.");
      }
    } catch (err) {
      if (popup) popup.close();
      setError(err.message);
    }
  };
  return (
    <>
      <CareHeader eyebrow="SECURE CLINICAL FILES" title="Private documents" description={PRIVATE_DOCUMENTS_READY ? `Verified, tenant-scoped files for ${patientLabel}. Documents remain private to the Doctor workspace; patient sharing is deferred until scoped, expiring links are implemented.` : `Secure storage and fail-closed malware scanning are not enabled for ${patientLabel}. Upload, download and review actions are disabled. Patient-specific sharing is separately deferred.`} action={<button className="outline" onClick={refresh}><RefreshCw size={16} /> Refresh</button>} />
      {error && <StateMessage error>{error}</StateMessage>}
      <div className="care-grid">
        <section className="panel care-panel">
          <div className="care-panel-heading"><FileText /><div><h2>Documents for this patient</h2><p>{documents.length} document{documents.length === 1 ? "" : "s"}</p></div></div>
          {loading ? <StateMessage>Loading private document metadata…</StateMessage> : documents.length ? documents.map((document) => (
            <article className="care-record" key={document.id}>
              <div className="care-record-top"><div><b>{document.file_name}</b><small>{document.content_type} · {Math.ceil(document.size_bytes / 1024)} KB · {dateLabel(document.created_at)}</small></div><span className="care-pill private">{document.patient_visible ? "Legacy share flag disabled" : document.reviewed_at ? "Reviewed · clinic only" : document.status === "available" ? "Review required" : document.status.replaceAll("_", " ")}</span></div>
              <div className="care-actions">
                {PRIVATE_DOCUMENTS_READY && document.status === "available" && <button className="outline" onClick={() => downloadDocument(document)}><Download size={15} /> Download</button>}
                {PRIVATE_DOCUMENTS_READY && document.status === "available" && !document.reviewed_at && <button className="outline" disabled={busy} onClick={() => reviewDocument(document)}><ShieldCheck size={15} /> Mark as reviewed</button>}
              </div>
            </article>
          )) : <StateMessage>No documents have been uploaded for this patient.</StateMessage>}
        </section>
        <section className="panel care-panel">
          <div className="care-panel-heading"><Upload /><div><h2>{PRIVATE_DOCUMENTS_READY ? "Upload a document" : "Document storage disabled"}</h2><p>{PRIVATE_DOCUMENTS_READY ? "PDF, JPEG, PNG or WebP · Maximum 10 MB" : "Uploads and sharing are unavailable in this environment"}</p></div></div>
          {PRIVATE_DOCUMENTS_READY ? (
            <>
              <form className="care-form" onSubmit={uploadDocument}>
                <label>Choose file<input type="file" accept=".pdf,image/jpeg,image/png,image/webp" onChange={(e) => setUploadFile(e.target.files?.[0] || null)} /></label>
                {uploadFile && <small className="care-hint">{uploadFile.name} · {Math.ceil(uploadFile.size / 1024)} KB</small>}
                <button className="primary" disabled={busy || !uploadFile}><Upload size={16} /> Upload securely</button>
              </form>
              <StateMessage>Uploads remain private after verification. A doctor must explicitly review the file before the separate patient-sharing action becomes available.</StateMessage>
            </>
          ) : (
            <StateMessage>Uploads, downloads and review are disabled until secure private storage and fail-closed malware scanning are configured and verified. Patient-specific sharing is separately deferred until scoped, expiring links are implemented.</StateMessage>
          )}
        </section>
      </div>
    </>
  );
}


const IMAGE_CATEGORIES = ["X-ray", "Intraoral", "Extraoral", "Before", "After", "Other"];

export function DoctorImagingWorkspace({ activePatient, patients = [], onSelectPatient }) {
  const [images, setImages] = useState([]);
  const [category, setCategory] = useState("X-ray");
  const [selectedId, setSelectedId] = useState("");
  const [beforeId, setBeforeId] = useState("");
  const [afterId, setAfterId] = useState("");
  const [mode, setMode] = useState("viewer");
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    imagesRef.current.forEach((image) => URL.revokeObjectURL(image.url));
    imagesRef.current = [];
    setImages([]);
    setSelectedId("");
    setBeforeId("");
    setAfterId("");
    setZoom(1);
    setRotation(0);
    setError("");
  }, [activePatient?.id]);

  const imagesRef = useRef(images);
  useEffect(() => { imagesRef.current = images; }, [images]);
  useEffect(() => () => {
    imagesRef.current.forEach((image) => URL.revokeObjectURL(image.url));
  }, []);

  const selected = images.find((image) => image.id === selectedId) || images[0] || null;
  const before = images.find((image) => image.id === beforeId) || null;
  const after = images.find((image) => image.id === afterId) || null;

  const addImages = (event) => {
    const files = Array.from(event.target.files || []);
    setError("");
    const valid = files.filter((file) => /^image\/(jpeg|png|webp)$/i.test(file.type) && file.size > 0 && file.size <= 20 * 1024 * 1024);
    if (valid.length !== files.length) setError("Only JPEG, PNG or WebP images up to 20 MB each are accepted.");
    if (!valid.length) return;
    const next = valid.map((file) => ({
      id: globalThis.crypto?.randomUUID?.() || `local-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: file.name,
      type: file.type,
      size: file.size,
      url: URL.createObjectURL(file),
      category,
      addedAt: new Date().toISOString(),
    }));
    setImages((current) => [...next, ...current]);
    setSelectedId(next[0].id);
    if (category === "Before" && !beforeId) setBeforeId(next[0].id);
    if (category === "After" && !afterId) setAfterId(next[0].id);
    event.target.value = "";
  };

  const removeImage = (id) => {
    setImages((current) => {
      const target = current.find((image) => image.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return current.filter((image) => image.id !== id);
    });
    if (selectedId === id) setSelectedId("");
    if (beforeId === id) setBeforeId("");
    if (afterId === id) setAfterId("");
  };

  if (!activePatient?.id) {
    return <><CareHeader eyebrow="CLINICAL IMAGING" title="Images & X-rays" description="Review radiographs and clinical photographs for a selected patient." /><StateMessage>Select a patient from the clinical workspace before opening imaging.</StateMessage></>;
  }

  return (
    <>
      <CareHeader eyebrow="CLINICAL IMAGING" title="Images & X-rays" description={`Local review workspace for ${activePatient.name || activePatient.id}. Images selected here stay in this browser session and are not uploaded or saved to the patient record.`} />
      <div className="imaging-patient-strip">
        <div><span className="imaging-kicker">ACTIVE PATIENT</span><b>{activePatient.name || "Selected patient"}</b><small>{activePatient.id}</small></div>
        <div className="imaging-patient-actions"><label>Change patient<select value={activePatient.id} onChange={(event) => onSelectPatient?.(event.target.value)}>{patients.map((patient) => <option key={patient.id} value={patient.id}>{patient.name || patient.id}</option>)}</select></label><span className="imaging-local-badge"><LockKeyhole size={14}/> Local preview only</span></div>
      </div>
      {error && <StateMessage error>{error}</StateMessage>}
      <section className="panel imaging-toolbar">
        <div className="imaging-upload-copy"><div className="imaging-icon"><Upload size={20}/></div><div><b>Add clinical images</b><small>JPEG, PNG or WebP · up to 20 MB per image · browser session only</small></div></div>
        <div className="imaging-upload-actions">
          <select aria-label="Image category" value={category} onChange={(event) => setCategory(event.target.value)}>{IMAGE_CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select>
          <label className="primary imaging-file-button"><Plus size={16}/> Add images<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={addImages}/></label>
        </div>
      </section>
      <div className="imaging-tabs" role="tablist" aria-label="Imaging tools">
        <button className={mode === "viewer" ? "selected" : ""} onClick={() => setMode("viewer")}> <ScanLine size={16}/> X-ray viewer</button>
        <button className={mode === "gallery" ? "selected" : ""} onClick={() => setMode("gallery")}><Images size={16}/> Image gallery <span>{images.length}</span></button>
        <button className={mode === "compare" ? "selected" : ""} onClick={() => setMode("compare")}><Columns size={16}/> Before & after</button>
      </div>
      {mode === "viewer" && (
        <div className="imaging-layout">
          <section className="panel imaging-viewer-panel">
            <div className="imaging-panel-head"><div><b>Image viewer</b><small>{selected ? selected.name : "Select an image from the gallery"}</small></div><div className="imaging-controls">
              <button className="outline" title="Zoom out" aria-label="Zoom out" disabled={!selected} onClick={() => setZoom((value) => Math.max(.5, +(value - .25).toFixed(2)))}><ZoomOut size={16}/></button>
              <span>{Math.round(zoom * 100)}%</span>
              <button className="outline" title="Zoom in" aria-label="Zoom in" disabled={!selected} onClick={() => setZoom((value) => Math.min(4, +(value + .25).toFixed(2)))}><ZoomIn size={16}/></button>
              <button className="outline" title="Rotate image" aria-label="Rotate image" disabled={!selected} onClick={() => setRotation((value) => (value + 90) % 360)}><RotateCw size={16}/></button>
              <button className="outline" title="Reset view" disabled={!selected} onClick={() => {setZoom(1);setRotation(0);}}>Reset</button>
            </div></div>
            <div className="imaging-canvas">
              {selected ? <img src={selected.url} alt={selected.name} style={{transform:`scale(${zoom}) rotate(${rotation}deg)`}} /> : <div className="imaging-empty"><ScanLine size={42}/><b>No image selected</b><span>Add an image or choose one from the gallery.</span></div>}
            </div>
            {selected && <div className="imaging-image-meta"><span>{selected.category} · {(selected.size / 1024).toFixed(0)} KB</span><button className="link" onClick={() => removeImage(selected.id)}>Remove from session</button></div>}
          </section>
          <aside className="panel imaging-queue"><div className="imaging-panel-head"><div><b>Image queue</b><small>{images.length} session image{images.length === 1 ? "" : "s"}</small></div></div>
            {images.length ? images.map((image) => <button key={image.id} className={selected?.id === image.id ? "imaging-queue-item active" : "imaging-queue-item"} onClick={() => {setSelectedId(image.id);setZoom(1);setRotation(0);}}><img src={image.url} alt=""/><span><b>{image.name}</b><small>{image.category}</small></span></button>) : <p className="imaging-queue-empty">Images added in this session will appear here.</p>}
          </aside>
        </div>
      )}
      {mode === "gallery" && (
        <section className="panel imaging-gallery-panel"><div className="imaging-panel-head"><div><b>Patient image gallery</b><small>Session-only previews · no server persistence</small></div></div>
          {images.length ? <div className="imaging-gallery-grid">{images.map((image) => <article className="imaging-gallery-card" key={image.id}><button className="imaging-thumb" onClick={() => {setSelectedId(image.id);setMode("viewer");}}><img src={image.url} alt={image.name}/></button><div><b title={image.name}>{image.name}</b><small>{image.category} · {(image.size / 1024).toFixed(0)} KB</small><div className="imaging-card-actions"><button className="link" onClick={() => {setSelectedId(image.id);setMode("viewer");}}>Open viewer</button><button className="link danger-link" onClick={() => removeImage(image.id)}>Remove</button></div></div></article>)}</div> : <div className="imaging-empty imaging-gallery-empty"><Images size={38}/><b>Your gallery is empty</b><span>Add clinical images above to preview them here.</span></div>}
        </section>
      )}
      {mode === "compare" && (
        <section className="panel imaging-compare-panel"><div className="imaging-panel-head"><div><b>Before-and-after comparison</b><small>Side-by-side visual review. No automated clinical assessment is performed.</small></div></div>
          <div className="imaging-compare-selects"><label>Before image<select value={beforeId} onChange={(event) => setBeforeId(event.target.value)}><option value="">Choose image</option>{images.map((image) => <option key={image.id} value={image.id}>{image.name} · {image.category}</option>)}</select></label><label>After image<select value={afterId} onChange={(event) => setAfterId(event.target.value)}><option value="">Choose image</option>{images.map((image) => <option key={image.id} value={image.id}>{image.name} · {image.category}</option>)}</select></label></div>
          <div className="imaging-compare-grid">{[["Before",before],["After",after]].map(([label,image]) => <div className="imaging-compare-side" key={label}><b>{label}</b>{image ? <><img src={image.url} alt={`${label}: ${image.name}`}/><small>{image.name}</small></> : <div className="imaging-empty"><Images size={30}/><span>Select a {label.toLowerCase()} image</span></div>}</div>)}</div>
          <p className="care-hint">For accurate comparison, use clinically appropriate images with consistent views and acquisition conditions. Clinical interpretation remains with the treating dentist.</p>
        </section>
      )}
      <p className="imaging-disclaimer"><LockKeyhole size={14}/> Temporary local preview only. This staging interface does not yet store or retrieve clinical images from secure patient storage.</p>
    </>
  );
}

export function DoctorPatientJourney({ token, activePatient, appointments = [] }) {
  const [plans, setPlans] = useState([]);
  const [notes, setNotes] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const scopeKey = `${token || ""}:${activePatient?.id || ""}:${refreshKey}`;

  useEffect(() => {
    let live = true;
    if (!token || !activePatient?.id) {
      setPlans([]); setNotes([]); setInvoices([]); setMessages([]);
      setLoading(false); setError("");
      return () => { live = false; };
    }
    // Clear the previous patient's private records before requesting the next
    // patient's data. If any request fails, never leave another patient's data
    // visible under the newly selected patient's identity.
    setPlans([]); setNotes([]); setInvoices([]); setMessages([]);
    setLoading(true); setError("");
    Promise.all([
      dentalApi.doctorTreatmentPlans(token, activePatient.id),
      dentalApi.doctorClinicalNotes(token, activePatient.id),
      dentalApi.doctorInvoices(token, activePatient.id),
      dentalApi.doctorMessages(token, activePatient.id),
    ]).then(([planResult, noteResult, invoiceResult, messageResult]) => {
      if (!live) return;
      setPlans(normaliseList(planResult));
      setNotes(normaliseList(noteResult));
      setInvoices(normaliseList(invoiceResult));
      setMessages(normaliseList(messageResult));
    }).catch((err) => {
      if (live) {
        setPlans([]); setNotes([]); setInvoices([]); setMessages([]);
        setError(err?.message || "The patient journey could not be loaded.");
      }
    }).finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [token, activePatient?.id, refreshKey, scopeKey]);

  if (!activePatient?.id) {
    return <><CareHeader eyebrow="PATIENT JOURNEY" title="Patient timeline" description="A consolidated, read-only view of clinic activity." /><StateMessage>Select a patient before viewing their journey.</StateMessage></>;
  }

  const events = [
    ...appointments.filter((item) => String(item.patient_id) === String(activePatient.id)).map((item) => ({
      id: `appointment-${item.id}`, kind: "Appointment", title: item.treatment_type || "Dental visit",
      detail: `Status: ${String(item.status || "not recorded").replaceAll("_", " ")}`,
      at: item.starts_at, source: "Appointment record",
    })),
    ...plans.map((item) => ({ id: `plan-${item.id}`, kind: "Treatment plan", title: item.title || "Treatment plan", detail: item.status || "Status not recorded", at: item.updated_at || item.created_at, source: "Treatment plan" })),
    ...notes.map((item) => ({ id: `note-${item.id}`, kind: "Clinical note", title: item.title || "Clinical note", detail: "Private Doctor record", at: item.updated_at || item.created_at, source: "Clinical note" })),
    ...invoices.map((item) => ({ id: `invoice-${item.id}`, kind: "Invoice", title: item.invoice_number || "Invoice", detail: `${String(item.status || "status not recorded").replaceAll("_", " ")} · ${inr(item.total_paise)}`, at: item.created_at, source: "Billing record" })),
    ...messages.map((item) => ({ id: `message-${item.id}`, kind: "Message", title: item.sender_type === "doctor" ? "Clinic message" : "Patient message", detail: item.body || "", at: item.created_at, source: "Message record" })),
  ].filter((item) => item.at && Number.isFinite(new Date(item.at).getTime()))
   .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());

  return <>
    <CareHeader eyebrow="PATIENT JOURNEY" title="Patient timeline" description={`A read-only chronology of recorded clinic activity for ${activePatient.name || activePatient.id}. No clinical conclusions or follow-up dates are inferred.`} action={<button className="outline" onClick={() => setRefreshKey((value) => value + 1)}><RefreshCw size={16} /> Refresh timeline</button>} />
    {error && <StateMessage error>{error}</StateMessage>}
    {loading ? <StateMessage>Loading authorised clinic records…</StateMessage> : (
      <section className="panel care-panel">
        <div className="care-panel-heading"><HeartPulse /><div><h2>Recorded activity</h2><p>{events.length} events · newest first · clinic records only</p></div></div>
        {events.length ? events.map((event) => <article className="care-record" key={event.id}>
          <div className="care-record-top"><div><b>{event.title}</b><small>{event.kind} · {event.source}</small></div><time>{dateLabel(event.at)}</time></div>
          <p>{event.detail}</p>
        </article>) : <StateMessage>No dated appointments, treatment plans, notes, invoices or messages were found for this patient.</StateMessage>}
      </section>
    )}
    <p className="care-hint">This timeline aggregates existing authorised records. It does not generate recall recommendations, alter records, send messages or replace the clinician's review.</p>
  </>;
}


export function DoctorClinicalNotes({ token, activePatient }) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [loadedScope, setLoadedScope] = useState("");
  const scopeKey = `${token || ""}:${activePatient?.id || ""}:${refreshKey}`;
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [drafts, setDrafts] = useState({});

  useEffect(() => {
    let live = true;
    if (!token || !activePatient?.id) {
      setNotes([]);
      setDrafts({});
      setLoading(false);
      setError("");
      setLoadedScope(scopeKey);
      return () => { live = false; };
    }
    setLoading(true);
    setLoadedScope("");
    setNotes([]);
    setDrafts({});
    setError("");
    dentalApi.doctorClinicalNotes(token, activePatient.id)
      .then((response) => { if (live) setNotes(normaliseList(response)); })
      .catch((err) => { if (live) setError(err.message || "Clinical notes could not be loaded."); })
      .finally(() => {
        if (live) {
          setLoading(false);
          setLoadedScope(scopeKey);
        }
      });
    return () => { live = false; };
  }, [token, activePatient?.id, refreshKey, scopeKey]);

  if (!activePatient?.id) {
    return (
      <>
        <CareHeader eyebrow="CLINICAL DOCUMENTATION" title="Clinical notes" description="Create and maintain clinician-authored notes for a selected patient." />
        <StateMessage>Select a patient from the clinical workspace before opening their notes.</StateMessage>
      </>
    );
  }

  if (loading || loadedScope !== scopeKey) {
    return <StateMessage>Loading clinical notes for this patient…</StateMessage>;
  }

  const createNote = async (event) => {
    event.preventDefault();
    if (title.trim().length < 2 || !content.trim()) {
      setError("Add a note title and clinical content before saving.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await dentalApi.createClinicalNote(token, activePatient.id, {
        title: title.trim(),
        content: content.trim(),
      });
      setTitle("");
      setContent("");
      setRefreshKey((value) => value + 1);
    } catch (err) {
      setError(err.message || "Clinical note could not be saved.");
    } finally {
      setBusy(false);
    }
  };

  const saveNote = async (note) => {
    const draft = drafts[note.id] || {};
    if (!String(draft.title ?? note.title).trim() || !String(draft.content ?? note.content).trim()) {
      setError("A clinical note needs both a title and content.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await dentalApi.updateClinicalNote(token, note.id, {
        title: String(draft.title ?? note.title).trim(),
        content: String(draft.content ?? note.content).trim(),
        expected_version: note.version,
      });
      setDrafts((current) => { const next = { ...current }; delete next[note.id]; return next; });
      setRefreshKey((value) => value + 1);
    } catch (err) {
      setError(err.message || "Clinical note could not be updated.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <CareHeader eyebrow="CLINICAL DOCUMENTATION" title="Clinical notes" description={`Private clinician-authored notes for ${activePatient.name || activePatient.id}. Patient sharing is not enabled; notes remain inside the Doctor workspace.`} action={<button className="outline" onClick={() => setRefreshKey((value) => value + 1)}><RefreshCw size={16} /> Refresh</button>} />
      {error && <StateMessage error>{error}</StateMessage>}
      <div className="care-grid">
        <section className="panel care-panel">
          <div className="care-panel-heading"><FileText /><div><h2>Clinical record</h2><p>{notes.length} persistent note{notes.length === 1 ? "" : "s"}</p></div></div>
          {loading ? <StateMessage>Loading clinical notes…</StateMessage> : notes.length ? notes.map((note) => {
            const draft = drafts[note.id] || {};
            const titleValue = draft.title ?? note.title;
            const contentValue = draft.content ?? note.content;
            const changed = titleValue !== note.title || contentValue !== note.content;
            return (
              <article className="care-record" key={note.id}>
                <div className="care-record-top">
                  <div><b>{note.title}</b><small>Version {note.version} · Updated {dateLabel(note.updated_at)}</small></div>
                  <span className="care-pill private">{note.patient_visible ? "Legacy share flag disabled" : "Clinic only"}</span>
                </div>
                <label className="care-note-field">Title<input value={titleValue} maxLength={160} onChange={(event) => setDrafts((current) => ({ ...current, [note.id]: { ...current[note.id], title: event.target.value } }))} /></label>
                <label className="care-note-field">Clinical note<textarea rows={4} maxLength={10000} value={contentValue} onChange={(event) => setDrafts((current) => ({ ...current, [note.id]: { ...current[note.id], content: event.target.value } }))} /></label>
                <div className="care-actions">
                  {changed && <button className="outline" disabled={busy} onClick={() => saveNote(note)}>Save changes</button>}
                </div>
              </article>
            );
          }) : !loading && <StateMessage>No clinical notes have been recorded for this patient.</StateMessage>}
        </section>
        <section className="panel care-panel">
          <div className="care-panel-heading"><Plus /><div><h2>New clinical note</h2><p>New notes are private to the clinic by default.</p></div></div>
          <form className="care-form" onSubmit={createNote}>
            <label>Note title<input value={title} onChange={(event) => setTitle(event.target.value)} required minLength={2} maxLength={160} placeholder="e.g. Examination findings" /></label>
            <label>Clinical content<textarea value={content} onChange={(event) => setContent(event.target.value)} required maxLength={10000} rows={7} placeholder="Enter clinician-authored findings and observations." /></label>
            <button className="primary" disabled={busy}><Plus size={16} /> Save private note</button>
          </form>
          <StateMessage>Clinical notes are not generated by AI. Patient access is not enabled; notes remain private to the Doctor workspace.</StateMessage>
        </section>
      </div>
    </>
  );
}

export function PatientCommunication({ token, activePatient }) {
  const authToken = token;
  const recordId = activePatient?.id;
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [loadedScope, setLoadedScope] = useState("");
  const scopeKey = `${authToken || ""}:${recordId || ""}:${refreshKey}`;

  useEffect(() => {
    let live = true;
    if (!authToken || !recordId) {
      setMessages([]);
      setDraft("");
      setLoading(false);
      setError("");
      setLoadedScope(scopeKey);
      return () => { live = false; };
    }
    setLoading(true);
    setLoadedScope("");
    setMessages([]);
    setDraft("");
    setError("");
    dentalApi.doctorMessages(authToken, recordId).then((response) => {
      if (live) setMessages(normaliseList(response));
    }).catch((err) => {
      if (live) setError(err.message || "Clinic communication could not be loaded.");
    }).finally(() => {
      if (live) {
        setLoading(false);
        setLoadedScope(scopeKey);
      }
    });
    return () => { live = false; };
  }, [authToken, recordId, refreshKey, scopeKey]);

  const send = async (event) => {
    event.preventDefault();
    if (!draft.trim()) {
      setError("Write a message before sending.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await dentalApi.sendDoctorMessage(authToken, recordId, { body: draft.trim() });
      setDraft("");
      setRefreshKey((value) => value + 1);
    } catch (err) {
      setError(err.message || "Your message could not be sent.");
    } finally {
      setBusy(false);
    }
  };

  if (!recordId || !authToken) {
    return (
      <>
        <CareHeader eyebrow="CLINIC COMMUNICATION" title="Patient messages" description="A private conversation inside the authenticated Doctor workspace." />
        <StateMessage>Select a patient from the clinic directory to open their conversation.</StateMessage>
      </>
    );
  }

  return (
    <>
      <CareHeader eyebrow="CLINIC COMMUNICATION" title="Patient messages" description={`Secure conversation with ${activePatient?.name || "the selected patient"}.`} action={<button className="outline" onClick={() => setRefreshKey((value) => value + 1)}><RefreshCw size={16} /> Refresh</button>} />
      {error && <StateMessage error>{error}</StateMessage>}
      <section className="panel communication-panel">
        <div className="care-panel-heading"><MessageCircle /><div><h2>Clinic conversation</h2><p>Plain-text messages. Documents use the separate private-file workflow.</p></div></div>
        <div className="message-list" aria-live="polite">
          {loading || loadedScope !== scopeKey ? <StateMessage>Loading messages…</StateMessage> : messages.length ? messages.map((message) => {
            const own = message.sender_type === "doctor";
            return (
              <div className={own ? "message-row own" : "message-row"} key={message.id}>
                <article className="message-bubble">
                  <div className="message-meta"><b>{message.sender_type === "doctor" ? "Clinic team" : "Patient"}</b><time>{dateLabel(message.created_at)}</time></div>
                  <p>{message.body}</p>
                </article>
              </div>
            );
          }) : <StateMessage>No messages have been exchanged for this clinic record yet.</StateMessage>}
        </div>
        <form className="message-form" onSubmit={send}>
          <label className="sr-only" htmlFor="oralyn-message-draft">Write a message</label>
          <textarea id="oralyn-message-draft" value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={4000} rows={3} placeholder="Write a message to the patient…" />
          <button className="primary" disabled={busy || loading || loadedScope !== scopeKey || !draft.trim()}><Send size={16} /> {busy ? "Sending…" : "Send message"}</button>
        </form>
      </section>
    </>
  );
}

export function DoctorFollowUpWorklist({ appointments = [], patients = [], onOpenAppointments }) {
  const now = Date.now();
  const patientById = new Map(patients.map((patient) => [String(patient.id), patient]));
  const rows = appointments.filter((appointment) => appointment && appointment.id != null).map((appointment) => {
    const status = String(appointment.status || "scheduled").toLowerCase();
    const instant = new Date(appointment.starts_at || "");
    const validDate = Number.isFinite(instant.getTime());
    const past = validDate && instant.getTime() < now && !["completed", "cancelled", "no_show"].includes(status);
    const needsConfirmation = status === "requested";
    const noShowReview = status === "no_show";
    if (!needsConfirmation && !noShowReview && !past) return null;
    const patient = patientById.get(String(appointment.patient_id));
    return {
      id: String(appointment.id),
      name: appointment.patient_name || patient?.name || "Patient",
      phone: patient?.phone || "Not recorded",
      visit: appointment.treatment_type || "Dental visit",
      date: validDate ? instant : null,
      status,
      reason: needsConfirmation ? "Awaiting clinic confirmation" : noShowReview ? "No-show recorded — staff review" : "Past appointment — status review",
    };
  }).filter(Boolean).sort((a,b) => (a.date?.getTime() || 0) - (b.date?.getTime() || 0));

  return <>
    <CareHeader eyebrow="PRACTICE OPERATIONS" title="Follow-up worklist" description="A staff review queue built from existing appointment statuses and dates. No automatic recall dates or messages are generated." action={<button className="outline" onClick={onOpenAppointments}>Open appointments</button>} />
    <div className="metricgrid three">
      <div className="metric"><span>Awaiting confirmation</span><strong>{rows.filter(row => row.status === "requested").length}</strong></div>
      <div className="metric"><span>No-show reviews</span><strong>{rows.filter(row => row.status === "no_show").length}</strong></div>
      <div className="metric"><span>Past visits to review</span><strong>{rows.filter(row => row.reason === "Past appointment — status review").length}</strong></div>
    </div>
    <section className="panel care-panel">
      <div className="care-panel-heading"><CalendarClock /><div><h2>Needs clinic attention</h2><p>{rows.length} records · derived from the active clinic appointment list</p></div></div>
      {rows.length ? rows.map(row => <article className="care-record" key={row.id}>
        <div className="care-record-top"><div><b>{row.name}</b><small>{row.visit} · {row.phone}</small></div><span className="care-pill private">{row.status.replaceAll("_"," ")}</span></div>
        <p>{row.reason}{row.date ? ` · ${row.date.toLocaleString("en-IN", {dateStyle:"medium",timeStyle:"short"})}` : ""}</p>
      </article>) : <StateMessage>No appointments currently meet these staff-review conditions.</StateMessage>}
    </section>
    <p className="care-hint">This is an operational review queue, not a clinical recall engine. Staff must verify the record and decide the next action. It does not send WhatsApp/SMS, alter appointment statuses or infer treatment schedules.</p>
  </>;
}
