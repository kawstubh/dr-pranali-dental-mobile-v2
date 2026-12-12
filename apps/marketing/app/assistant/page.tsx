import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = { title: "Assistant Workspace", description: "Clinic reception and operations workflows with Oralyn Assistant." };

export default function AssistantPage() {
  return (
    <main className="section section--soft">
      <div className="container role-panel">
        <div className="role-copy">
          <span className="eyebrow">Oralyn / Assistant</span>
          <h1>Keep your clinic day moving.</h1>
          <p>Support patient intake, reception and operational coordination in a role-specific workspace.</p>
          <ul className="role-bullets"><li>Patient intake and appointment coordination</li><li>Role-limited administrative workflows</li><li>Billing and front-desk support</li></ul>
          <a className="btn btn-primary" href="https://oralyn-web-portal-spa.onrender.com/assistant/" target="_blank" rel="noreferrer">Open Assistant Portal ↗</a>
        </div>
        <div className="role-media role-media--assistant">
          <Image src="/assets/assistant-mobile.png" alt="Oralyn Assistant operations workspace screen" width={430} height={932} />
        </div>
      </div>
    </main>
  );
}
