"use client";

import React, { useEffect, useRef, useState } from "react";
import type { Project, Receipt, Sponsor } from "@/lib/receiptsApi";
import { groupTotals, num, rm, round2, sumTotals } from "@/lib/receiptFiles";
import { moneyIn } from "@/components/SponsorsView";
import { OutlineButton, PrimaryButton } from "@/styles/SharedStyles";

/** budget includes sponsor money that has arrived; club is the part set by the treasurer. */
export type ProjectRow = Project & { club: number; sponsored: number };
type Form = Omit<Project, "year" | "budget"> & { year: string; budget: string };
type Save = (fn: "saveProject" | "deleteProject" | "saveYearBudget", args: unknown[], done: string) => Promise<void>;

const showDay = (d: string) =>
  new Date(`${d}T00:00:00`).toLocaleDateString("en-MY", { day: "numeric", month: "short", year: "numeric" });
const period = (p: Project) =>
  p.start && p.end ? `${showDay(p.start)} to ${showDay(p.end)}`
    : p.start ? `From ${showDay(p.start)}` : p.end ? `Until ${showDay(p.end)}` : `All of ${p.year}`;

function usage(p: ProjectRow, receipts: Receipt[]) {
  const own = receipts.filter((r) => r.project === p.name);
  const approved = own.filter((r) => r.status === "approved");
  const spent = sumTotals(approved);
  const over = spent > p.budget;
  const pct = p.budget ? Math.round((spent / p.budget) * 100) : 0;
  const near = !over && pct >= 80;
  const tag = p.status === "closed" ? ["closed", "Closed"]
    : over ? ["over", p.budget ? "Over budget" : "No budget set"]
      : near ? ["near", "Almost used"] : ["active", "Active"];
  return {
    own, approved, spent, over, near, pct, tag, left: round2(p.budget - spent),
    waiting: sumTotals(own.filter((r) => r.status === "pending")),
  };
}

const Meter = ({ pct, tone = "" }: { pct: number; tone?: string }) => (
  <span className="meter"><i className={tone} style={{ width: `${Math.min(100, pct)}%` }} /></span>
);

