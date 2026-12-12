"use client";

import { useState } from "react";
import { Logo } from "@/components/logo";
import { contact, portalRoutes } from "@/lib/routes";

const columns = [
  { title: "Platform", links: [["Patient Portal", portalRoutes.patient], ["Doctor Portal", portalRoutes.doctor], ["Assistant Portal", portalRoutes.assistant]] },
  { title: "Explore", links: [["Capabilities", "#capabilities"], ["UIE Dentistry", "#safety"], ["Pricing", "#pricing"], ["Our Story", "/founders.html"]] },
  { title: "Contact", links: [["Book a Demo", "#demo"], ["Privacy Enquiries", `mailto:${contact.email}?subject=Privacy%20Enquiry`], ["Support", `mailto:${contact.email}?subject=Support%20Enquiry`]] },
];

export function SiteFooter() {
  const [expanded, setExpanded] = useState<number | null>(null);

  function toggle(index: number) {
    setExpanded((current) => current === index ? null : index);
  }

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Logo footer />
            <p>A connected dental platform bringing patient access, professional workflows and clinic operations together.</p>
            <a className="email" href={`mailto:${contact.email}`}>{contact.email}</a>
          </div>
          {columns.map((column, index) => {
            const isOpen = expanded === index;
            return (
              <section className="footer-column" data-open={isOpen} key={column.title}>
                <h3 className="footer-heading-desktop">{column.title}</h3>
                <h3 className="footer-heading-mobile">
                  <button type="button" aria-expanded={isOpen} onClick={() => toggle(index)}>
                    {column.title}<span aria-hidden="true">{isOpen ? "−" : "+"}</span>
                  </button>
                </h3>
                <div className="footer-links">
                  {column.links.map(([label, href]) => <a href={href} key={label} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noreferrer" : undefined}>{label}</a>)}
                </div>
              </section>
            );
          })}
        </div>
        <p className="footer-compliance">Oralyn is a practice workflow platform. UIE Dentistry is a doctor-facing support capability and does not replace professional clinical judgement. Patient-facing AI diagnosis is not provided. Features vary by release, clinic configuration and permissions.</p>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Oralyn. All rights reserved.</span><a href="#home">Back to top ↑</a></div>
      </div>
    </footer>
  );
}
