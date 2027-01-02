import { auth } from "@/lib/firebase";

// Apps Script backend (Google Drive, Sheet and Gemini). It checks the login token on every call,
// so this address is not a secret.
const RECEIPTS_API =
  "https://script.google.com/macros/s/AKfycbzCDBH4WlYx6ztu3v8bkyNS833L_Ij6873gE8PLELv0_4_siZdlbnblSjCE76J5qI9J/exec";

export type ReceiptStatus = "pending" | "approved" | "rejected";

export interface ReceiptItem {
  name: string;
  qty: string;
  amount: string;
}

export interface Receipt {
  id: string;
  vendor: string;
  date: string;
  no: string;
  project: string;
  category: string;
  desc: string;
  paidBy: string;
  reimb: string;
  link: string;
  extra: number;
  disc: number;
  total: number;
  items: ReceiptItem[];
  note: string;
  status: ReceiptStatus;
  reason?: string;
  flags: string[];
  photo: string;
  file: string;
  by?: string;
  byName?: string;
  createdAt: number;
  log?: { at: number; who?: string; what: string }[];
}

export interface Project {
  name: string;
  year: number;
  budget: number;
  status: "active" | "closed";
  start: string;
  end: string;
  lead: string;
  note: string;
}

export type SponsorKind = "money" | "items" | "software" | "discount" | "other";

export interface Sponsor {
  id: string;
  name: string;
  year: number;
  kind: SponsorKind;
  what: string;
  value: number;
  arrived: boolean; // for anything that is not money
  project: string; // empty means the whole club
  contact: string;
  note: string;
  promises: { text: string; due: string; done: boolean }[];
  payments: { id: string; amount: number; date: string; by: string }[];
}

export interface ReceiptsState {
  receipts: Receipt[];
  me: { email: string; name: string; treasurer: boolean };
  projects: string[];
  categories: string[];
  budgets: Record<string, number> | null;
  // Treasurers only, and only once the Apps Script has the projects version.
  projectList?: Project[];
  yearBudgets?: Record<string, number>;
  sponsors?: Sponsor[];
}

export async function receiptsCall<T>(
  fn: string,
  ...args: unknown[]
): Promise<T> {
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error("Please sign in again.");
  let result: { ok: boolean; data?: T; error?: string };
  try {
    // text/plain avoids a CORS preflight, which Apps Script cannot answer. Leaving cookies out
    // avoids Google's "unable to open the file" error on phones with several accounts.
    const res = await fetch(RECEIPTS_API, {
      method: "POST",
      credentials: "omit",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ token, fn, args }),
    });
    result = await res.json();
  } catch {
    throw new Error("Could not reach the receipt server. Check your connection and try again.");
  }
  if (!result.ok) throw new Error(result.error || "Something went wrong.");
  return result.data as T;
}
