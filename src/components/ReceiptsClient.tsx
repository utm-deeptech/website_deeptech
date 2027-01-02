"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { ProjectsView, ProjectRow } from "@/components/ProjectsView";
import { SponsorsView, moneyIn, sponsorTotals } from "@/components/SponsorsView";
import {
  Project,
  Receipt,
  ReceiptItem,
  ReceiptsState,
  ReceiptStatus,
  receiptsCall,
} from "@/lib/receiptsApi";
import {
  exportExcel,
  exportPdf,
  filesToPhoto,
  groupTotals,
  isoDate,
  num,
  rm,
  round2,
  slicesForAI,
  sumTotals,
} from "@/lib/receiptFiles";
import {
  OutlineButton,
  PrimaryButton,
  SectionHeading,
  SectionLabel,
  SectionLead,
} from "@/styles/SharedStyles";
import {
  DeptTab,
  DeptTabs,
  LoadingBox,
  LockedCard,
  LockedHint,
  PortalGrid,
  PortalSection,
} from "@/styles/PortalStyles";
import { ReceiptsBody } from "@/styles/ReceiptsStyles";

type View = "add" | "review" | "projects" | "sponsors" | "report";
type Filter = ReceiptStatus | "all";

const EMPTY_FORM = {
  vendor: "", date: "", no: "", project: "", category: "", paidBy: "",
  reimb: "", desc: "", link: "", extra: "", disc: "", total: "",
};
type FormKey = keyof typeof EMPTY_FORM;
type Draft = Omit<Receipt, "id" | "status" | "flags" | "photo" | "file" | "createdAt" | "note">;

const REQUIRED: [FormKey, string][] = [
  ["vendor", "vendor"], ["date", "date"], ["project", "project"],
  ["paidBy", "who paid"], ["reimb", "reimbursement"], ["total", "total"],
];

const plain = (s?: string) =>
  String(s || "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const text = (v: unknown) => (v == null ? "" : String(v).slice(0, 300));
const message = (e: unknown) =>
  e instanceof Error ? e.message : "Something went wrong. Please try again.";

function findProblems(r: Draft, all: Receipt[], editingId: string | null) {
  const out: string[] = [];
  const sum = round2(r.items.reduce((a, i) => a + num(i.amount), 0) + r.extra - r.disc);
  if (r.items.length && r.total && Math.abs(sum - r.total) > 0.05)
    out.push(`Items add up to ${rm(sum)} but the total is ${rm(r.total)}.`);
  const twin = all.find(
    (x) =>
      x.id !== editingId &&
      x.status !== "rejected" &&
      plain(x.vendor) === plain(r.vendor) &&
      ((r.no && plain(r.no) === plain(x.no)) ||
        (x.date === r.date && x.total === r.total))
  );
  if (twin) out.push(`Looks like a duplicate of ${twin.vendor}, ${twin.date}, ${rm(twin.total)}.`);
  if (r.date > isoDate()) out.push("The date is in the future.");
  return out;
}

function Photo({
  id, getPhoto, className, alt,
}: {
  id: string;
  getPhoto: (id: string) => Promise<string>;
  className: string;
  alt: string;
}) {
  const ref = useRef<HTMLImageElement>(null);
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    let live = true;
    const seen = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      seen.disconnect();
      getPhoto(id).then((u) => live && setSrc(u)).catch(() => {});
    });
    if (ref.current) seen.observe(ref.current);
    return () => {
      live = false;
      seen.disconnect();
    };
  }, [id, getPhoto]);
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src={src} className={className} alt={alt} />;
}

