"use client";

import React, { useEffect, useRef, useState } from "react";
import { Project, receiptsCall, Sponsor, SponsorKind } from "@/lib/receiptsApi";
import { isoDate, num, rm, round2 } from "@/lib/receiptFiles";
import { OutlineButton, PrimaryButton } from "@/styles/SharedStyles";

const KINDS: [SponsorKind, string][] = [
  ["money", "Money"], ["items", "Items"], ["software", "Software"], ["discount", "Discount"], ["other", "Other"],
];
type Promised = Sponsor["promises"][number];
type Form = Omit<Sponsor, "id" | "payments" | "year" | "value"> & { year: string; value: string };
type Save = (
  fn: "saveSponsor" | "deleteSponsor" | "recordPayment" | "removePayment", args: unknown[], done: string
) => Promise<void>;

const total = (list: number[]) => round2(list.reduce((a, b) => a + b, 0));
const received = (d: Sponsor) => total(d.payments.map((p) => p.amount));
/** Sponsor money that has arrived. Promises and items never count. */
export const moneyIn = (list: Sponsor[]) => total(list.filter((d) => d.kind === "money").map(received));
const worth = (d: Sponsor) => (d.kind === "money" ? Math.max(d.value, received(d)) : d.value);
const kindLabel = (k: SponsorKind) => KINDS.find(([x]) => x === k)![1];
const status = (d: Sponsor): [string, string] => {
  const got = d.kind === "money" ? received(d) : 0;
  if (d.kind === "money" ? got > 0 && got >= d.value : d.arrived) return ["active", "Received"];
  return got > 0 ? ["near", "Part received"] : ["closed", "Promised"];
};
const due = (d: Sponsor) => d.promises.filter((p) => !p.done);

export function sponsorTotals(all: Sponsor[], year: number): [string, string][] {
  const list = all.filter((d) => d.year === year);
  const money = list.filter((d) => d.kind === "money");
  const open = list.reduce((a, d) => a + due(d).length, 0);
  return [
    [rm(total(list.map(worth))), `Total support ${year}`],
    [rm(total(money.map(worth))), "Money promised"],
    [rm(moneyIn(money)), "Money received"],
    [rm(total(list.filter((d) => d.kind !== "money").map(worth))), "Items and services"],
    [`${open} to do`, "We owe sponsors"],
  ];
}

