"use client";

import { useState } from "react";
import { Logo } from "@/components/logo";

const nav = [
  ["Platform", "#roles"],
  ["Capabilities", "#capabilities"],
  ["Pricing", "#pricing"],
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Logo />
        <nav className="header-nav" aria-label="Main navigation">
          {nav.map(([label, href]) => <a href={href} key={label}>{label}</a>)}
          <a href="/founders.html">Meet Our Founders ↗</a>
        </nav>
        <div className="header-actions">
          <a className="btn btn-primary btn-small" href="#demo">Book a Demo</a>
          <button className="menu-button" type="button" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "×" : "☰"}</button>
        </div>
      </div>
      {open && (
        <nav className="container mobile-menu" aria-label="Mobile navigation">
          {nav.map(([label, href]) => <a href={href} key={label} onClick={() => setOpen(false)}>{label}</a>)}
          <a href="/founders.html" onClick={() => setOpen(false)}>Meet Our Founders ↗</a>
          <a href="#demo" onClick={() => setOpen(false)}>Book a Demo</a>
        </nav>
      )}
    </header>
  );
}
