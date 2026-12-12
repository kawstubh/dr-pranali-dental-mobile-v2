import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = { title: "Our Story", description: "Meet the people and purpose behind Oralyn." };

export default function FoundersPage() {
  return (
    <main className="section section--soft">
      <div className="container role-panel">
        <div className="role-copy">
          <span className="eyebrow">Our story</span>
          <h1>Built around better-connected dental care.</h1>
          <p>Oralyn brings patient access, doctor-led clinical workflows and clinic operations into one coordinated digital platform.</p>
          <p>Our approach keeps professional responsibility with the dental practitioner while making everyday clinic workflows more connected.</p>
          <Link className="btn btn-primary" href="/#demo">Talk to the Oralyn Team</Link>
        </div>
        <div className="role-media">
          <Image src="/assets/founder-pranali.jpg" alt="Dr. Pranali, Oralyn founder" width={1152} height={1536} />
        </div>
      </div>
    </main>
  );
}
