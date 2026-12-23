import React, { useEffect, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  CircleUserRound,
  ClipboardList,
  LogOut,
  Plus,
  RefreshCw,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { resolveApiBase } from "./api.js";
import "./assistant.css";

const API_CONFIG = resolveApiBase(import.meta.env);

async function assistantRequest(path, { token, method = "GET", body } = {}) {
  if (!import.meta.env.DEV && API_CONFIG.error) {
    throw new Error("The clinic API is not configured for this portal deployment.");
  }
  let response;
  try {
    response = await fetch(API_CONFIG.base + path, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new Error("The clinic service could not be reached. Check the connection or staging CORS configuration.");
  }
  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    const detail = data?.detail;
    const error = new Error(
      (typeof detail === "string" ? detail : detail?.message || detail?.code) ||
      (response.status === 429 ? "Too many sign-in attempts. Please wait and try again." : "The request could not be completed.")
    );
    error.status = response.status;
    error.code = detail?.code;
    throw error;
  }
  return data && Object.prototype.hasOwnProperty.call(data, "result") ? data.result : data;
}

function clinicToday() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (type) => parts.find((part) => part.type === type)?.value || "";
  return get("year") + "-" + get("month") + "-" + get("day");
}

function appointmentInstant(date, time) {
  const value = new Date(date + "T" + time + ":00+05:30");
  if (Number.isNaN(value.getTime())) throw new Error("Choose a valid appointment date and time.");
  if (value <= new Date()) throw new Error("Choose a future appointment time in Asia/Kolkata.");
  return value.toISOString();
}

function appointmentParts(value) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return { date: clinicToday(), time: "" };
  const dateParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(parsed);
  const timeParts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(parsed);
  const get = (parts, type) => parts.find((part) => part.type === type)?.value || "";
  return {
    date: [get(dateParts, "year"), get(dateParts, "month"), get(dateParts, "day")].join("-"),
    time: [get(timeParts, "hour"), get(timeParts, "minute")].join(":"),
  };
}

function money(paise) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(paise || 0) / 100);
}

function dateLabel(value) {
  if (!value) return "Not set";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? String(value)
    : new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Kolkata",
      }).format(parsed);
}

function newIdempotencyKey() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  if (!window.crypto?.getRandomValues) throw new Error("Secure payment request keys are unavailable in this browser.");
  const bytes = new Uint8Array(24);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join("");
}

function ErrorMessage({ children }) {
  return children ? <div className="assistant-alert assistant-alert-error" role="alert">{children}</div> : null;
}

function Notice({ children }) {
  return children ? <div className="assistant-alert assistant-alert-success" role="status">{children}</div> : null;
}