export function SponsorsView({
  sponsors, projects, year, setYear, save,
}: {
  sponsors: Sponsor[];
  projects: Project[];
  year: number;
  setYear: (y: number) => void;
  save: Save;
}) {
  const [kind, setKind] = useState<"" | SponsorKind>("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [message, setMessage] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(isoDate);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [hint, setHint] = useState("");
  const [sure, setSure] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const readRun = useRef(0);

  const open = sponsors.find((d) => d.id === openId);
  const showing = Boolean(form || open);
  useEffect(() => {
    const d = dialogRef.current;
    if (showing && d && !d.open) d.showModal();
    if (!showing && d?.open) d.close();
  }, [showing]);

  const now = new Date().getFullYear();
  const years = [...new Set([now, now + 1, year, ...sponsors.map((d) => d.year)])].sort((a, b) => b - a);
  const list = sponsors.filter((d) => d.year === year && (!kind || d.kind === kind));

  const clear = () => {
    readRun.current++;
    setMessage("");
    setAmount("");
    setDate(isoDate());
    setError("");
    setHint("");
    setSure("");
  };
  const close = () => {
    setOpenId(null);
    setForm(null);
    clear();
  };
  const run = async (...args: Parameters<Save>) => {
    setBusy("save");
    setError("");
    try {
      await save(...args);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      return false;
    } finally {
      setBusy("");
    }
  };

  const startNew = () => setForm({
    name: "", year: String(year), kind: "money", what: "", value: "", arrived: false, project: "", contact: "", note: "", promises: [],
  });

  const readMessage = async () => {
    const turn = ++readRun.current;
    setBusy("read");
    setError("");
    setHint("");
    try {
      const r = await receiptsCall<Record<string, unknown>>("readSponsor", message);
      if (turn !== readRun.current) return;
      const text = (v: unknown, max: number) => (v == null ? "" : String(v).slice(0, max));
      const day = (v: unknown) => (/^\d{4}-\d\d-\d\d$/.test(String(v)) ? String(v) : "");
      const project = projects.find((p) => p.status === "active" && p.name.toLowerCase() === text(r.project, 60).toLowerCase());
      setForm((f) => f && {
        ...f,
        name: text(r.name, 80), kind: KINDS.find(([k]) => k === r.kind)?.[0] ?? "other", what: text(r.what, 200),
        value: r.value == null ? "" : num(r.value).toFixed(2), project: project?.name ?? "", contact: text(r.contact, 200), note: text(r.note, 500),
        promises: (Array.isArray(r.promises) ? r.promises : []).slice(0, 20)
          .map((p) => ({ text: text(p?.text, 200), due: day(p?.due), done: false })).filter((p) => p.text),
      });
      setHint(r.value == null ? "Filled in. No RM amount was found, so add the value yourself." : "Filled in. Check every field before you save.");
    } catch (e) {
      if (turn === readRun.current) setError(`${e instanceof Error ? e.message : "The AI could not read it."} You can also fill it in by hand.`);
    } finally {
      setBusy("");
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const next = {
      ...form, name: form.name.trim(), value: num(form.value),
      year: projects.find((p) => p.name === form.project)?.year ?? Number(form.year),
    };
    if (await run("saveSponsor", [openId, next], openId ? "Sponsor saved." : "Sponsor added.")) {
      setYear(next.year);
      close();
    }
  };
  const field = (k: "name" | "year" | "what" | "value" | "contact", label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, full = false) => (
    <label className={full ? "full" : ""}>
      {label}
      <input value={form![k]} onChange={(e) => setForm({ ...form!, [k]: e.target.value })} {...props} />
    </label>
  );
  const setPromise = (i: number, change: Partial<Promised>) =>
    setForm({ ...form!, promises: form!.promises.map((p, n) => (n === i ? { ...p, ...change } : p)) });

  const editor = () => (
    <form className="stack" onSubmit={submit}>
      <h3>{openId ? "Edit sponsor" : "Add sponsor"}</h3>
      {!openId && (
        <div className="ask">
          <label>Paste their email or message, and AI fills in the form (optional)
            <textarea rows={3} maxLength={8000} value={message} onChange={(e) => setMessage(e.target.value)} />
          </label>
          <OutlineButton type="button" style={{ marginTop: 10 }} disabled={!message.trim() || Boolean(busy)} onClick={readMessage}>
            {busy === "read" ? "Reading..." : "Fill in with AI"}
          </OutlineButton>
          {hint && <p className="muted" role="status">{hint}</p>}
        </div>
      )}
      <div className="grid">
        {field("name", "Sponsor", { required: true, maxLength: 80 }, true)}
        <label>What kind of support
          <select value={form!.kind} onChange={(e) => setForm({ ...form!, kind: e.target.value as SponsorKind })}>
            {KINDS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </select>
        </label>
        {field("value", form!.kind === "money" ? "Amount promised (RM)" : "Worth about (RM)", { inputMode: "decimal", placeholder: "0.00" })}
        {field("what", form!.kind === "money" ? "Details (optional)" : "What they give", { maxLength: 200, placeholder: form!.kind === "money" ? "" : "4 thrusters" }, true)}
        <label>For
          <select value={form!.project} onChange={(e) => setForm({ ...form!, project: e.target.value })}>
            <option value="">Whole club</option>
            {projects.filter((p) => p.status === "active" || p.name === form!.project).map((p) => <option key={p.name}>{p.name}</option>)}
          </select>
        </label>
        {form!.project
          ? <label>Year<input value={projects.find((p) => p.name === form!.project)?.year ?? form!.year} disabled /></label>
          : field("year", "Year", { required: true, inputMode: "numeric", pattern: "20[0-9]{2}", title: "A year such as 2027" })}
        {field("contact", "Contact person, email or phone (optional)", { maxLength: 200 }, true)}
      </div>
      {form!.kind === "money"
        ? <p className="muted">The money joins the {form!.project || "club"} budget only after you record that it arrived.</p>
        : <label className="tick"><input type="checkbox" checked={form!.arrived} onChange={(e) => setForm({ ...form!, arrived: e.target.checked })} />We have received it</label>}
      <div>
        <label>What we promised them: action and date</label>
        {form!.promises.map((p, i) => (
          <div className="promise" key={i}>
            <input aria-label="Promise" maxLength={200} value={p.text} placeholder="Logo on the team shirt" onChange={(e) => setPromise(i, { text: e.target.value })} />
            <input aria-label="Due date" type="date" value={p.due} onChange={(e) => setPromise(i, { due: e.target.value })} />
            <OutlineButton type="button" aria-label="Remove promise" onClick={() => setForm({ ...form!, promises: form!.promises.filter((_, n) => n !== i) })}>×</OutlineButton>
          </div>
        ))}
        {form!.promises.length < 20 && (
          <OutlineButton type="button" style={{ marginTop: 8 }} onClick={() => setForm({ ...form!, promises: [...form!.promises, { text: "", due: "", done: false }] })}>Add promise</OutlineButton>
        )}
      </div>
      <label>Notes (optional)
        <textarea rows={2} maxLength={500} value={form!.note} onChange={(e) => setForm({ ...form!, note: e.target.value })} />
      </label>
      {error && <div className="flag bad" role="alert">{error}</div>}
      <div className="row">
        <PrimaryButton disabled={Boolean(busy)}>{busy === "save" ? "Saving..." : openId ? "Save changes" : "Add sponsor"}</PrimaryButton>
        <OutlineButton type="button" onClick={() => { if (openId) { setForm(null); setError(""); } else close(); }}>Cancel</OutlineButton>
      </div>
    </form>
  );

  const details = (d: Sponsor) => {
    const [tone, label] = status(d);
    const got = received(d);
    const money = d.kind === "money";
    const target = d.project ? `the ${d.project} budget` : `the ${d.year} club budget`;
    return (
      <div className="stack">
        <div className="between"><h3>{d.name}</h3><span className={`tag ${tone}`}>{label}</span></div>
        <p className="muted">{kindLabel(d.kind)}{d.what && `: ${d.what}`}. For {d.project || "the whole club"}, {d.year}.</p>
        {d.contact && <p className="muted" style={{ overflowWrap: "anywhere" }}>Contact: {d.contact}</p>}
        {d.note && <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{d.note}</p>}
        {money ? (
          <>
            <div className="mini">
              <div><b>{rm(d.value)}</b><span>Promised</span></div>
              <div><b>{rm(got)}</b><span>Received</span></div>
              <div><b>{rm(Math.max(0, round2(d.value - got)))}</b><span>Still to come</span></div>
            </div>
            {d.payments.map((p) => (
              <div className="between pair" key={p.id}>
                <span>{p.date}{p.by && <span className="muted">, recorded by {p.by}</span>}</span>
                <span className="row"><b>{rm(p.amount)}</b>
                  <OutlineButton type="button" disabled={Boolean(busy)} onClick={async () => {
                    if (sure !== p.id) setSure(p.id);
                    else if (await run("removePayment", [d.id, p.id], `${rm(p.amount)} taken out of ${target}.`)) setSure("");
                  }}>{sure === p.id ? "Tap again" : "Remove"}</OutlineButton>
                </span>
              </div>
            ))}
            <form className="ask" onSubmit={async (e) => {
              e.preventDefault();
              if (await run("recordPayment", [d.id, num(amount), date], `${rm(num(amount))} added to ${target}.`)) setAmount("");
            }}>
              <div className="pay">
                <label>Money received (RM)<input required inputMode="decimal" value={amount} placeholder="0.00" onChange={(e) => setAmount(e.target.value)} /></label>
                <label>Date<input required type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
                <PrimaryButton disabled={Boolean(busy)}>{busy ? "Saving..." : "Add to budget"}</PrimaryButton>
              </div>
              <p className="muted" style={{ marginTop: 8 }}>This goes into {target}.</p>
            </form>
          </>
        ) : <p>Worth about <b>{rm(d.value)}</b>. Items and services are not added to the budget.</p>}
        {d.promises.length > 0 && (
          <div>
            <h3>What we promised them</h3>
            {d.promises.map((p, i) => (
              <label className="tick" key={i}>
                <input type="checkbox" checked={p.done} disabled={Boolean(busy)}
                  onChange={(e) => run("saveSponsor", [d.id, { ...d, promises: d.promises.map((x, n) => (n === i ? { ...x, done: e.target.checked } : x)) }], "Saved.")} />
                <span className={p.done ? "muted" : ""}>{p.text}{p.due && <span className={!p.done && p.due < isoDate() ? "no" : "muted"}>, by {p.due}{!p.done && p.due < isoDate() && " (late)"}</span>}</span>
              </label>
            ))}
          </div>
        )}
        {error && <div className="flag bad" role="alert">{error}</div>}
        <div className="row">
          <OutlineButton disabled={Boolean(busy)} onClick={() => {
            setError("");
            setForm({
              name: d.name, year: String(d.year), kind: d.kind, what: d.what, value: d.value ? d.value.toFixed(2) : "", arrived: d.arrived,
              project: d.project, contact: d.contact, note: d.note, promises: d.promises,
            });
          }}>Edit</OutlineButton>
          {!d.payments.length && (
            <OutlineButton className="no" disabled={Boolean(busy)} onClick={async () => {
              if (sure !== "delete") setSure("delete");
              else if (await run("deleteSponsor", [d.id], "Sponsor deleted.")) close();
            }}>{sure === "delete" ? "Tap again to delete" : "Delete"}</OutlineButton>
          )}
          <OutlineButton onClick={close}>Back</OutlineButton>
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="tools">
        <label>Year
          <select value={year} onChange={(e) => setYear(Number(e.target.value))}>{years.map((y) => <option key={y}>{y}</option>)}</select>
        </label>
        <label>Show
          <select value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
            <option value="">All types</option>
            {KINDS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </select>
        </label>
        <PrimaryButton onClick={startNew}>Add sponsor</PrimaryButton>
      </div>
      {list.length ? (
        <div className="deals">
          <table>
            <thead><tr><th>Sponsor</th><th>What they gave</th><th className="n">Value</th><th>Status</th><th>For</th><th>We owe them</th></tr></thead>
            <tbody>
              {list.map((d) => {
                const [tone, label] = status(d);
                const left = due(d);
                const late = left.some((p) => p.due && p.due < isoDate());
                return (
                  <tr key={d.id} onClick={() => setOpenId(d.id)}>
                    <td><button type="button">{d.name}</button></td>
                    <td data-label="What they gave">{kindLabel(d.kind)}{d.what && `: ${d.what}`}</td>
                    <td data-label="Value" className="n">{rm(worth(d))}{tone === "near" && <><br /><span className="muted">{rm(received(d))} received</span></>}</td>
                    <td className="state"><span className={`tag ${tone}`}>{label}</span></td>
                    <td data-label="For">{d.project || "Whole club"}</td>
                    <td data-label="We owe them" className={late ? "late" : ""}>
                      {!d.promises.length ? "Nothing" : !left.length ? "All done" : `${left.length} to do${late ? ", late" : ""}`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : <div className="none">No sponsors here yet.</div>}
      <dialog ref={dialogRef} onClose={close} aria-label={form ? "Sponsor form" : "Sponsor details"}>
        {form ? editor() : open && details(open)}
      </dialog>
    </>
  );
}
