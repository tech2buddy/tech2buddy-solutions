/**
 * What must be true before real sellers use the platform. Plain advice from our own research,
 * not legal advice: have a lawyer check the "Law" items.
 */

export type LaunchItem = { id: string; what: string; why: string };

export const launchList: { group: string; items: LaunchItem[] }[] = [
  {
    group: "Company",
    items: [
      { id: "company", what: "Register the company", why: "PayFast, Apple and sellers' contracts all need a legal name." },
      { id: "bank", what: "Open a business bank account", why: "Our percentage and plan fees are paid into it." },
      { id: "duns", what: "Get a D-U-N-S number", why: "Apple and Google ask for it to publish the app as a company." },
    ],
  },
  {
    group: "Payments",
    items: [
      { id: "payfast", what: "Get our own PayFast account verified", why: "They check ID, address and bank account before any money moves." },
      { id: "split", what: "Turn on split payments and ask PayFast to confirm our setup", why: "Each seller's payment is split once, between them and us. Get their yes in writing." },
      { id: "chargebacks", what: "Agree who pays when a shopper reverses a payment", why: "PayFast takes it back from the seller's account. Our terms must say so." },
      { id: "realorder", what: "Do one real order and one real refund", why: "Test mode doesn't show every problem." },
    ],
  },
  {
    group: "Law",
    items: [
      { id: "terms", what: "Write terms for sellers", why: "What we charge, what they may sell, and when we can pause a shop." },
      { id: "goods", what: "Publish a list of what can't be sold", why: "Start with PayFast's list: fakes, tobacco, vapes, medicine, adult goods and more." },
      { id: "operator", what: "Have a privacy agreement with every seller", why: "We keep their shoppers' details for them, so POPIA wants it in writing." },
      { id: "officer", what: "Register our information officer", why: "The Information Regulator must know who answers for privacy here." },
      { id: "policy", what: "Publish a privacy policy", why: "It must say the data is kept in London." },
      { id: "details", what: "Show each seller's legal details on their shop", why: "Shoppers must see who they're buying from, the full price and how to return. Without it they can cancel." },
      { id: "takedown", what: "Set up a contact for takedown notices", why: "Ask a lawyer whether to join ISPA, which handles these for hosts." },
      { id: "leak", what: "Know what to do if details leak", why: "We tell the sellers at once. The Regulator is told on its website." },
    ],
  },
  {
    group: "System",
    items: [
      { id: "database", what: "Connect the database and logins", why: "Until then everything here is made up." },
      { id: "twostep", what: "Turn on 2-step sign-in for HQ", why: "HQ can reach every store, so a password isn't enough." },
      { id: "backup", what: "Restore one backup as a test", why: "A backup nobody has tried isn't a backup." },
      { id: "watch", what: "Get an SMS when the shops go down", why: "We should know before the sellers do." },
      { id: "email", what: "Check our emails don't land in spam", why: "Order emails are worthless there." },
    ],
  },
  {
    group: "Sellers",
    items: [
      { id: "first", what: "Take one friendly seller from sign-up to payout", why: "Fix what they get stuck on before opening to everyone." },
      { id: "help", what: "Write the first ten help answers", why: "PayFast, delivery, returns, adding products and the app." },
      { id: "hours", what: "Decide when we answer messages", why: "And tell sellers, so they know what to expect." },
    ],
  },
];

export const launchCount = launchList.reduce((n, g) => n + g.items.length, 0);
