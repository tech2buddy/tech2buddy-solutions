// "Starting from" prices shown on Services and in the contact-form brief.
// SUGGESTED South African ranges: change them to what you actually charge before launch.
// Buyers use these to qualify themselves, so keep them honest (a real floor, not a teaser).
export type Offer = {
  type: string; // must match the chips on the contact form
  from: string;
  unit?: string;
  duration: string;
  includes: string[];
};

export const offers: Offer[] = [
  { type: "Website", from: "R1 500", duration: "1 week", includes: ["1-page starter site", "Looks great on phones", "WhatsApp & contact buttons", "Bigger sites quoted per page"] },
  { type: "Web app / portal", from: "R60 000", duration: "6–12 weeks", includes: ["Logins for your staff and customers", "Dashboards", "Payments or bookings", "Admin panel"] },
  { type: "Mobile app", from: "R80 000", duration: "8–14 weeks", includes: ["iOS & Android", "Push notifications", "App Store publishing", "Analytics"] },
  { type: "Business system", from: "R45 000", duration: "6–10 weeks", includes: ["Stock, orders or quoting", "Reports & exports", "Staff accounts", "Training"] },
  { type: "Care plan", from: "R1 500", unit: "/month", duration: "Monthly", includes: ["Hosting & backups", "Security updates", "Agreed response times", "Small changes"] },
  { type: "Tender / partnership", from: "Per tender", duration: "Per brief", includes: ["All the bid documents", "Subcontracting", "Formal quotations"] },
  { type: "Bulk tech supply", from: "Per order", duration: "2–5 days", includes: ["Better prices on bigger orders", "Invoices against your purchase order", "Delivery"] },
];

export const offerFor = (type: string) => offers.find((o) => o.type === type);
