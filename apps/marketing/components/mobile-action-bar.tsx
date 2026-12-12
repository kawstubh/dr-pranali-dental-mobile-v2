import { contact } from "@/lib/routes";

export function MobileActionBar() {
  
  return (
    <div className="mobile-action-bar" aria-label="Quick actions">
      <a className="btn btn-primary" href="#demo">Book Demo</a>
      <a className="btn btn-teal" href={contact.whatsappShare} target="_blank" rel="noreferrer">WhatsApp</a>
    </div>
  );
}
