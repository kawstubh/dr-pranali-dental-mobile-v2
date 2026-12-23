import React, { useEffect, useState } from "react";
import { CheckCircle2, CreditCard, ShieldCheck } from "lucide-react";
import { dentalApi } from "./api.js";

function loadRazorpayCheckout() {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const existing = document.querySelector('script[data-razorpay-checkout="true"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(true), { once: true });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.dataset.razorpayCheckout = "true";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function MembershipCheckout({ token }) {
  const [plans, setPlans] = useState([]);
  const [selected, setSelected] = useState("clinic");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    dentalApi.membershipPlans(token)
      .then((result) => { if (active) setPlans(Array.isArray(result?.plans) ? result.plans : []); })
      .catch((cause) => { if (active) setError(cause.message || "Membership plans could not be loaded."); });
    return () => { active = false; };
  }, [token]);

  const checkout = async () => {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const order = await dentalApi.createMembershipOrder(token, selected);
      if (order?.free) {
        setNotice("Dr. Pranali Master membership is complimentary; no payment is required.");
        setBusy(false);
        return;
      }
      const loaded = await loadRazorpayCheckout();
      if (!loaded || !window.Razorpay) throw new Error("Razorpay Checkout could not be loaded. Check your connection and retry.");

      const modal = new window.Razorpay({
        key: order.key_id,
        order_id: order.order_id,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "Oralyn",
        description: (order.plan?.name || "Clinic") + " membership",
        theme: { color: "#00BFC2" },
        handler: async (response) => {
          try {
            const verified = await dentalApi.verifyMembershipPayment(token, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            setNotice(verified?.verified
              ? "Payment signature verified. Your membership will activate after Razorpay confirms capture."
              : "Payment verification is pending. Please contact support before retrying.");
          } catch (cause) {
            setError(cause.message || "Payment verification failed. Do not retry until the payment status is checked.");
          } finally {
            setBusy(false);
          }
        },
        modal: {
          ondismiss: () => {
            setNotice("Checkout was closed. No membership activation was recorded.");
            setBusy(false);
          },
        },
      });
      modal.on("payment.failed", (event) => {
        setError(event?.error?.description || "Payment failed. No membership activation was recorded.");
        setBusy(false);
      });
      modal.open();
    } catch (cause) {
      setError(cause.message || "Could not start secure checkout.");
      setBusy(false);
    }
  };

  return (
    <section className="membership-checkout-panel" aria-labelledby="membership-title">
      <div className="membership-checkout-heading">
        <div>
          <div className="eyebrow">ORALYN MEMBERSHIP</div>
          <h1 id="membership-title">Choose your clinic plan</h1>
          <p>Secure checkout powered by Razorpay. Your card or payment details are handled by Razorpay.</p>
        </div>
        <CreditCard size={22} />
      </div>
      {error && <div className="membership-feedback error" role="alert">{error}</div>}
      {notice && <div className="membership-feedback success" role="status"><CheckCircle2 size={17} />{notice}</div>}
      <div className="membership-plan-grid">
        {plans.map((plan) => (
          <button type="button" key={plan.id} className={selected === plan.id ? "membership-plan selected" : "membership-plan"} onClick={() => setSelected(plan.id)} aria-pressed={selected === plan.id}>
            <span className="membership-plan-name">{plan.name}</span>
            <strong>{plan.price_inr === 0 ? "Complimentary" : "₹" + Number(plan.price_inr).toLocaleString("en-IN") + " / month"}</strong>
            <small>{plan.tagline}</small>
          </button>
        ))}
      </div>
      <button className="membership-checkout-action" type="button" disabled={busy || !plans.length} onClick={checkout}>
        <CreditCard size={17} /> {busy ? "Opening secure checkout…" : "Continue to secure payment"}
      </button>
      <p className="membership-security-note"><ShieldCheck size={16} /> Payment signature is verified on Oralyn's server. Membership is activated only after the signed capture webhook is received.</p>
    </section>
  );
}
