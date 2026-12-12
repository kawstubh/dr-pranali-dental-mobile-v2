export const publicRoutes = {
  home: "/",
  patient: "/patient.html",
  doctor: "/doctor.html",
  assistant: "/assistant.html",
  founders: "/founders.html",
} as const;

export const portalRoutes = {
  patient: "https://oralyn-patient-web.onrender.com/",
  doctor: "https://oralyn-doctor-web.onrender.com/",
  assistant: "https://oralyn-web-portal-spa.onrender.com/assistant/",
} as const;

export const contact = {
  email: "hello@oralyn.co.in",
  whatsappShare: "https://wa.me/?text=Hello%20Oralyn%2C%20I%20would%20like%20to%20know%20more%20about%20your%20platform.",
} as const;
