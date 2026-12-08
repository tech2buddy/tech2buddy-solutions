// Selected work and clients. Replace the concept projects with real ones as you deliver them.
export type Project = {
  slug: string;
  title: string;
  client: string;
  category: string;
  year: string;
  summary: string;
  challenge: string; // the problem, in the client's words
  built: string; // what we made
  outcomes: string[]; // features / deliverables
  // REAL, measured results only (e.g. { value: "38%", label: "fewer no-shows" }). Left out = not shown.
  metrics?: { value: string; label: string }[];
  device: "browser" | "phone" | "both";
  accent: string; // mockup colour
  concept?: boolean; // true = studio concept, not client work (shown as "Concept")
  image?: string; // optional real screenshot in /public/work
};

export const projects: Project[] = [
  {
    slug: "t2b-store",
    title: "Tech2Buddy Store",
    client: "Tech2Buddy",
    category: "E-commerce",
    year: "2024",
    summary: "Our own store: product catalogue, WhatsApp ordering and campus delivery for student customers.",
    challenge: "Students needed reliable chargers and accessories without overpaying at malls or waiting weeks for online orders.",
    built: "A mobile-first catalogue with one-tap WhatsApp ordering, stock tracking and campus delivery, run by us since 2024.",
    // Add your real numbers here, e.g. { value: "500+", label: "orders delivered" }
    outcomes: ["Mobile-first ordering", "WhatsApp checkout", "Stock tracking"],
    device: "both",
    accent: "#2F5BFF",
  },
  {
    slug: "clinic",
    title: "Clinic booking platform",
    client: "Healthcare",
    category: "Web app",
    year: "2026",
    summary: "Online bookings, reminders and a patient dashboard that cuts no-shows and phone admin.",
    challenge: "Front-desk staff spend hours a day on the phone booking and reminding patients, and missed appointments cost money.",
    built: "Self-service booking, automatic SMS and WhatsApp reminders, and a simple dashboard for the front desk.",
    outcomes: ["24/7 online booking", "SMS & WhatsApp reminders", "Staff dashboard"],
    device: "browser",
    accent: "#10B981",
    concept: true,
  },
  {
    slug: "school",
    title: "School parent app",
    client: "Education",
    category: "Mobile app",
    year: "2026",
    summary: "Notices, fees, reports and messages for parents, all in one app, light on data.",
    challenge: "Parents miss notices scattered across WhatsApp groups, paper slips and email, and fee queries flood the office.",
    built: "One data-light app for notices, fee statements, reports and teacher messages, with an admin panel for the school.",
    outcomes: ["Fee statements", "Push notices", "Teacher messaging"],
    device: "phone",
    accent: "#F5A524",
    concept: true,
  },
  {
    slug: "fleet",
    title: "Fleet & delivery dashboard",
    client: "Logistics",
    category: "Business system",
    year: "2026",
    summary: "Live vehicle tracking, proof of delivery and daily reporting for a growing delivery fleet.",
    challenge: "Dispatchers chase drivers by phone for updates, and delivery disputes have no proof to settle them.",
    built: "Live tracking, photo and signature proof of delivery, and reports that compile themselves every evening.",
    outcomes: ["Live tracking", "Proof of delivery", "Automated reports"],
    device: "browser",
    accent: "#8B5CF6",
    concept: true,
  },
];

// Companies you've worked with. Add real names (and logos in /public/clients) as you land them.
// While the list is empty, the site shows tasteful "your logo here" slots.
export const clients: { name: string; logo?: string }[] = [];
// e.g. { name: "Acme Logistics", logo: "/clients/acme.svg" }. A name alone works too: it shows as a wordmark.
// Each one added here also drifts across the home page in the "Trusted by" strip.
