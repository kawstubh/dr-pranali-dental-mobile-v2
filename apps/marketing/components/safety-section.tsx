import { SectionHeading } from "@/components/section-heading";

export function SafetySection() {
  return (
    <section className="section section--soft" id="safety">
      <span className="anchor-alias" id="why" />
      <span className="anchor-alias" id="uie" />
      <span className="anchor-alias" id="architecture" />
      <span className="anchor-alias" id="clinical-safety" />
      <span className="anchor-alias" id="doctor-oversight" />
      <div className="container">
        <SectionHeading eyebrow="UIE Dentistry / Clinical Safety" title="Intelligence that keeps the doctor in control." description="A dentistry-focused intelligence layer designed to support professional workflows, with clinical responsibility remaining with the qualified practitioner." />
        <div className="safety-layout">
          <article className="safety-panel safety-panel--dark">
            <span className="eyebrow">Doctor-in-the-loop</span>
            <h3>Professional judgement stays central.</h3>
            <p>UIE Dentistry is designed for the Doctor workspace. It can organise dental context and support structured professional workflows; it does not replace examination, diagnosis or clinical decision-making.</p>
            <ul className="safety-points">
              <li>Doctor review remains mandatory.</li>
              <li>Clinical intelligence is restricted to authorised Doctor surfaces.</li>
              <li>Patient-facing AI diagnosis and self-diagnosis are not provided.</li>
            </ul>
          </article>
          <article className="safety-panel safety-panel--details">
            <span className="eyebrow">Privacy / Access</span>
            <h3>Purposeful access by role.</h3>
            <p>Patient, Doctor and Assistant experiences are separated by role and permissions. The public marketing site does not expose private patient or clinic records.</p>
            <ul className="safety-points">
              <li>Role-based workspace access.</li>
              <li>Professional workflows remain doctor-controlled.</li>
              <li>Features depend on clinic configuration and release availability.</li>
            </ul>
          </article>
        </div>
        <div className="safety-disclosure">
          <details>
            <summary>Clinical safety and UIE Dentistry</summary>
            <p>UIE Dentistry is a doctor-facing workflow support capability. It does not independently diagnose patients, prescribe treatment or replace the practitioner’s clinical responsibility.</p>
          </details>
          <details>
            <summary>Security, privacy and architecture</summary>
            <p>Oralyn separates role-based experiences. Access to clinical and operational functions is limited by role and permission. Patient-facing AI diagnosis is not part of the Patient experience.</p>
          </details>
        </div>
      </div>
    </section>
  );
}
