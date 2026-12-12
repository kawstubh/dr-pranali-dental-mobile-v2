import type { Metadata, Viewport } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileActionBar } from "@/components/mobile-action-bar";

const display = Playfair_Display({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const body = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://www.oralyn.co.in"),
  title: {
    default: "Oralyn | The Connected Dental Practice",
    template: "%s | Oralyn",
  },
  description: "Oralyn connects patient access, doctor-led clinical workflows and dental practice operations in one coordinated dental technology platform.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "https://www.oralyn.co.in/",
    siteName: "Oralyn",
    title: "Oralyn | The Connected Dental Practice",
    description: "A connected dental platform for patients, doctors and clinic teams.",
    images: ["/assets/oralyn-hero-consultation.jpg"],
  },
  icons: {
    icon: "/assets/oralyn-app-icon.png",
    apple: "/assets/oralyn-app-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#071d36",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${body.variable}`}>
        <SiteHeader />
        {children}
        <SiteFooter />
        <MobileActionBar />
      </body>
    </html>
  );
}
