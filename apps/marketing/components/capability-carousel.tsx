"use client";

import { useRef, useState } from "react";

const items = [
  ["01", "Patient management", "Patient contact, records and appointment intake.", "♙"],
  ["02", "Appointment management", "Coordinate scheduling, changes and clinic slots.", "◷"],
  ["03", "Doctor workflows", "Dental charting, treatment plans and clinical notes.", "✚"],
  ["04", "Clinic operations", "Reception, intake and role-limited admin tasks.", "⌂"],
  ["05", "Billing and records", "Invoices, receipts and balance tracking.", "₹"],
  ["06", "Dental charting", "Structured dental records for professional review.", "▦"],
  ["07", "Patient communication", "Keep authorised patient conversations organised.", "↗"],
  ["08", "Practice insights", "A clinic overview with advanced reporting on the roadmap.", "▥"],
  ["09", "UIE Dentistry", "Doctor-facing domain context and reasoning support.", "✧"],
];

export function CapabilityCarousel() {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const pageCount = Math.ceil(items.length / 2);
  function goTo(index: number) {
    const node = track.current;
    if (!node) return;
    const card = node.querySelector<HTMLElement>(".capability-card");
    node.scrollTo({ left: index * (card ? card.offsetWidth + 9 : node.clientWidth), behavior: "smooth" });
    setActive(index);
  }
  function update() {
    const node = track.current;
    const card = node?.querySelector<HTMLElement>(".capability-card");
    if (!node || !card) return;
    setActive(Math.min(pageCount - 1, Math.round(node.scrollLeft / (card.offsetWidth + 9))));
  }
  return (
    <>
      <div className="capability-grid capability-track" ref={track} onScroll={update}>
        {items.map(([number, title, description, icon]) => (
          <article className="capability-card" key={number}>
            <span className="capability-icon" aria-hidden="true">{icon}</span>
            <h3>{title}</h3>
            <p>{description}</p>
          </article>
        ))}
      </div>
      <div className="carousel-dots" aria-label="Capabilities pages">
        {Array.from({ length: pageCount }, (_, index) => (
          <button className="carousel-dot" key={index} type="button" aria-label={`Show capabilities group ${index + 1}`} aria-current={active === index} onClick={() => goTo(index)} />
        ))}
      </div>
    </>
  );
}
