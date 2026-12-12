const features = [
  "Appointments & Scheduling",
  "Treatment Planning",
  "Dental Charting",
  "Billing & Invoices",
  "Patient Records",
  "Reports & Analytics",
];

export function HeroFeaturePills() {
  return (
    <div className="hero-feature-pills" aria-label="Platform features">
      {features.map((feature) => <span className="hero-feature-pill" key={feature}>{feature}</span>)}
    </div>
  );
}
