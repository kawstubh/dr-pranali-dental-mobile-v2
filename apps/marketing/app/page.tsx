import Image from "next/image";
import { RoleSwitcher } from "@/components/role-switcher";
import { CapabilityCarousel } from "@/components/capability-carousel";
import { SafetySection } from "@/components/safety-section";
import { PricingSection } from "@/components/pricing-section";
import { DemoForm } from "@/components/demo-form";
import { SectionHeading } from "@/components/section-heading";
import { HeroFeaturePills } from "@/components/hero-feature-pills";

export default function HomePage() {
  return (
    <main>
      <section className="hero" id="home">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">The connected dental practice</span>
            <h1>Digital Dental Care <span>for Modern Clinics</span></h1>
            <p className="lead">One connected platform for patient access, doctor-led clinical workflows and everyday clinic operations.</p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#roles">Get Started</a>
              <a className="btn btn-secondary" href="#demo">Book a Demo</a>
            </div>
            <div className="hero-proof"><span>Three dedicated workspaces</span><span>Doctor-led clinical safety</span></div>
          </div>
          <div className="hero-preview" aria-label="Oralyn product preview">
            <span className="preview-glow" />
            <div className="preview-window">
              <Image src="/assets/oralyn-hero-consultation.jpg" alt="Dental professional consulting with a patient" width={1672} height={941} priority />
              <div className="preview-caption"><span>Oralyn / Connected care</span><small>Patient · Doctor · Assistant</small></div>
            </div>
          </div>
        </div>
        <div className="container"><HeroFeaturePills /></div>
      </section>

      <section className="section" id="roles">
        <span className="anchor-alias" id="platform" />
        <span className="anchor-alias" id="portals" />
        <div className="container">
          <SectionHeading eyebrow="One platform / Three experiences" title="The right workspace for every role." description="Choose a dedicated Oralyn experience. Each role sees the tools and information relevant to its work." />
          <RoleSwitcher />
        </div>
      </section>

      <section className="section section--soft" id="capabilities">
        <span className="anchor-alias" id="features" />
        <div className="container">
          <SectionHeading eyebrow="Platform capabilities" title="The essentials, connected." description="Nine focused capabilities support patient access, professional workflows and day-to-day clinic operations." />
          <CapabilityCarousel />
        </div>
      </section>

      <SafetySection />
      <PricingSection />

      <section className="section section--soft" id="demo">
        <div className="container demo-layout">
          <div className="demo-copy">
            <span className="eyebrow">Start a conversation</span>
            <h2>See how Oralyn fits your practice.</h2>
            <p className="lead">Tell us about your clinic and the workflows you want to improve. The Oralyn team will get back to you.</p>
            <div className="demo-contact">
              <strong>Prefer email?</strong>
              <a href="mailto:hello@oralyn.co.in">hello@oralyn.co.in</a>
              <span>Demo and implementation enquiries</span>
            </div>
          </div>
          <DemoForm />
        </div>
      </section>
    </main>
  );
}