export function ProjectsView({
  projects, receipts, year, setYear, given, yearBudget, budget, sponsorMoney, sponsors, save, openReceipt, openReport,
}: {
  projects: ProjectRow[];
  receipts: Receipt[];
  year: number;
  setYear: (y: number) => void;
  given: number;
  yearBudget: number;
  budget: number;
  sponsorMoney: number;
  sponsors: Sponsor[];
  save: Save;
  openReceipt: (id: string) => void;
  openReport: (name: string) => void;
}) {
  const [show, setShow] = useState<"all" | Project["status"]>("all");
  const [openName, setOpenName] = useState<string | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sureDelete, setSureDelete] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const open = projects.find((p) => p.name === openName);
  const showing = Boolean(form || open);
  useEffect(() => {
    const d = dialogRef.current;
    if (showing && d && !d.open) d.showModal();
    if (!showing && d?.open) d.close();
  }, [showing]);

  const now = new Date().getFullYear();
  const years = [...new Set([now, now + 1, year, ...projects.map((p) => p.year)])].sort((a, b) => b - a);
  const list = projects
    .filter((p) => p.year === year && (show === "all" || p.status === show))
    .sort((a, b) => a.status.localeCompare(b.status));

  const close = () => {
    setOpenName(null);
    setForm(null);
    setError("");
    setSureDelete(false);
  };
  const run = async (...args: Parameters<Save>) => {
    setBusy(true);
    setError("");
    try {
      await save(...args);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const startNew = () =>
    setForm({ name: "", year: String(year), budget: "", status: "active", start: "", end: "", lead: "", note: "" });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const next = { ...form, name: form.name.trim(), year: Number(form.year), budget: num(form.budget) };
    if (await run("saveProject", [openName || "", next], openName ? "Project saved." : "Project added.")) {
      setYear(next.year);
      close();
    }
  };
  const field = (k: keyof Form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, full = false) => (
    <label className={full ? "full" : ""}>
      {label}
      <input value={form![k]} onChange={(e) => setForm({ ...form!, [k]: e.target.value })} {...props} />
    </label>
  );

  const editor = () => (
    <form className="stack" onSubmit={submit}>
      <h3>{openName ? "Edit project" : "New project"}</h3>
      <div className="grid">
        {field("name", "Name", { required: true, maxLength: 60, placeholder: `Recruitment ${year}`, autoFocus: true }, true)}
        {field("year", "Year", { required: true, inputMode: "numeric", pattern: "20[0-9]{2}", title: "A year such as 2027" })}
        {field("budget", "Club money (RM)", { inputMode: "decimal", placeholder: "0.00" })}
        {field("start", "Start (optional)", { type: "date" })}
        {field("end", "End (optional)", { type: "date" })}
        {field("lead", "Person in charge (optional)", { maxLength: 80 }, true)}
        <p className="muted full">Sponsor money for this project is added on top when it arrives.</p>
        <label className="full">Notes (optional)
          <textarea rows={3} maxLength={500} value={form!.note} onChange={(e) => setForm({ ...form!, note: e.target.value })} />
        </label>
      </div>
      {error && <div className="flag bad" role="alert">{error}</div>}
      <div className="row">
        <PrimaryButton disabled={busy}>{busy ? "Saving..." : openName ? "Save changes" : "Add project"}</PrimaryButton>
        <OutlineButton type="button" onClick={() => { setError(""); if (openName) setForm(null); else close(); }}>Cancel</OutlineButton>
      </div>
    </form>
  );

  const details = (p: ProjectRow) => {
    const backers = sponsors.filter((d) => d.project === p.name);
    const u = usage(p, receipts);
    const closed = p.status === "closed";
    return (
      <div className="stack">
        <div className="between"><h3>{p.name}</h3><span className={`tag ${u.tag[0]}`}>{u.tag[1]}</span></div>
        <p className="muted">{period(p)}{p.lead && `. In charge: ${p.lead}`}</p>
        {p.note && <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{p.note}</p>}
        <div className="mini">
          <div><b>{rm(p.budget)}</b><span>Budget</span></div>
          <div><b>{rm(u.spent)}</b><span>Spent</span></div>
          <div><b>{rm(u.waiting)}</b><span>Waiting</span></div>
          <div><b className={u.over ? "no" : ""}>{rm(u.left)}</b><span>Left</span></div>
        </div>
        {p.sponsored > 0 && <p className="muted">Budget: {rm(p.club)} club money and {rm(p.sponsored)} from sponsors.</p>}
        {backers.length > 0 && (
          <div>
            <h3>Sponsors</h3>
            {backers.map((d) => (
              <div className="between pair" key={d.id}><span>{d.name}{d.kind !== "money" && `: ${d.what || d.kind}`}</span>
                <b>{d.kind === "money" ? `${rm(moneyIn([d]))} received` : d.arrived ? "Received" : "Promised"}</b></div>
            ))}
          </div>
        )}
        {u.approved.length > 0 && (
          <div>
            <h3>Where the money went</h3>
            {groupTotals(u.approved, "category").map(([name, total]) => (
              <div className="cat" key={name}><span>{name}</span><Meter pct={(total / u.spent) * 100} /><b>{rm(total)}</b></div>
            ))}
          </div>
        )}
        <div>
          <h3>Receipts ({u.own.length})</h3>
          {[...u.own].sort((a, b) => (a.date < b.date ? 1 : -1)).map((r) => (
            <button type="button" className="line" key={r.id} onClick={() => { close(); openReceipt(r.id); }}>
              <span className="muted">{r.date}</span>
              <span>{r.vendor}{r.status !== "approved" && <> <span className={`tag ${r.status}`}>{r.status}</span></>}</span>
              <b>{rm(r.total)}</b>
            </button>
          ))}
          {!u.own.length && <p className="muted">No receipts yet.</p>}
        </div>
        {error && <div className="flag bad" role="alert">{error}</div>}
        <div className="row">
          <PrimaryButton disabled={busy} onClick={() => { setError(""); setForm({ name: p.name, status: p.status, start: p.start, end: p.end, lead: p.lead, note: p.note, year: String(p.year), budget: p.club ? p.club.toFixed(2) : "" }); }}>Edit</PrimaryButton>
          {u.approved.length > 0 && <OutlineButton onClick={() => { close(); openReport(p.name); }}>Open report</OutlineButton>}
          <OutlineButton disabled={busy} onClick={() => run("saveProject", [p.name, { ...p, budget: p.club, status: closed ? "active" : "closed" }], closed ? "Project reopened." : "Project closed. Members cannot add receipts to it.")}>
            {closed ? "Reopen project" : "Close project"}
          </OutlineButton>
          {!u.own.length && (
            <OutlineButton className="no" disabled={busy} onClick={async () => {
              if (!sureDelete) setSureDelete(true);
              else if (await run("deleteProject", [p.name], "Project deleted.")) close();
            }}>{sureDelete ? "Tap again to delete" : "Delete"}</OutlineButton>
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
          <select value={year} onChange={(e) => setYear(Number(e.target.value))}>
            {years.map((y) => <option key={y}>{y}</option>)}
          </select>
        </label>
        <label>Show
          <select value={show} onChange={(e) => setShow(e.target.value as typeof show)}>
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="closed">Closed</option>
          </select>
        </label>
        <label className="money">Club money for {year} (RM)
          <input key={`${year}-${yearBudget}`} inputMode="decimal" defaultValue={yearBudget ? yearBudget.toFixed(2) : ""} placeholder="Not set" disabled={busy}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            onBlur={(e) => num(e.target.value) !== yearBudget && run("saveYearBudget", [year, num(e.target.value)], `${year} budget saved.`)} />
        </label>
        <PrimaryButton onClick={startNew}>New project</PrimaryButton>
      </div>
      {!showing && error && <div className="flag bad" role="alert" style={{ marginBottom: 16 }}>{error}</div>}
      {sponsorMoney > 0 && <p className="muted" style={{ marginBottom: 16 }}>{rm(sponsorMoney)} received from sponsors is added to the {year} budget.</p>}
      {yearBudget > 0 && given > budget && (
        <div className="flag bad" style={{ marginBottom: 16 }}>Projects have been given {rm(round2(given - budget))} more than the {year} budget.</div>
      )}
      <div className="projects">
        {list.map((p) => {
          const u = usage(p, receipts);
          return (
            <button type="button" className="project" key={p.name} onClick={() => setOpenName(p.name)}>
              <span className="between"><b>{p.name}</b><span className={`tag ${u.tag[0]}`}>{u.tag[1]}</span></span>
              <span className="muted">{period(p)}</span>
              <span className={`left ${u.over ? "no" : ""}`}>{rm(Math.abs(u.left))}</span>
              <span className="muted">{!p.budget ? "No budget set" : `${u.over ? "over" : "left of"} ${rm(p.budget)}`}</span>
              <Meter pct={u.over ? 100 : u.pct} tone={u.over ? "over" : u.near ? "near" : ""} />
              <span className="between muted"><span>{rm(u.spent)} spent</span><span>{u.waiting ? `${rm(u.waiting)} waiting` : p.budget ? `${u.pct}% used` : ""}</span></span>
            </button>
          );
        })}
        <button type="button" className="project add" onClick={startNew}>
          <b>+ New project</b><span className="muted">Recruitment, a competition, an event</span>
        </button>
      </div>
      <dialog ref={dialogRef} onClose={close} aria-label={form ? "Project form" : "Project details"}>
        {form ? editor() : open && details(open)}
      </dialog>
    </>
  );
}
