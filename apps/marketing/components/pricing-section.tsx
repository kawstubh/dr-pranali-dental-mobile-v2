"use client";

import { useRef, useState } from "react";
import { SectionHeading } from "@/components/section-heading";

const plans = [
  { number: "01", name: "Oralyn Solo", price: "₹699", period: "/ month", annual: "Annual: ₹6,990 (2 months free)", description: "For one dentist and a small team managing a single practice.", points: ["1 doctor · 2 staff · 1 location", "Patient records, appointments and portals", "Core billing and practice reports"], cta: "Choose Solo", subject: "Oralyn%20Solo%20Plan" },
  { number: "02", name: "Oralyn Clinic", price: "₹1,299", period: "/ month", annual: "Annual: ₹12,990 (2 months free)", description: "For clinics coordinating multiple dentists and front-desk staff.", points: ["Up to 3 doctors · 5 staff · 1 location", "Shared appointments and patient records", "Three portals, team permissions and reports"], cta: "Choose Clinic", subject: "Oralyn%20Clinic%20Plan", popular: true },
  { number: "03", name: "Oralyn Multi-Doctor", price: "₹2,499", period: "/ month", annual: "Annual: ₹24,990 (2 months free)", description: "For larger teams that need stronger coordination and visibility.", points: ["Up to 10 doctors · 15 staff · 2 locations", "Central team and appointment workflows", "Advanced reporting; Doctor AI where enabled"], cta: "Choose Multi-Doctor", subject: "Oralyn%20Multi-Doctor%20Plan" },
  { number: "04", name: "Oralyn Multi-Clinic", price: "₹4,999", period: "/ month starting", annual: "Annual and group pricing on request", description: "For multi-branch practices and dental groups.", points: ["3+ locations and configurable team seats", "Central owner and branch-level views", "Cross-location reporting and custom integrations"], cta: "Talk to Sales", subject: "Oralyn%20Multi-Clinic%20Enquiry" },
];

export function PricingSection() {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  function goTo(index: number) {
    const node = track.current;
    if (!node) return;
    const card = node.querySelector<HTMLElement>(".pricing-card");
    node.scrollTo({ left: index * (card ? card.offsetWidth + 16 : node.clientWidth), behavior: "smooth" });
    setActive(index);
  }
  function update() {
    const node = track.current;
    const card = node?.querySelector<HTMLElement>(".pricing-card");
    if (!node || !card) return;
    setActive(Math.min(plans.length - 1, Math.round(node.scrollLeft / (card.offsetWidth + 16))));
  }
  return (
    <section className="section" id="pricing">
      <span className="anchor-alias" id="downloads" />
      <div className="container">
        <SectionHeading eyebrow="Transparent clinic pricing" title="A plan for every practice." description="Start with the essentials, add your team as you grow, and keep usage transparent. Prices are monthly subscription rates before applicable GST." />
        <div className="pricing-track" ref={track} onScroll={update}>
          {plans.map((plan) => (
            <article className={`pricing-card${plan.popular ? " pricing-card--popular" : ""}`} key={plan.number}>
              {plan.popular && <span className="popular-badge">Most Popular</span>}
              <span className="plan-number">PLAN {plan.number}</span>
              <h3>{plan.name}</h3>
              <div className="plan-price">{plan.price} <small>{plan.period}</small></div>
              <p>{plan.description}</p>
              <ul className="plan-points">{plan.points.map((point) => <li key={point}>{point}</li>)}</ul>
              <a className={`btn ${plan.popular ? "btn-primary" : "btn-secondary"}`} href={`mailto:hello@oralyn.co.in?subject=${plan.subject}`}>{plan.cta}</a>
              <small className="pricing-note">{plan.annual}</small>
            </article>
          ))}
        </div>
        <div className="carousel-dots" aria-label="Pricing plans">
          {plans.map((plan, index) => <button className="carousel-dot" key={plan.number} type="button" aria-label={`Show plan ${plan.number}`} aria-current={active === index} onClick={() => goTo(index)} />)}
        </div>
        <p className="pricing-note">WhatsApp/SMS delivery, usage beyond included allowances and exceptional integrations may be billed separately. Applicable GST is extra. Plan features are subject to release availability.</p>
      </div>
    </section>
  );
}
