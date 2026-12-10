import type { Plan } from "@/lib/admin/plans";
import { rand } from "@/lib/money";

/** A plan in one line for a dropdown: "Grow, R149 a month + 1%". */
export const planLine = (p: Plan) => `${p.name}, ${p.monthly ? `${rand(p.monthly)} a month` : "free"}${p.feePct ? ` + ${p.feePct}%` : ""}`;
