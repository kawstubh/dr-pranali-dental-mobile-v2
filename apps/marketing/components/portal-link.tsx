import { ReactNode } from "react";

export function PortalLink({ href, children, className = "btn btn-primary" }: { href: string; children: ReactNode; className?: string }) {
  return <a className={className} href={href} target="_blank" rel="noreferrer">{children}</a>;
}
