import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = { title: "Doctor Workspace", description: "Professional clinical and practice workflows with Oralyn Doctor." };

export default function DoctorPage() {
  return (
    <main className="section section--soft">
      <div className="container role-panel">
        <div className="role-copy">
          <span className="eyebrow">Oralyn / Doctor</span>
          <h1>A professional workspace for dental care.</h1>
          <p>Coordinate clinical records and practice workflows with doctor-led oversight.</p>
          <ul className="role-bullets"><li>Patient records and dental charting</li><li>Treatment planning and clinical notes</li><li>Doctor-controlled intelligence support</li></ul>
          <a className="btn btn-primary" href="https://oralyn-doctor-web.onrender.com/" target="_blank" rel="noreferrer">Open Doctor Portal ↗</a>
        </div>
        <div className="role-media role-media--doctor"><Image src="/assets/doctor-mobile.png" alt="Oralyn Doctor workspace screen" width={430} height={932} /></div>
      </div>
    </main>
  );
}