export default function AssistantApp() {
  // The Assistant is a separate role surface, but it must share the same
  // root-scoped Oralyn PWA shell as Doctor and public patient pages.
  useEffect(() => {
    if (!("serviceWorker" in navigator) || !window.isSecureContext) return undefined;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then((registration) => registration.update().catch(() => {}))
      .catch((error) => console.warn("[Oralyn PWA] Assistant service worker registration failed.", error));
    return undefined;
  }, []);
  const [token, setToken] = useState("");
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [tab, setTab] = useState("appointments");
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [billing, setBilling] = useState([]);
  const [receiptDrafts, setReceiptDrafts] = useState({});
  const [rescheduleDrafts, setRescheduleDrafts] = useState({});
  const [patientForm, setPatientForm] = useState({ name: "", phone: "" });
  const [loginBusy, setLoginBusy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [booting, setBooting] = useState(Boolean(token));
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const expireSession = (message = "Your Clinic Assistant session has expired. Please sign in again.") => {
    setToken("");
    setUser(null);
    setPatients([]);
    setAppointments([]);
    setBilling([]);
    setReceiptDrafts({});
    setRescheduleDrafts({});
    setError(message);
    setNotice("");
  };

  const loadData = async (accessToken) => {
    const [patientResult, appointmentResult] = await Promise.all([
      assistantRequest("/v1/dental/assistant/patients", { token: accessToken }),
      assistantRequest("/v1/dental/assistant/appointments", { token: accessToken }),
    ]);
    const nextPatients = Array.isArray(patientResult) ? patientResult : [];
    const nextAppointments = Array.isArray(appointmentResult) ? appointmentResult : [];
    return { patients: nextPatients, appointments: nextAppointments };
  };

  useEffect(() => {
    if (!token) {
      setUser(null);
      setBooting(false);
      return undefined;
    }
    let live = true;
    setBooting(true);
    setError("");
    (async () => {
      try {
        const me = await assistantRequest("/v1/dental/assistant/me", { token });
        if (!live) return;
        setUser(me?.user || null);
        const loaded = await loadData(token);
        if (!live) return;
        setPatients(loaded.patients);
        setAppointments(loaded.appointments);
      } catch (cause) {
        if (!live) return;
        if (cause?.status === 401) {
          expireSession("Your Clinic Assistant session has expired. Please sign in again.");
        } else {
          setError(cause?.message || "Assistant session could not be verified.");
        }
      } finally {
        if (live) setBooting(false);
      }
    })();
    return () => { live = false; };
  }, [token]);

  useEffect(() => {
    if (!token || tab !== "billing") return undefined;
    let live = true;
    setBusy(true);
    setError("");
    loadBilling(token)
      .then((rows) => {
        if (live) setBilling(rows);
      })
      .catch((cause) => {
        if (!live) return;
        if (cause?.status === 401) {
          expireSession("Your Clinic Assistant session has expired. Please sign in again.");
        } else {
          setError(cause?.message || "Billing summaries could not be loaded.");
        }
      })
      .finally(() => {
        if (live) setBusy(false);
      });
    return () => { live = false; };
  }, [token, tab]);

  useEffect(() => {
    if (!notice) return undefined;
    const handle = window.setTimeout(() => setNotice(""), 3200);
    return () => window.clearTimeout(handle);
  }, [notice]);

  const signIn = async (event) => {
    event.preventDefault();
    setLoginBusy(true);
    setError("");
    try {
      const result = await assistantRequest("/v1/dental/assistant/auth/login", {
        method: "POST",
        body: { email: email.trim(), password },
      });
      if (!result?.access_token || result?.user?.role !== "assistant") {
        throw new Error("The server did not return a valid Clinic Assistant session.");
      }
      setPassword("");
      setToken(result.access_token);
      setUser(result.user);
    } catch (cause) {
      setError(cause?.message || "Assistant sign-in failed.");
    } finally {
      setLoginBusy(false);
    }
  };

  const signOut = async () => {
    try {
      if (token) await assistantRequest("/v1/dental/assistant/auth/logout", { token, method: "POST" });
    } catch {}
    setToken("");
    setUser(null);
    setPatients([]);
    setAppointments([]);
    setBilling([]);
    setReceiptDrafts({});
    setRescheduleDrafts({});
    setError("");
    setNotice("");
  };

  const refresh = async () => {
    if (!token) return;
    setBusy(true);
    setError("");
    try {
      const loaded = await loadData(token);
      setPatients(loaded.patients);
      setAppointments(loaded.appointments);
      if (tab === "billing") setBilling(await loadBilling(token));
      setNotice("Reception data refreshed.");
    } catch (cause) {
      if (cause?.status === 401) expireSession();
      else setError(cause?.message || "Could not refresh reception data.");
    } finally {
      setBusy(false);
    }
  };

  const addPatient = async (event) => {
    event.preventDefault();
    if (!token) return;
    setBusy(true);
    setError("");
    try {
      const patient = await assistantRequest("/v1/dental/assistant/patients", {
        token,
        method: "POST",
        body: { name: patientForm.name.trim(), phone: patientForm.phone.trim() },
      });
      setPatients((current) => [patient, ...current]);
      setPatientForm({ name: "", phone: "" });
      setNotice("Patient contact details added.");
    } catch (cause) {
      if (cause?.status === 401) expireSession();
      else setError(cause?.message || "Patient intake could not be saved.");
    } finally {
      setBusy(false);
    }
  };

  const changeAppointment = async (appointment, action, startsAt = null) => {
    if (!token || busy) return;
    if (!["confirm", "reschedule"].includes(action)) {
      setError("Clinic Assistants cannot cancel appointments.");
      return;
    }
    setBusy(true);
    setError("");
    const body = action === "reschedule"
      ? { status: "rescheduled", starts_at: startsAt }
      : { status: "confirmed" };
    try {
      const next = await assistantRequest(
        "/v1/dental/assistant/appointments/" + encodeURIComponent(appointment.id),
        { token, method: "PATCH", body }
      );
      setAppointments((current) => current.map((item) => item.id === appointment.id ? { ...item, ...next } : item));
      setRescheduleDrafts((current) => {
        const updated = { ...current };
        delete updated[appointment.id];
        return updated;
      });
      setNotice(
        action === "confirm"
          ? "Appointment confirmed."
          : "Appointment rescheduled to " + dateLabel(next?.starts_at || startsAt) + "."
      );
    } catch (cause) {
      if (cause?.status === 401) expireSession();
      else setError(cause?.message || "Appointment status could not be changed.");
    } finally {
      setBusy(false);
    }
  };

  const openReschedule = (appointment) => {
    setRescheduleDrafts((current) => ({
      ...current,
      [appointment.id]: { open: true, ...appointmentParts(appointment.starts_at) },
    }));
    setError("");
  };

  const saveReschedule = (event, appointment) => {
    event.preventDefault();
    const draft = rescheduleDrafts[appointment.id];
    if (!draft || busy) return;
    try {
      const startsAt = appointmentInstant(draft.date, draft.time);
      void changeAppointment(appointment, "reschedule", startsAt);
    } catch (cause) {
      setError(cause?.message || "Choose a valid future appointment time.");
    }
  };

  const loadBilling = async (accessToken = token) => {
    const result = await assistantRequest("/v1/dental/assistant/billing/invoices", { token: accessToken });
    return Array.isArray(result) ? result : [];
  };

  const startReceiptDraft = (invoice) => {
    try {
      setReceiptDrafts((current) => ({
        ...current,
        [invoice.id]: { open: true, amount: "", method: "cash", reference: "", idempotencyKey: newIdempotencyKey() },
      }));
      setError("");
    } catch (cause) {
      setError(cause?.message || "A secure payment request key could not be created.");
    }
  };

  const recordPayment = async (event, invoice) => {
    event.preventDefault();
    const draft = receiptDrafts[invoice.id];
    if (!draft || !token) return;
    const amountPaise = Math.round(Number(draft.amount) * 100);
    if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0) {
      setError("Enter a valid amount already received.");
      return;
    }
    if (amountPaise > Number(invoice.balance_paise || 0)) {
      setError("The amount cannot exceed the outstanding invoice balance.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const receipt = await assistantRequest(
        "/v1/dental/assistant/billing/invoices/" + encodeURIComponent(invoice.id) + "/receipts",
        {
          token,
          method: "POST",
          body: {
            amount_paise: amountPaise,
            method: draft.method,
            reference: draft.reference.trim(),
            idempotency_key: draft.idempotencyKey,
          },
        }
      );
      const nextPaid = Number(invoice.paid_paise || 0) + amountPaise;
      const nextBalance = Math.max(0, Number(invoice.total_paise || 0) - nextPaid);
      setBilling((current) => current.map((item) => item.id === invoice.id
        ? { ...item, paid_paise: nextPaid, balance_paise: nextBalance, status: nextBalance === 0 ? "paid" : "partially_paid" }
        : item
      ));
      setReceiptDrafts((current) => {
        const next = { ...current };
        delete next[invoice.id];
        return next;
      });
      setNotice("Payment recorded. Receipt " + (receipt?.receipt_number || "saved") + ". This does not charge the patient.");
    } catch (cause) {
      // Keep the same idempotency key after a network error so a retry cannot
      // record the same already-received payment twice.
      if (cause?.status === 401) expireSession();
      else setError(cause?.message || "The received payment could not be recorded.");
    } finally {
      setBusy(false);
    }
  };

  if (booting) {
    return <main className="assistant-shell"><div className="assistant-loading"><img src="/oralyn-approved-master.png" alt="Oralyn official logo" /><p>Verifying your Clinic Assistant session…</p></div></main>;
  }

  if (!token || !user) {
    return (
      <main className="oralyn-auth-layout oralyn-reference-layout assistant-reference-layout">
        <section className="oralyn-auth-story oralyn-reference-story" aria-label="About Oralyn">
          <div className="oralyn-reference-atmosphere" />
          <header className="oralyn-auth-brand">
            <div className="oralyn-vector-brand" aria-label="Oralyn — Complete Dental Care Platform">
              <img className="oralyn-approved-wordmark" src="/oralyn-approved-master.png" alt="Oralyn official tooth and wordmark" />
              
            </div>
          </header>
          <div className="oralyn-reference-clinic-art" aria-hidden="true">
            <svg className="oralyn-clinic-illustration" viewBox="0 0 700 760">
              <defs><linearGradient id="assistant-chair" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#F8FDFF"/><stop offset=".55" stopColor="#D8EAF5"/><stop offset="1" stopColor="#7FAACB"/></linearGradient><linearGradient id="assistant-seat" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#19B9F0"/><stop offset="1" stopColor="#0756B8"/></linearGradient></defs>
              <path d="M330 0H700V760H210L260 600 300 380Z" fill="#a9e9ff" opacity=".25"/>
              <path d="M370 0V570M540 0V570M370 180H700" stroke="#B7E8FF" strokeOpacity=".35" strokeWidth="3"/>
              <path d="M455 82c-42-28-87-2-86 47 1 35 20 62 34 83 10 17 14 34 15 54 2 25 18 31 28 12l10-26 10 26c10 19 26 13 28-12 1-20 5-37 15-54 14-21 33-48 34-83 1-49-44-75-88-47Z" fill="none" stroke="#B5F3FF" strokeWidth="6"/>
              <path d="M535 270h150l-28 23H540l-48 68-24-13 54-78Z" fill="#DCEFF8" stroke="#75B4D9" strokeWidth="4"/>
              <path d="M344 480c-27 15-45 47-37 80l35 138c9 36 41 54 77 43l150-46c35-11 48-44 31-77l-50-101c-15-29-48-41-80-30l-55 18Z" fill="url(#assistant-chair)" stroke="#7FAACB" strokeWidth="6"/>
              <path d="M387 537c-20 7-29 29-23 49l25 83c7 22 28 33 51 27l131-39c24-7 34-30 23-52l-31-63c-10-20-31-28-53-21l-80 25Z" fill="url(#assistant-seat)"/>
              <path d="M408 680l-22 54m174-92 40 67M350 735h252" stroke="#A7C7DD" strokeWidth="13" strokeLinecap="round"/>
            </svg>
          </div>
          <div className="oralyn-auth-copy">
            <span className="oralyn-auth-kicker">DENTAL CLINIC MANAGEMENT</span>
            <h1>Your Smile,<br/><em>Our Care.</em></h1>
            <div className="oralyn-reference-swoosh" />
            <p className="oralyn-auth-intro">Coordinate appointments, welcome patients, and keep your clinic workflows beautifully organized.</p>
            <div className="oralyn-auth-features" aria-label="Oralyn features">
              <article><span className="oralyn-feature-icon"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="2" fill="none" stroke="currentColor" strokeWidth="1.7"/><path d="M7 2v5M17 2v5M3 9h18" fill="none" stroke="currentColor" strokeWidth="1.7"/></svg></span><b>Appointments</b></article>
              <article><span className="oralyn-feature-icon"><svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3" fill="none" stroke="currentColor" strokeWidth="1.7"/><path d="M3 20c0-3.5 2.3-5.5 6-5.5s6 2 6 5.5M16 8a3 3 0 1 1 0 6M17 16c2.5.4 4 1.7 4 4" fill="none" stroke="currentColor" strokeWidth="1.7"/></svg></span><b>Patients</b></article>
              <article><span className="oralyn-feature-icon"><svg viewBox="0 0 24 24"><path d="M12 3C8 0 3 3 3 8c0 4 3 7 4 10 1 3 3 4 4 1l1-4 1 4c1 3 3 2 4-1 1-3 4-6 4-10 0-5-5-8-9-5Z" fill="none" stroke="currentColor" strokeWidth="1.7"/></svg></span><b>Care coordination</b></article>
              <article><span className="oralyn-feature-icon"><svg viewBox="0 0 24 24"><path d="m12 3 9 5-9 5-9-5 9-5ZM3 13l9 5 9-5M3 17l9 5 9-5" fill="none" stroke="currentColor" strokeWidth="1.7"/></svg></span><b>Clinic workflows</b></article>
            </div>
          </div>
          <footer className="oralyn-auth-footnote"><span className="oralyn-footnote-dot"/> A clearer view of your clinic. A more connected way to care.</footer>
        </section>
        <section className="oralyn-auth-panel oralyn-reference-panel" aria-label="Clinic Assistant sign in">
          <div className="oralyn-auth-card oralyn-reference-card">
            <div className="oralyn-login-card-wordmark"><img src="/oralyn-approved-master.png" alt="Oralyn official tooth and wordmark" /></div>
            <span className="oralyn-auth-label">CLINIC ASSISTANT PORTAL</span>
            <h2>Oralyn Assistant</h2>
            <p className="oralyn-auth-subtitle">Sign in with your clinic-issued email and password.</p>
            {error && <div className="autherror" role="alert">{error}</div>}
            <form className="assistant-reference-form" onSubmit={signIn}>
              <label className="oralyn-field"><span>Clinic email</span>
                <span className="oralyn-input-wrap"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="1.7"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.7"/></svg>
                  <input type="email" autoComplete="username" required value={email} placeholder="assistant@clinic.com" onChange={(event) => setEmail(event.target.value)} />
                </span>
              </label>
              <label className="oralyn-field"><span>Password</span>
                <span className="oralyn-password-wrap"><svg className="oralyn-input-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2" fill="none" stroke="currentColor" strokeWidth="1.7"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="1.7"/></svg>
                  <input type={showPassword ? "text" : "password"} autoComplete="current-password" required value={password} placeholder="Enter your password" onChange={(event) => setPassword(event.target.value)} />
                  <button type="button" className="oralyn-password-toggle" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? "Hide" : "Show"}</button>
                </span>
              </label>
              <button className="oralyn-signin" type="submit" disabled={loginBusy}>{loginBusy ? "Signing in securely…" : "Sign in"}</button>
            </form>
            <div className="oralyn-auth-divider"><span>SECURE CLINIC ACCESS</span></div>
            <div className="oralyn-reference-admin-note">Your account is issued and managed by your clinic administrator. Public sign-up is disabled.</div>
            <a className="oralyn-team-link assistant-reference-back" href="/doctor/">Doctor portal sign in <span>→</span></a>
            <a className="oralyn-patient-link assistant-reference-back" href="/patient/booking/">Book a patient appointment <span>→</span></a>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="assistant-shell">
      <header className="assistant-topbar">
        <div className="assistant-brand"><img className="portal-full-logo" src="/oralyn-approved-master.png" alt="Oralyn — Complete Dental Care Platform" /><span>RECEPTION WORKSPACE</span></div>
        <div className="assistant-user"><div><b>{user.email}</b><small>Clinic Assistant · {user.clinic_id}</small></div><button className="assistant-icon-button" onClick={signOut} aria-label="Sign out"><LogOut size={18} /></button></div>
      </header>
      <div className="assistant-content">
        <div className="assistant-heading">
          <div><div className="assistant-eyebrow">CLINIC OPERATIONS</div><h1>Reception workspace</h1><p>Patient contact intake, appointment queue and billing summaries.</p></div>
          <button className="assistant-secondary" onClick={refresh} disabled={busy}><RefreshCw size={16} /> Refresh</button>
        </div>
        <ErrorMessage>{error}</ErrorMessage>
        <Notice>{notice}</Notice>
        <nav className="assistant-tabs" aria-label="Reception sections">
          <button className={tab === "appointments" ? "active" : ""} onClick={() => setTab("appointments")}><CalendarDays size={17} /> Appointments</button>
          <button className={tab === "patients" ? "active" : ""} onClick={() => setTab("patients")}><Users size={17} /> Patients</button>
          <button className={tab === "billing" ? "active" : ""} onClick={() => setTab("billing")}><Wallet size={17} /> Billing</button>
        </nav>

        {tab === "appointments" && (
          <section className="assistant-panel">
            <div className="assistant-panel-heading"><div><h2>Appointment queue</h2><p>{appointments.length} active appointment{appointments.length === 1 ? "" : "s"} in this clinic. New public requests appear here for reception confirmation.</p></div><CalendarDays size={20} /></div>
            {appointments.length ? <div className="assistant-list">{appointments.map((appointment) => (
              <article className="assistant-appointment" key={appointment.id}>
                <div className="assistant-appointment-main"><b>{appointment.patient_name || "Patient"}</b><span>{appointment.patient_phone}</span><small>{dateLabel(appointment.starts_at)} · Appointment</small></div>
                <div className="assistant-appointment-actions">
                  <span className={"assistant-status status-" + String(appointment.status).replace(/[^a-z_]/g, "")}>{String(appointment.status).replaceAll("_", " ")}</span>
                  {appointment.status !== "confirmed" && !["cancelled", "completed", "no_show"].includes(appointment.status) && <button type="button" onClick={() => changeAppointment(appointment, "confirm")} disabled={busy}><CheckCircle2 size={15} /> Confirm</button>}
                  {!["cancelled", "completed", "no_show"].includes(appointment.status) && <button type="button" onClick={() => openReschedule(appointment)} disabled={busy}><CalendarDays size={15} /> Reschedule</button>}
                </div>
                {rescheduleDrafts[appointment.id]?.open && (
                  <form className="assistant-reschedule-form" onSubmit={(event) => saveReschedule(event, appointment)}>
                    <div className="assistant-form-row">
                      <label>New date (India Standard Time)
                        <input
                          type="date"
                          min={clinicToday()}
                          required
                          value={rescheduleDrafts[appointment.id].date}
                          onChange={(event) => setRescheduleDrafts((current) => ({
                            ...current,
                            [appointment.id]: { ...current[appointment.id], date: event.target.value },
                          }))}
                        />
                      </label>
                      <label>New time (India Standard Time)
                        <input
                          type="time"
                          required
                          value={rescheduleDrafts[appointment.id].time}
                          onChange={(event) => setRescheduleDrafts((current) => ({
                            ...current,
                            [appointment.id]: { ...current[appointment.id], time: event.target.value },
                          }))}
                        />
                      </label>
                    </div>
                    <small>Only future times are accepted. The clinic stores appointment times with the Asia/Kolkata timezone.</small>
                    <div className="assistant-reschedule-actions">
                      <button className="assistant-primary" type="submit" disabled={busy}>Save new time</button>
                      <button className="assistant-secondary" type="button" disabled={busy} onClick={() => setRescheduleDrafts((current) => {
                        const updated = { ...current };
                        delete updated[appointment.id];
                        return updated;
                      })}>Keep current time</button>
                    </div>
                  </form>
                )}
              </article>
            ))}</div> : <div className="assistant-empty"><ClipboardList size={24} /><b>No appointments yet</b><span>New public requests will appear here after submission.</span></div>}
          </section>
        )}

        {tab === "patients" && (
          <section className="assistant-grid">
            <div className="assistant-panel">
              <div className="assistant-panel-heading"><div><h2>Patient contacts</h2><p>{patients.length} contact{patients.length === 1 ? "" : "s"} in this clinic</p></div><Users size={20} /></div>
              {patients.length ? <div className="assistant-list">{patients.map((patient) => <article className="assistant-patient" key={patient.phone || patient.name}><span className="assistant-avatar"><CircleUserRound size={19} /></span><div><b>{patient.name}</b><small>{patient.phone}</small></div></article>)}</div> : <div className="assistant-empty"><Users size={24} /><b>No patient contacts</b><span>Add a contact to start reception intake.</span></div>}
            </div>
            <div className="assistant-panel">
              <div className="assistant-panel-heading"><div><h2>New patient intake</h2><p>Only contact details are collected here.</p></div><Plus size={20} /></div>
              <form className="assistant-form" onSubmit={addPatient}>
                <label>Full name<input required maxLength={200} value={patientForm.name} onChange={(event) => setPatientForm((current) => ({ ...current, name: event.target.value }))} /></label>
                <label>Mobile number<input type="tel" required minLength={7} maxLength={40} value={patientForm.phone} onChange={(event) => setPatientForm((current) => ({ ...current, phone: event.target.value }))} /></label>
                <button className="assistant-primary" type="submit" disabled={busy}>{busy ? "Saving…" : "Save contact"}</button>
              </form>
            </div>
          </section>
        )}

        {tab === "billing" && (
          <section className="assistant-panel">
            <div className="assistant-panel-heading"><div><h2>Billing administration</h2><p>Review issued invoice balances and record payments already received. This does not charge a patient or create, issue or alter invoices.</p></div><Wallet size={20} /></div>
            {Array.isArray(billing) && billing.length ? <div className="assistant-billing-list">{billing.map((invoice) => {
              const draft = receiptDrafts[invoice.id];
              return (
                <article className="assistant-invoice" key={invoice.id}>
                  <div className="assistant-invoice-head"><div><b>{invoice.invoice_number}</b><small>{invoice.patient_name} · {invoice.status} · Due {invoice.due_date || "not set"}</small></div><strong>{money(invoice.total_paise)}</strong></div>
                  <div className="assistant-invoice-totals"><span>Paid <b>{money(invoice.paid_paise)}</b></span><span>Balance <b>{money(invoice.balance_paise)}</b></span></div>
                  {Number(invoice.balance_paise || 0) > 0 && ["issued", "partially_paid", "overdue"].includes(invoice.status) && (
                    draft?.open ? (
                      <form className="assistant-receipt-form" onSubmit={(event) => recordPayment(event, invoice)}>
                        <label>Amount received (₹)<input type="number" min="0.01" max={(Number(invoice.balance_paise) / 100).toFixed(2)} step="0.01" required value={draft.amount} onChange={(event) => setReceiptDrafts((current) => ({ ...current, [invoice.id]: { ...draft, amount: event.target.value } }))} /></label>
                        <label>Payment method<select value={draft.method} onChange={(event) => setReceiptDrafts((current) => ({ ...current, [invoice.id]: { ...draft, method: event.target.value } }))}><option value="cash">Cash</option><option value="upi">UPI</option><option value="bank_transfer">Bank transfer</option><option value="other">Other</option></select></label>
                        <label>Reference (optional)<input maxLength={128} value={draft.reference} onChange={(event) => setReceiptDrafts((current) => ({ ...current, [invoice.id]: { ...draft, reference: event.target.value } }))} /></label>
                        <div className="assistant-receipt-actions"><button className="assistant-primary" type="submit" disabled={busy}>{busy ? "Saving…" : "Record received payment"}</button><button className="assistant-secondary" type="button" onClick={() => setReceiptDrafts((current) => { const next = { ...current }; delete next[invoice.id]; return next; })} disabled={busy}>Cancel</button></div>
                        <small>Only record money the clinic has already received. The secure request key makes retries idempotent.</small>
                      </form>
                    ) : <button className="assistant-secondary assistant-record-payment" onClick={() => startReceiptDraft(invoice)} disabled={busy}>Record payment received</button>
                  )}
                </article>
              );
            })}</div> : <div className="assistant-empty"><Wallet size={24} /><b>No issued invoices</b><span>Issued invoice balances for this clinic will appear here.</span></div>}
          </section>
        )}
        <footer className="assistant-security-note"><ShieldCheck size={17} /><span>Clinical notes, history, odontograms, treatment plans, prescriptions, private documents and Doctor-only intelligence are not available to this role.</span></footer>
      </div>
    </main>
  );
}


