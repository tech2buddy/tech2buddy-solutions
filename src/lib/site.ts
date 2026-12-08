// Central place for business details. Replace the placeholders before launch.
export const site = {
  name: "Tech2Buddy",
  // PLACEHOLDER: your WhatsApp number in international format, digits only (27 = South Africa)
  whatsapp: "27000000000",
  // PLACEHOLDER: use your real email once the domain is set up
  email: "hello@tech2buddy.co.za",
  location: "South Africa",
  founded: 2024,

  // The person behind it. Buyers and investors want a real face: fill this in.
  founder: {
    name: "", // PLACEHOLDER: your full name
    role: "Founder & lead engineer",
    photo: "", // e.g. "/team/founder.jpg" in /public
    bio: "", // PLACEHOLDER: 2-3 sentences: what you studied, what you've built, why Tech2Buddy
    linkedin: "", // full URL
  },

  // REAL numbers only. Each one shows on the home and About pages once added.
  // e.g. { value: "1 200+", label: "orders delivered since 2024" }
  traction: [] as { value: string; label: string }[],

  // Company documents. ONLY set these to true / fill them in once they are real:
  // the site shows each one publicly as a fact.
  compliance: {
    cipcRegistered: false, // Registered (Pty) Ltd with CIPC
    csdRegistered: false, // On the Central Supplier Database
    bbbeeLevel: "" as string, // e.g. "Level 1 (EME)" once you have the sworn affidavit
    taxCompliant: false, // SARS tax compliance status (TCS) pin available
    vatRegistered: false, // only VAT vendors may issue "tax invoices"
    csdNumber: "", // e.g. "MAAA0000000" once registered
  },
};

export function waLink(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}
