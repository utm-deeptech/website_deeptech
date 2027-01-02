import type { Receipt } from "@/lib/receiptsApi";

export const round2 = (n: number) => Math.round(n * 100) / 100;

export function num(value: unknown) {
  const n = parseFloat(String(value ?? "").replace(/rm|,|\s/gi, ""));
  return Number.isFinite(n) ? round2(n) : 0;
}

export const rm = (n: number) =>
  `${n < 0 ? "-" : ""}RM ${Math.abs(n).toLocaleString("en-MY", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export function isoDate(d = new Date()) {
  const p = (x: number) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export const sumTotals = (list: Receipt[]) =>
  round2(list.reduce((a, r) => a + r.total, 0));

export function groupTotals(list: Receipt[], key: "project" | "category") {
  const out: Record<string, number> = {};
  for (const r of list) out[r[key]] = round2((out[r[key]] || 0) + r.total);
  return Object.entries(out).sort((a, b) => b[1] - a[1]);
}

function newCanvas(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w);
  canvas.height = Math.round(h);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return { canvas, ctx };
}

async function loadImage(src: string) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

const PDFJS = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";

/* eslint-disable @typescript-eslint/no-explicit-any */
async function pdfPages(file: File): Promise<HTMLCanvasElement[]> {
  const w = window as any;
  if (!w.pdfjsLib) {
    await new Promise<void>((resolve, reject) => {
      const s = document.createElement("script");
      s.src = `${PDFJS}pdf.min.js`;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("PDF reader did not load"));
      document.head.append(s);
    });
    w.pdfjsLib.GlobalWorkerOptions.workerSrc = `${PDFJS}pdf.worker.min.js`;
  }
  const pdf = await w.pdfjsLib.getDocument({
    data: await file.arrayBuffer(),
    isEvalSupported: false,
  }).promise;
  const pages: HTMLCanvasElement[] = [];
  for (let i = 1; i <= Math.min(3, pdf.numPages); i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: 1.7 });
    const { canvas, ctx } = newCanvas(viewport.width, viewport.height);
    await page.render({ canvasContext: ctx, viewport }).promise;
    pages.push(canvas);
  }
  return pages;
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Joins photos, screenshots or PDF pages top to bottom into one readable JPEG. */
export async function filesToPhoto(files: File[]): Promise<string> {
  const parts: { src: CanvasImageSource; w: number; h: number }[] = [];
  for (const file of files.slice(0, 5)) {
    if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
      for (const c of await pdfPages(file))
        parts.push({ src: c, w: c.width, h: c.height });
    } else {
      const url = URL.createObjectURL(file);
      try {
        const img = await loadImage(url);
        parts.push({ src: img, w: img.naturalWidth, h: img.naturalHeight });
      } finally {
        URL.revokeObjectURL(url);
      }
    }
  }
  const ratio = parts.reduce((a, p) => a + p.h / p.w, 0);
  // Keep text sharp on long screenshots, within about 7 megapixels and phone canvas limits.
  const width = Math.min(
    1400,
    Math.max(...parts.map((p) => p.w)),
    Math.sqrt(7e6 / ratio),
    12000 / ratio
  );
  const { canvas, ctx } = newCanvas(width, width * ratio);
  let y = 0;
  for (const p of parts) {
    const h = (width * p.h) / p.w;
    ctx.drawImage(p.src, 0, y, width, h);
    y += h;
  }
  return canvas.toDataURL("image/jpeg", 0.84);
}

/** Cuts a long image into overlapping pieces, because the AI shrinks very tall images. */
export async function slicesForAI(photo: string): Promise<string[]> {
  const img = await loadImage(photo);
  const { naturalWidth: w, naturalHeight: h } = img;
  if (h <= w * 2.2) return [photo];
  const count = Math.min(5, Math.ceil(h / (w * 1.8)));
  const step = h / count;
  return Array.from({ length: count }, (_, i) => {
    const top = Math.max(0, i * step - 60);
    const height = Math.min(h, (i + 1) * step) - top;
    const { canvas, ctx } = newCanvas(w, height);
    ctx.drawImage(img, 0, -top);
    return canvas.toDataURL("image/jpeg", 0.86);
  });
}

export async function exportExcel(list: Receipt[]) {
  const XLSX = await import("xlsx");
  const book = XLSX.utils.book_new();
  const rows: (string | number)[][] = [
    ["Date", "Vendor", "Receipt no.", "Project", "Category", "Description", "Paid by", "Reimbursement", "Total (RM)", "Product link", "Photo file"],
    ...list.map((r) => [
      r.date, r.vendor, r.no, r.project, r.category, r.desc, r.paidBy,
      r.reimb === "yes" ? "Needed" : "Not needed",
      r.total, r.link || "", r.photo ? r.file : "",
    ]),
  ];
  const sheet = XLSX.utils.aoa_to_sheet([
    ...rows,
    ["Total", "", "", "", "", "", "", "", sumTotals(list)],
  ]);
  sheet[`I${rows.length + 1}`].f = `SUM(I2:I${rows.length})`;
  sheet["!cols"] = [11, 26, 18, 12, 22, 44, 16, 15, 12, 30, 40].map((wch) => ({ wch }));
  XLSX.utils.book_append_sheet(book, sheet, "Receipts");
  const items = XLSX.utils.aoa_to_sheet([
    ["Date", "Vendor", "Item", "Quantity", "Amount (RM)"],
    ...list.flatMap((r) =>
      r.items.map((i) => [r.date, r.vendor, i.name, num(i.qty) || i.qty, num(i.amount)])
    ),
  ]);
  items["!cols"] = [11, 26, 40, 10, 13].map((wch) => ({ wch }));
  XLSX.utils.book_append_sheet(book, items, "Items");
  XLSX.writeFile(book, `DeepTech-spending-${isoDate()}.xlsx`);
}

/** Returns how many photos could not be added. */
export async function exportPdf(
  list: Receipt[],
  info: { period: string; project: string; summary: string },
  getPhoto: (id: string) => Promise<string>
) {
  const { jsPDF } = await import("jspdf");
  const { default: autoTable } = await import("jspdf-autotable");
  const doc = new jsPDF();
  const M = 16;
  doc.setFillColor(20, 27, 66).rect(0, 0, 210, 34, "F");
  doc.setTextColor(255).setFont("helvetica", "bold").setFontSize(20);
  doc.text("UTM DeepTech spending report", M, 16);
  doc.setFont("helvetica", "normal").setFontSize(11);
  doc.text(`${info.period}, ${info.project}`, M, 25);
  doc.setTextColor(26, 34, 74).setFontSize(16);
  doc.text(`${rm(sumTotals(list))} across ${list.length} receipt${list.length > 1 ? "s" : ""}`, M, 46);
  let y = 55;
  if (info.summary.trim()) {
    doc.setFontSize(11);
    for (const line of doc.splitTextToSize(info.summary.trim(), 210 - 2 * M) as string[]) {
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
      doc.text(line, M, y);
      y += 5.6;
    }
    y += 4;
  }
  const common = {
    margin: { left: M, right: M },
    headStyles: { fillColor: [38, 51, 109] as [number, number, number] },
    styles: { fontSize: 9 },
  };
  autoTable(doc, {
    ...common,
    startY: y,
    head: [["No.", "Date", "Vendor", "Description", "Project", "Paid by", { content: "RM", styles: { halign: "right" } }]],
    body: list.map((r, i) => [i + 1, r.date, r.vendor, r.desc, r.project, r.paidBy, r.total.toFixed(2)]),
    foot: [["", "", "", "", "", "Total", { content: sumTotals(list).toFixed(2), styles: { halign: "right" } }]],
    showFoot: "lastPage",
    footStyles: { fillColor: [236, 238, 242], textColor: [26, 34, 74] },
    columnStyles: { 0: { cellWidth: 10 }, 1: { cellWidth: 21 }, 6: { halign: "right", cellWidth: 20 } },
  });
  autoTable(doc, {
    ...common,
    head: [["Category", { content: "RM", styles: { halign: "right" } }]],
    body: groupTotals(list, "category").map(([k, v]) => [k, v.toFixed(2)]),
    columnStyles: { 1: { halign: "right", cellWidth: 30 } },
  });
  let missing = 0;
  for (const [i, r] of list.entries()) {
    if (!r.photo) continue;
    try {
      const src = await getPhoto(r.photo);
      const img = await loadImage(src);
      doc.addPage();
      doc.setFontSize(12).text(`Receipt ${i + 1}: ${r.vendor}, ${r.date}, ${rm(r.total)}`.slice(0, 90), M, 18);
      const k = Math.min(178 / img.naturalWidth, 250 / img.naturalHeight);
      doc.addImage(src, "JPEG", M, 26, img.naturalWidth * k, img.naturalHeight * k);
    } catch {
      missing++;
    }
  }
  doc.save(`DeepTech-spending-${isoDate()}.pdf`);
  return missing;
}
