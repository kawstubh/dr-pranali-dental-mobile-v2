import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = { title: "Patient Experience", description: "Connect with your dental clinic through Oralyn Patient." };

export default function PatientPage() {
  return (
    <main className="section section--soft">
      <div className="container role-panel">
        <div className="role-copy">
          <span className="eyebrow">Oralyn / Patient</span>
          <h1>Your clinic, closer and more connected.</h1>
          <p>Access your clinic&apos;s digital patient experience and appointment journey.</p>
          <ul className="role-bullets"><li>Clinic access and appointment journeys</li><li>Patient information in one place</li><li>Simple communication with your practice</li></ul>
          <a className="btn btn-primary" href="https://oralyn-patient-web.onrender.com/" target="_blank" rel="noreferrer">Open Patient Portal ↗</a>
        </div>
        <div className="role-media"><Image src="/assets/patient-mobile.png" alt="Oralyn Patient app screen" width={430} height={932} /></div>
      </div>
    </main>
  );
}