export function ReceiptsClient() {
  const { user, authLoading, signIn } = useAuth();
  const [data, setData] = useState<ReceiptsState | null>(null);
  const [loadError, setLoadError] = useState("");
  const [view, setView] = useState<View>("add");
  const [toast, setToast] = useState("");

  const [photo, setPhoto] = useState("");
  const [note, setNote] = useState("");
  const [form, setForm] = useState<typeof EMPTY_FORM | null>(null);
  const [items, setItems] = useState<ReceiptItem[]>([]);
  const [unsure, setUnsure] = useState<string[]>([]);
  const [foreign, setForeign] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState("");
  const [status, setStatus] = useState("");

  const [filter, setFilter] = useState<Filter>("pending");
  const [openId, setOpenId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [sureDelete, setSureDelete] = useState(false);

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [reportProject, setReportProject] = useState("");
  const [summary, setSummary] = useState("");
  const [reportStatus, setReportStatus] = useState("");

  const cameraRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const photos = useRef(new Map<string, Promise<string>>());
  const readRun = useRef(0);

  const uid = user?.uid;
  const load = useCallback(async () => {
    setLoadError("");
    try {
      setData(await receiptsCall<ReceiptsState>("load"));
    } catch (e) {
      setLoadError(message(e));
    }
  }, []);

  useEffect(() => {
    setData(null);
    photos.current.clear();
    if (uid) load();
  }, [uid, load]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    const d = dialogRef.current;
    if (openId && d && !d.open) d.showModal();
    if (!openId && d?.open) d.close();
  }, [openId]);

  const getPhoto = useCallback((id: string) => {
    let p = photos.current.get(id);
    if (!p) {
      p = receiptsCall<string>("getPhoto", id);
      p.catch(() => photos.current.delete(id));
      photos.current.set(id, p);
    }
    return p;
  }, []);

  const receipts = data?.receipts ?? [];
  const treasurer = Boolean(data?.me.treasurer);

  const reset = () => {
    readRun.current++;
    setPhoto("");
    setNote("");
    setForm(null);
    setItems([]);
    setUnsure([]);
    setForeign("");
    setEditingId(null);
    setStatus("");
    setBusy("");
  };

  const takeFiles = async (files: File[]) => {
    if (!files.length) return;
    setStatus("Opening file...");
    try {
      setPhoto(await filesToPhoto(files));
      setStatus("Add a short note, then read the receipt.");
    } catch {
      setStatus("That file could not be opened. Try a JPG, PNG or PDF, or a screenshot of it.");
    }
  };
  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    takeFiles(Array.from(e.target.files || []));
    e.target.value = "";
  };

  const readReceipt = async () => {
    if (!data) return;
    const run = ++readRun.current;
    setBusy("read");
    setStatus("Reading the receipt. This can take up to a minute...");
    try {
      const r = await receiptsCall<Record<string, unknown>>("readReceipt", await slicesForAI(photo), note);
      if (run !== readRun.current) return;
      if (!r || typeof r !== "object" || r.is_receipt === false) {
        setStatus("That does not look like a receipt. Try another photo, or fill it in by hand.");
        return;
      }
      const match = (v: unknown, list: string[]) =>
        list.find((x) => x.toLowerCase() === text(v).toLowerCase()) || "";
      const currency = text(r.currency);
      const other = /^(myr|rm|)$/i.test(currency) ? "" : currency.slice(0, 8);
      setForeign(other);
      setItems(
        (Array.isArray(r.items) ? r.items : []).slice(0, 60).map((i) => ({
          name: text(i?.name),
          qty: text(i?.qty ?? 1),
          amount: i?.amount == null ? "" : num(i.amount).toFixed(2),
        }))
      );
      setForm({
        vendor: text(r.vendor),
        date: /^\d{4}-\d\d-\d\d$/.test(text(r.date)) ? text(r.date) : "",
        no: text(r.receipt_no),
        project: match(r.project, data.projects),
        category: match(r.category, data.categories),
        paidBy: text(r.paid_by),
        reimb: r.reimburse === true ? "yes" : r.reimburse === false ? "no" : "",
        desc: text(r.description),
        link: "",
        extra: String(num(r.extra) || ""),
        disc: String(Math.abs(num(r.discount)) || ""),
        total: other || r.total == null ? "" : num(r.total).toFixed(2),
      });
      setUnsure(
        (Array.isArray(r.unsure) ? r.unsure : []).map((u) => (u === "receipt_no" ? "no" : String(u)))
      );
      setStatus("Done. Check every field against the photo.");
      setTimeout(() => window.innerWidth <= 800 && formRef.current?.scrollIntoView(), 50);
    } catch (e) {
      if (run === readRun.current) setStatus(`${message(e)} You can also fill it in by hand.`);
    } finally {
      if (run === readRun.current) setBusy("");
    }
  };

  const draft = (f: typeof EMPTY_FORM): Draft => ({
    vendor: f.vendor.trim(), date: f.date, no: f.no.trim(), project: f.project,
    category: f.category || "Other", paidBy: f.paidBy.trim(), reimb: f.reimb,
    desc: f.desc.trim(), link: f.link.trim(), extra: num(f.extra), disc: num(f.disc),
    total: num(f.total), items: items.filter((i) => i.name || i.amount),
  });
  const current = form ? draft(form) : null;
  const missing = current ? REQUIRED.filter(([k]) => !current[k] || (k === "total" && current.total <= 0)) : [];
  const problems = current ? findProblems(current, receipts, editingId) : [];

  const set = (k: FormKey) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const v = e.target.value;
      setForm((f) => f && { ...f, [k]: v });
      setUnsure((u) => u.filter((x) => x !== k));
    };
  const setItem = (i: number, k: keyof ReceiptItem, v: string) =>
    setItems((list) => list.map((x, n) => (n === i ? { ...x, [k]: v } : x)));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!current) return;
    if (missing.length) {
      formRef.current?.querySelector<HTMLElement>(`#r-${missing[0][0]}`)?.focus();
      setToast(`Still needed: ${missing.map((m) => m[1]).join(", ")}.`);
      return;
    }
    if (current.link && !/^https:\/\//i.test(current.link)) {
      setToast("The product link must start with https://");
      return;
    }
    setBusy("save");
    try {
      const old = receipts.find((r) => r.id === editingId);
      const slug = current.vendor.replace(/[^\p{L}\p{N}]+/gu, "-").slice(0, 40);
      setData(
        await receiptsCall<ReceiptsState>(
          "saveReceipt",
          editingId,
          {
            ...current, note: note.trim(), status: "pending", flags: problems,
            file: old?.file || `${current.date}_${slug}_RM${current.total.toFixed(2)}.jpg`,
          },
          editingId ? null : photo || null
        )
      );
      reset();
      setToast("Submitted. It is waiting for approval.");
    } catch (err) {
      setToast(message(err));
    } finally {
      setBusy("");
    }
  };

  const open = receipts.find((r) => r.id === openId);
  const closeDialog = () => {
    setOpenId(null);
    setReason("");
    setSureDelete(false);
  };
  const act = async (fn: () => Promise<ReceiptsState>, done: string) => {
    setBusy("act");
    try {
      setData(await fn());
      closeDialog();
      setToast(done);
    } catch (e) {
      setToast(message(e));
    } finally {
      setBusy("");
    }
  };
  const decide = (r: Receipt, next: ReceiptStatus, done: string) => {
    if (next === "rejected" && !reason.trim()) {
      dialogRef.current?.querySelector<HTMLElement>("#r-why")?.focus();
      setToast("Add a reason so the member knows what to fix.");
      return;
    }
    act(() => receiptsCall("saveReceipt", r.id, { ...r, status: next, reason: reason.trim() }, null), done);
  };
  const edit = (r: Receipt) => {
    reset();
    setEditingId(r.id);
    setNote(r.note || "");
    setItems(r.items.map((i) => ({ ...i, amount: num(i.amount).toFixed(2) })));
    setForm({
      vendor: r.vendor, date: r.date, no: r.no, project: r.project, category: r.category,
      paidBy: r.paidBy, reimb: r.reimb, desc: r.desc, link: r.link || "",
      extra: String(r.extra || ""), disc: String(r.disc || ""), total: r.total.toFixed(2),
    });
    closeDialog();
    setView("add");
    window.scrollTo({ top: 0 });
  };

  const byStatus = (s: Filter) => (s === "all" ? receipts : receipts.filter((r) => r.status === s));
  const shown = [...byStatus(filter)].sort((a, b) => b.createdAt - a.createdAt);
  const approved = byStatus("approved");
  const sponsors = data?.sponsors ?? [];
  const saved: Project[] = data?.projectList ?? Object.entries(data?.budgets || {}).map(([name, amount]) => (
    { name, year: new Date().getFullYear(), budget: amount, status: "active", start: "", end: "", lead: "", note: "" }
  ));
  // Sponsor money that has arrived is added on top of the club's own money.
  const projectList: ProjectRow[] = saved.map((p) => {
    const sponsored = moneyIn(sponsors.filter((d) => d.project === p.name));
    return { ...p, club: p.budget, sponsored, budget: round2(p.budget + sponsored) };
  });
  const sponsorMoney = moneyIn(sponsors.filter((d) => d.year === year));
  const clubGiven = round2(projectList.reduce((a, p) => a + (p.year === year ? p.club : 0), 0));
  const inYear = new Set(projectList.filter((p) => p.year === year).map((p) => p.name));
  const given = round2(projectList.reduce((a, p) => a + (p.year === year ? p.budget : 0), 0));
  const budget = round2((data?.yearBudgets?.[year] || clubGiven) + sponsorMoney);
  const spent = sumTotals(approved.filter((r) => inYear.has(r.project)));
  const waiting = sumTotals(byStatus("pending").filter((r) => inYear.has(r.project)));
  const report = approved
    .filter((r) => (!from || r.date >= from) && (!to || r.date <= to) && (!reportProject || r.project === reportProject))
    .sort((a, b) => (a.date < b.date ? -1 : 1));

  const runReport = async (label: string, fn: () => Promise<string>) => {
    setBusy("report");
    setReportStatus(label);
    try {
      setReportStatus(await fn());
    } catch (e) {
      setReportStatus(message(e));
    } finally {
      setBusy("");
    }
  };
  const draftSummary = () =>
    runReport("Writing...", async () => {
      const money = (list: [string, number][]) => list.map(([k, v]) => [k, rm(v)]);
      setSummary(
        await receiptsCall<string>("draftSummary", {
          from: from || "the start", to: to || "today", project: reportProject || "all projects",
          total: rm(sumTotals(report)), receipts: report.length,
          byProject: money(groupTotals(report, "project")),
          byCategory: money(groupTotals(report, "category")),
          awaitingReimbursement: rm(sumTotals(report.filter((r) => r.reimb === "yes"))),
          purchases: report.slice(0, 80).map((r) => [r.date, r.vendor, r.desc, rm(r.total)]),
        })
      );
      return "Draft ready. Edit it before you export.";
    });

  const field = (k: FormKey, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, full = false) => (
    <label className={full ? "full" : ""}>
      {label}
      <input id={`r-${k}`} value={form![k]} onChange={set(k)} {...props}
        className={`${unsure.includes(k) ? "unsure" : ""} ${props.className || ""}`} />
    </label>
  );

  const addView = () => (
    <div className="cols">
      <div className="stack">
        <div className="drop" onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); if (!editingId) takeFiles(Array.from(e.dataTransfer.files)); }}>
          {editingId && open === undefined && receipts.find((r) => r.id === editingId)?.photo ? (
            <Photo id={receipts.find((r) => r.id === editingId)!.photo} getPhoto={getPhoto} className="" alt="Receipt" />
          ) : photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt="Receipt preview" />
          ) : (
            <p className="muted">Take a photo, or add a screenshot or PDF.<br />For a long Shopee order, choose several screenshots at once, top to bottom.</p>
          )}
        </div>
        {!editingId && (
          <div className="row">
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" onChange={onPick} aria-label="Take photo" />
            <input ref={fileRef} type="file" accept="image/*,application/pdf" multiple onChange={onPick} aria-label="Choose files" />
            <PrimaryButton type="button" onClick={() => cameraRef.current?.click()}>Take photo</PrimaryButton>
            <OutlineButton type="button" onClick={() => fileRef.current?.click()}>Choose files</OutlineButton>
          </div>
        )}
        <label>
          What was it for?
          <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)}
            placeholder="2 thrusters for the ROV, paid by Ali, needs reimbursement" />
        </label>
        {!editingId && (
          <div className="row">
            <PrimaryButton type="button" disabled={!photo || Boolean(busy)} onClick={readReceipt}>
              {busy === "read" ? "Reading..." : "Read receipt"}
            </PrimaryButton>
            {busy === "read" ? (
              <OutlineButton type="button" onClick={() => { readRun.current++; setBusy(""); setStatus("Stopped."); }}>Stop</OutlineButton>
            ) : (
              <OutlineButton type="button" onClick={() => { setForm({ ...EMPTY_FORM, date: isoDate(), desc: note }); setItems([{ name: "", qty: "1", amount: "" }]); }}>
                Fill in by hand
              </OutlineButton>
            )}
          </div>
        )}
        <p className="muted" role="status">{status}</p>
      </div>

      {!form || !current ? (
        <div className="help">
          <h3>How it works</h3>
          <ol style={{ paddingLeft: 20 }}>
            <li>Add the receipt and a short note.</li>
            <li>The AI fills in the vendor, date, items, total, project and who paid.</li>
            <li>Fix anything wrong and submit.</li>
            <li>The treasurer approves it.</li>
          </ol>
        </div>
      ) : (
        <form ref={formRef} className="stack" onSubmit={submit} noValidate style={{ scrollMarginTop: 80 }}>
          <div className="stack" aria-live="polite">
            {foreign && <div className="flag">This receipt is in {foreign}. Enter what was actually charged in RM.</div>}
            {missing.length > 0 && <div className="flag">Still needed: {missing.map((m) => m[1]).join(", ")}.</div>}
            {problems.map((p) => <div key={p} className="flag bad">{p}</div>)}
            {!foreign && !missing.length && !problems.length && <div className="flag ok">Everything needed is there and no problems were found.</div>}
          </div>
          <div className="grid">
            {field("vendor", "Vendor", {}, true)}
            {field("date", "Date", { type: "date" })}
            {field("no", "Receipt or order no.")}
            <label>Project (required)
              <select id="r-project" value={form.project} onChange={set("project")}>
                <option value="">Choose</option>
                {form.project && !data!.projects.includes(form.project) && <option>{form.project}</option>}
                {data!.projects.map((p) => <option key={p}>{p}</option>)}
              </select>
            </label>
            <label>Category
              <select id="r-category" value={form.category} onChange={set("category")}>
                <option value="">Choose</option>
                {data!.categories.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            {field("paidBy", "Paid by (required)")}
            <label>Reimbursement
              <select id="r-reimb" value={form.reimb} onChange={set("reimb")}>
                <option value="">Choose</option>
                <option value="yes">Needed</option>
                <option value="no">Not needed</option>
              </select>
            </label>
            {field("desc", "Description for the report", {}, true)}
            {field("link", "Product link (optional)", { type: "url", placeholder: "https://" }, true)}
          </div>
          <div>
            <label>Items: name, quantity, line amount in RM</label>
            {items.map((it, i) => (
              <div className="item" key={i}>
                <input aria-label="Item name" value={it.name} onChange={(e) => setItem(i, "name", e.target.value)} />
                <input aria-label="Quantity" inputMode="decimal" value={it.qty} onChange={(e) => setItem(i, "qty", e.target.value)} />
                <input aria-label="Line amount" inputMode="decimal" value={it.amount} onChange={(e) => setItem(i, "amount", e.target.value)} />
                <OutlineButton type="button" aria-label="Remove item" onClick={() => setItems((l) => l.filter((_, n) => n !== i))}>×</OutlineButton>
              </div>
            ))}
            <OutlineButton type="button" style={{ marginTop: 8 }} onClick={() => setItems((l) => [...l, { name: "", qty: "1", amount: "" }])}>Add item</OutlineButton>
          </div>
          <div className="grid">
            {field("extra", "Tax and shipping added (RM)", { inputMode: "decimal" })}
            {field("disc", "Discount (RM)", { inputMode: "decimal" })}
            {field("total", "Total paid (RM, required)", { inputMode: "decimal", className: "big" }, true)}
          </div>
          <div className="row">
            <PrimaryButton disabled={Boolean(busy)}>{busy === "save" ? "Saving..." : editingId ? "Save changes" : "Submit for approval"}</PrimaryButton>
            <OutlineButton type="button" onClick={reset}>{editingId ? "Cancel" : "Clear"}</OutlineButton>
          </div>
        </form>
      )}
    </div>
  );

  const reviewView = () => (
    <>
      <DeptTabs>
        {(["pending", "approved", "rejected", "all"] as Filter[]).map((f) => (
          <DeptTab key={f} $active={filter === f} onClick={() => setFilter(f)}>
            {f[0].toUpperCase() + f.slice(1)} ({byStatus(f).length})
          </DeptTab>
        ))}
      </DeptTabs>
      {shown.map((r) => (
        <button key={r.id} className="card" onClick={() => setOpenId(r.id)}>
          {r.photo ? <Photo id={r.photo} getPhoto={getPhoto} className="thumb" alt="" /> : <span className="thumb" />}
          <span>
            <b>{r.vendor}</b><br />
            <span className="muted">{r.date}, {r.project}, paid by {r.paidBy}</span>
            {r.flags?.length > 0 && <><br /><span className="muted no">{r.flags.join(" ")}</span></>}
          </span>
          <span className="amt">{rm(r.total)}<br /><span className={`tag ${r.status}`}>{r.status}</span></span>
        </button>
      ))}
      {!shown.length && <div className="none">{filter === "pending" ? "Nothing is waiting for approval." : "No receipts here yet."}</div>}
    </>
  );

  const reportView = () => (
    <>
      <div className="filters">
        <label>From<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label>To<input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
        <label>Project
          <select value={reportProject} onChange={(e) => setReportProject(e.target.value)}>
            <option value="">All projects</option>
            {projectList.map((p) => <option key={p.name}>{p.name}</option>)}
          </select>
        </label>
      </div>
      {report.length ? (
        <>
          <h3>{rm(sumTotals(report))} across {report.length} approved receipt{report.length > 1 ? "s" : ""}</h3>
          <table>
            <thead><tr><th>Date</th><th>Description</th><th className="hm">Project</th><th className="hm">Paid by</th><th className="n">Amount</th></tr></thead>
            <tbody>
              {report.map((r) => (
                <tr key={r.id}>
                  <td className="nw">{r.date}</td><td><b>{r.vendor}</b><br />{r.desc}</td>
                  <td className="hm">{r.project}</td><td className="hm">{r.paidBy}</td><td className="n">{rm(r.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h3>Summary</h3>
          <div className="stack">
            <textarea rows={6} aria-label="Report summary" value={summary} onChange={(e) => setSummary(e.target.value)}
              placeholder="Write one, or let the AI draft it from the approved receipts." />
            <div className="row">
              <OutlineButton disabled={Boolean(busy)} onClick={draftSummary}>Draft summary</OutlineButton>
              <PrimaryButton disabled={Boolean(busy)} onClick={() => runReport("Preparing the PDF...", async () => {
                const lost = await exportPdf(report, { period: `${from || "Start"} to ${to || isoDate()}`, project: reportProject || "all projects", summary }, getPhoto);
                return lost ? `PDF ready, but ${lost} photo(s) could not be added.` : "PDF ready.";
              })}>Download PDF with receipts</PrimaryButton>
              <OutlineButton disabled={Boolean(busy)} onClick={() => runReport("Preparing the Excel file...", async () => { await exportExcel(report); return "Excel file ready."; })}>Download Excel</OutlineButton>
            </div>
            <p className="muted" role="status">{reportStatus}</p>
          </div>
        </>
      ) : <div className="none">No approved receipts here. Approve one under Review first.</div>}
    </>
  );

  const details = (r: Receipt) => {
    const canEdit = treasurer ? r.status === "pending" : r.status !== "approved";
    const rows: [string, string | undefined][] = [
      ["Status", r.status + (r.reason ? `: ${r.reason}` : "")], ["Date", r.date], ["Number", r.no], ["Project", r.project],
      ["Category", r.category], ["Paid by", r.paidBy], ["Reimbursement", r.reimb === "yes" ? "Needed" : "Not needed"],
      ["Description", r.desc], ["Note", r.note], ["Submitted by", r.byName || r.by],
    ];
    return (
      <div className="cols">
        {r.photo ? <Photo id={r.photo} getPhoto={getPhoto} className="photo" alt="Receipt photo" /> : <div className="none">No photo attached</div>}
        <div className="stack">
          <div><h3>{r.vendor}</h3><p className="amt" style={{ textAlign: "left", fontSize: 26 }}>{rm(r.total)}</p></div>
          {r.flags?.map((f) => <div key={f} className="flag bad">{f}</div>)}
          <dl>
            {rows.filter((x) => x[1]).map(([k, v]) => <React.Fragment key={k}><dt>{k}</dt><dd>{v}</dd></React.Fragment>)}
            {/^https:\/\//i.test(r.link || "") && <><dt>Link</dt><dd><a href={r.link} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline" }}>Product page</a></dd></>}
          </dl>
          <table><tbody>{r.items.map((i, n) => <tr key={n}><td>{i.name}</td><td className="n">{i.qty}</td><td className="n">{rm(num(i.amount))}</td></tr>)}</tbody></table>
          {treasurer && r.status === "pending" && <label>Reason, if rejecting<input id="r-why" value={reason} onChange={(e) => setReason(e.target.value)} /></label>}
          <div className="row">
            {treasurer && r.status === "pending" && <>
              <PrimaryButton disabled={Boolean(busy)} onClick={() => decide(r, "approved", "Approved and counted in the budget.")}>Approve</PrimaryButton>
              <OutlineButton className="no" disabled={Boolean(busy)} onClick={() => decide(r, "rejected", "Rejected.")}>Reject</OutlineButton>
            </>}
            {treasurer && r.status !== "pending" && <OutlineButton disabled={Boolean(busy)} onClick={() => decide(r, "pending", "Moved back to pending.")}>Move back to pending</OutlineButton>}
            {canEdit && <OutlineButton onClick={() => edit(r)}>Edit</OutlineButton>}
            {treasurer && <OutlineButton className="no" disabled={Boolean(busy)} onClick={() => sureDelete ? act(() => receiptsCall("deleteReceipt", r.id), "Receipt deleted.") : setSureDelete(true)}>{sureDelete ? "Tap again to delete" : "Delete"}</OutlineButton>}
            <OutlineButton onClick={closeDialog}>Close</OutlineButton>
          </div>
          <p className="muted">{r.log?.map((l, n) => <React.Fragment key={n}>{new Date(l.at).toLocaleString("en-MY", { dateStyle: "medium", timeStyle: "short" })}: {l.what}{l.who ? ` by ${l.who}` : ""}<br /></React.Fragment>)}</p>
        </div>
      </div>
    );
  };

  const pendingCount = byStatus("pending").length;
  return (
    <PortalSection id="receipts">
      <div className="container">
        <SectionLabel>Member Resources</SectionLabel>
        <SectionHeading>Receipts and budget.</SectionHeading>
        <SectionLead>
          Snap a receipt, add a short note and check what the AI read. The
          treasurer approves it and it goes into the club report.
        </SectionLead>
        {authLoading ? (
          <PortalGrid><LoadingBox>Checking session...</LoadingBox></PortalGrid>
        ) : !user ? (
          <PortalGrid>
            <LockedCard>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <h3>Members only</h3>
              <p>Sign in to add a receipt.</p>
              <PrimaryButton onClick={signIn}>Sign in with Google</PrimaryButton>
              <LockedHint>UTM emails only (@utm.my or @graduate.utm.my)</LockedHint>
            </LockedCard>
          </PortalGrid>
        ) : !data ? (
          <PortalGrid>
            <LoadingBox>
              {loadError || "Loading receipts..."}
              {loadError && <><br /><br /><OutlineButton onClick={load}>Try again</OutlineButton></>}
            </LoadingBox>
          </PortalGrid>
        ) : (
          <ReceiptsBody>
            {treasurer && (
              <div className="figs">
                {(view === "sponsors" ? sponsorTotals(sponsors, year) : [
                  [rm(budget), `${year} budget`], [rm(given), "Given to projects"], [rm(spent), "Spent"],
                  [rm(waiting), "Waiting"], [rm(round2(budget - spent)), "Left"],
                ]).map(([value, label]) => <div key={label}><b>{value}</b><span>{label}</span></div>)}
              </div>
            )}
            <DeptTabs style={{ marginBottom: 24 }}>
              <DeptTab $active={view === "add"} onClick={() => setView("add")}>{editingId ? "Edit receipt" : "Add receipt"}</DeptTab>
              <DeptTab $active={view === "review"} onClick={() => { setView("review"); load(); }}>{treasurer ? "Review" : "My receipts"}{pendingCount ? ` (${pendingCount})` : ""}</DeptTab>
              {data.projectList && <DeptTab $active={view === "projects"} onClick={() => setView("projects")}>Projects</DeptTab>}
              {data.sponsors && <DeptTab $active={view === "sponsors"} onClick={() => setView("sponsors")}>Sponsors</DeptTab>}
              {treasurer && <DeptTab $active={view === "report"} onClick={() => setView("report")}>Report</DeptTab>}
            </DeptTabs>
            {view === "add" ? addView() : view === "review" || !treasurer ? reviewView() : view === "projects" ? (
              <ProjectsView projects={projectList} receipts={receipts} year={year} setYear={setYear} given={given}
                yearBudget={data.yearBudgets?.[year] || 0} budget={budget} sponsorMoney={sponsorMoney} sponsors={sponsors}
                save={async (fn, args, done) => { setData(await receiptsCall<ReceiptsState>(fn, ...args)); setToast(done); }}
                openReceipt={setOpenId}
                openReport={(name) => { setFrom(""); setTo(""); setReportProject(name); setView("report"); window.scrollTo({ top: 0 }); }} />
            ) : view === "sponsors" ? (
              <SponsorsView sponsors={sponsors} projects={saved} year={year} setYear={setYear}
                save={async (fn, args, done) => { setData(await receiptsCall<ReceiptsState>(fn, ...args)); setToast(done); }} />
            ) : reportView()}
            <dialog ref={dialogRef} onClose={closeDialog} aria-label="Receipt details">{open && details(open)}{open && toast && <div className="toast" role="status">{toast}</div>}</dialog>
            {!open && toast && <div className="toast" role="status">{toast}</div>}
          </ReceiptsBody>
        )}
      </div>
    </PortalSection>
  );
}
