/** HQ's menu. Those marked `tab` sit in the phone's bottom bar; the rest are under More. */
export const hqNav: { href: string; label: string; icon: string; tab?: boolean }[] = [
  { href: "/hq", label: "Home", tab: true, icon: "M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1v-9.5Z" },
  { href: "/hq/our-store", label: "Our store", icon: "M5 7h14l-1 13H6L5 7Zm3 0V6a4 4 0 0 1 8 0v1" },
  { href: "/hq/stores", label: "Stores", tab: true, icon: "M4 10v10h16V10M3 6.5 5 3h14l2 3.5V8a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0V6.5ZM10 20v-5h4v5" },
  { href: "/hq/money", label: "Money", tab: true, icon: "M3 7.5h18v11H3zM3 11h18M7 15h3" },
  { href: "/hq/support", label: "Support", tab: true, icon: "M4 5h16v11H9l-5 4V5ZM8.5 9.5h7M8.5 12.5h4" },
  { href: "/hq/safety", label: "Safety", icon: "M12 3 5 6v5.5c0 4.5 3 7.7 7 9.5 4-1.8 7-5 7-9.5V6l-7-3Zm-3 9 2.2 2.2L15.2 10" },
  { href: "/hq/leads", label: "Leads", icon: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-4.5 0a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Zm-4.5 0h.01" },
  { href: "/hq/growth", label: "Growth", icon: "M4 20V11m5.33 9V4m5.34 16v-6M20 20V8" },
  { href: "/hq/messages", label: "Messages", icon: "M4 10v4h3l8 4.5v-13L7 10H4Zm14.5-1a4 4 0 0 1 0 6" },
  { href: "/hq/features", label: "Features", icon: "M8 7h8a5 5 0 0 1 0 10H8A5 5 0 0 1 8 7Zm8 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" },
  { href: "/hq/system", label: "System", icon: "M3 12h4l2.5-7 5 14 2.5-7h4" },
  { href: "/hq/team", label: "Team", icon: "M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM21 20v-1.5a4 4 0 0 0-3-3.85M16 4.15a3.5 3.5 0 0 1 0 6.7" },
];
