import { verifyNotification } from "@/lib/payfast";

/**
 * PayFast's payment notification (ITN). PayFast calls this from its servers after every payment,
 * whether or not the shopper makes it back to the site. It only reaches a public address,
 * so it works once the site is deployed (not on localhost).
 *
 * Today it verifies the payment and logs it; PayFast also emails you every order.
 * Next step when you add a database: save the order here and mark it paid.
 */
export async function POST(request: Request) {
  const form = await request.formData();
  const posted = [...form.entries()].map(([k, v]) => [k, String(v)] as [string, string]);
  const data = Object.fromEntries(posted);

  const check = await verifyNotification(posted);
  if (!check.ok) {
    console.warn("[payfast] rejected notification", data.m_payment_id, check.reason);
    return new Response("Invalid", { status: 400 });
  }

  // payment_status: COMPLETE, FAILED or PENDING
  console.info("[payfast] order", data.m_payment_id, data.payment_status, `R${data.amount_gross}`, data.custom_str1);
  return new Response("OK");
}