export function AssistantManagement({ token, user }) {
  const roles = [user?.role, user?.clinic_role, user?.membership_role, ...(Array.isArray(user?.roles) ? user.roles : [])]
    .map((role) => String(role || "").toLowerCase());
  const allowed = roles.some((role) => ["owner", "admin", "administrator"].includes(role));
  const [assistants, setAssistants] = useState([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadAssistants = async () => {
    const result = await assistantRequest("/v1/dental/clinic-assistants", { token });
    setAssistants(Array.isArray(result) ? result : []);
  };

  useEffect(() => {
    if (!allowed || !token) return undefined;
    let live = true;
    setBusy(true);
    assistantRequest("/v1/dental/clinic-assistants", { token })
      .then((result) => {
        if (live) setAssistants(Array.isArray(result) ? result : []);
      })
      .catch((cause) => {
        if (live) setError(cause?.message || "Assistant directory could not be loaded.");
      })
      .finally(() => {
        if (live) setBusy(false);
      });
    return () => { live = false; };
  }, [allowed, token]);

  if (!allowed) return (
    <section className="assistant-panel assistant-management-panel">
      <div className="assistant-panel-heading"><div><h2>Clinic assistants</h2><p>Assistant accounts are managed by the clinic owner or an administrator.</p></div><ShieldCheck size={20} /></div>
      <ErrorMessage>Ask your clinic owner or administrator to grant the appropriate clinic-management role.</ErrorMessage>
    </section>
  );

  const createAssistant = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await assistantRequest("/v1/dental/clinic-assistants", {
        token,
        method: "POST",
        body: { email: email.trim(), password },
      });
      setEmail("");
      setPassword("");
      await loadAssistants();
      setNotice("Separate Clinic Assistant account created. Share the initial password securely with the staff member.");
    } catch (cause) {
      setError(cause?.message || "Assistant account could not be created.");
    } finally {
      setBusy(false);
    }
  };

  const deactivate = async (assistant) => {
    if (!window.confirm("Deactivate " + assistant.email + " and revoke active sessions?")) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await assistantRequest(
        "/v1/dental/clinic-assistants/" + encodeURIComponent(assistant.id),
        { token, method: "PATCH", body: { active: false } }
      );
      await loadAssistants();
      setNotice("Assistant access deactivated and sessions revoked.");
    } catch (cause) {
      setError(cause?.message || "Assistant access could not be deactivated.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="assistant-panel assistant-management-panel">
      <div className="assistant-panel-heading">
        <div><h2>Clinic assistants</h2><p>Create and revoke separate reception accounts for this clinic. Assistant access never inherits Doctor permissions.</p></div>
        <Users size={20} />
      </div>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {notice && <Notice>{notice}</Notice>}
      <form className="assistant-management-form" onSubmit={createAssistant}>
        <label>Assistant email<input type="email" required pattern="[^@\s]+@[^@\s]+\.[^@\s]+" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label>Initial password<input type="password" required minLength={12} maxLength={256} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} /><small>At least 12 characters. The password is not displayed again after account creation.</small></label>
        <button className="assistant-primary" type="submit" disabled={busy}>{busy ? "Saving…" : "Create Clinic Assistant"}</button>
      </form>
      <div className="assistant-management-list">
        {assistants.length ? assistants.map((assistant) => (
          <article key={assistant.id} className="assistant-management-row">
            <div><b>{assistant.email}</b><small>{assistant.active ? "Active · Assistant role" : "Inactive · Assistant role"}</small></div>
            {assistant.active && <button type="button" className="assistant-danger-button" onClick={() => deactivate(assistant)} disabled={busy}>Deactivate</button>}
          </article>
        )) : <div className="assistant-empty"><Users size={22} /><b>No Clinic Assistants</b><span>Create a separate reception account when the clinic is ready.</span></div>}
      </div>
      <div className="assistant-security-note"><ShieldCheck size={17} /><span>Assistant access is limited to contact intake, appointment coordination and recording payments already received. Clinical notes, AI, prescriptions, private documents and owner settings remain Doctor-only.</span></div>
    </section>
  );
}
