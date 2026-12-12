"use client";

import { useState } from "react";
import Image from "next/image";
import { PortalLink } from "@/components/portal-link";
import { portalRoutes } from "@/lib/routes";

const roles = [
  {
    id: "patient",
    label: "Oralyn Patient",
    eyebrow: "01 / Patient experience",
    title: "Care that stays connected.",
    description: "A clear digital entry point for people to connect with their dental clinic.",
    bullets: ["Clinic access and appointment journeys", "Patient information in one place", "Simple communication with the practice"],
    image: "/assets/patient-mobile.png",
    portal: portalRoutes.patient,
    portalLabel: "Open Patient Portal",
  },
  {
    id: "doctor",
    label: "Oralyn Doctor",
    eyebrow: "02 / Clinical workspace",
    title: "Tools for dental professionals.",
    description: "A professional workspace for coordinated clinical and practice workflows.",
    bullets: ["Patient records and dental charting", "Treatment planning and clinical notes", "Doctor-controlled intelligence support"],
    image: "/assets/doctor-mobile.png",
    portal: portalRoutes.doctor,
    portalLabel: "Open Doctor Portal",
  },
  {
    id: "assistant",
    label: "Oralyn Assistant",
    eyebrow: "03 / Clinic operations",
    title: "Keep the clinic moving.",
    description: "Reception and operations tools for the people coordinating each clinic day.",
    bullets: ["Patient intake and appointment coordination", "Role-limited administrative workflows", "Billing and front-desk support"],
    image: "/assets/assistant-mobile.png",
    portal: portalRoutes.assistant,
    portalLabel: "Open Assistant Portal",
  },
] as const;

export function RoleSwitcher() {
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState(false);
  const role = roles[active];
  return (
    <div className="role-switcher">
      <div className="role-tabs" role="tablist" aria-label="Choose an Oralyn workspace">
        {roles.map((item, index) => (
          <button key={item.id} className="role-tab" type="button" role="tab" id={`role-tab-${item.id}`} aria-controls="role-panel" aria-selected={active === index} tabIndex={active === index ? 0 : -1}
            onClick={() => { setActive(index); setFailed(false); }}
            onKeyDown={(event) => {
              if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
              event.preventDefault();
              const next = event.key === "Home" ? 0 : event.key === "End" ? roles.length - 1 : (index + (event.key === "ArrowRight" ? 1 : roles.length - 1)) % roles.length;
              setActive(next);
              setFailed(false);
              requestAnimationFrame(() => document.getElementById(`role-tab-${roles[next].id}`)?.focus());
            }}>
            {item.label}
          </button>
        ))}
      </div>
      <div className="role-panel" id="role-panel" role="tabpanel" aria-labelledby={`role-tab-${role.id}`}>
        <div className="role-copy">
          <span className="eyebrow">{role.eyebrow}</span>
          <h3>{role.title}</h3>
          <p>{role.description}</p>
          <ul className="role-bullets">{role.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
          <PortalLink href={role.portal}>{role.portalLabel} <span aria-hidden="true">↗</span></PortalLink>
        </div>
        <div className={`role-media role-media--${role.id}`} aria-label={`${role.label} interface preview`}>
          {!failed ? (
            <Image src={role.image} alt={`${role.label} app interface preview`} width={430} height={932} loading="lazy" unoptimized onError={() => setFailed(true)} />
          ) : (
            <div className="media-fallback" role="img" aria-label={`${role.label} interface preview placeholder`}>
              <strong>{role.label}</strong><span className="fallback-line" /><span className="fallback-line" /><span className="fallback-line" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
