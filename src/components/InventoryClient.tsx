"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  collection,
  doc,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  writeBatch,
} from "firebase/firestore";
import * as XLSX from "xlsx";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import {
  ExportButton,
  OutlineButton,
  PrimaryButton,
  SectionHeading,
  SectionLabel,
  SectionLead,
} from "@/styles/SharedStyles";
import {
  ArchivedLabel,
  DeptTab,
  DeptTabs,
  HistoryEmpty,
  HistoryHeading,
  HistoryItemName,
  HistoryList,
  HistoryMeta,
  HistoryNote,
  HistoryQty,
  HistoryRow,
  HistoryRowTop,
  ImportColRow,
  ImportGuideColumns,
  ImportGuideHeader,
  ImportGuideIcon,
  ImportGuideSub,
  ImportProblems,
  ImportTable,
  ImportTableWrap,
  LoadingBox,
  LockedCard,
  LockedHint,
  ModalActions,
  ModalBackdrop,
  ModalBox,
  ModalRow,
  MoveCurrent,
  PortalActions,
  PortalCard,
  PortalCardHeader,
  PortalDept,
  PortalEditor,
  PortalFilters,
  PortalGrid,
  PortalItemName,
  PortalLoc,
  PortalNotes,
  PortalQty,
  PortalSection,
  PortalTable,
  PortalTableWrap,
  PortalToolbar,
  SearchInput,
  StatusBadge,
  TableMuted,
  TableNum,
  TableRowActions,
  TableSub,
  ToolbarActions,
  ViewToggle,
} from "@/styles/PortalStyles";

interface InventoryItem {
  id: string;
  name: string;
  department: string;
  category?: string;
  quantity?: number;
  minQty?: number;
  location?: string;
  notes?: string;
  archived?: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  createdBy?: string;
  createdByUid?: string;
  createdByName?: string;
  createdByEmail?: string;
  updatedBy?: string;
  updatedByUid?: string;
  updatedByName?: string;
  updatedByEmail?: string;
}

interface ItemLog {
  id: string;
  reason: string;
  qtyChange: number;
  note?: string;
  user?: string;
  userUid?: string;
  userName?: string;
  userEmail?: string;
  timestamp?: Timestamp;
}

interface ItemFields {
  name: string;
  department: string;
  category: string;
  quantity: number;
  minQty: number;
  location: string;
  notes: string;
}

const DEPARTMENTS = ["programming", "electronics", "mechanism"] as const;
const FILTER_TABS = ["all", ...DEPARTMENTS] as const;
const DEFAULT_MIN_QTY = 2;
const IMPORT_CHUNK = 8;

const REASON_LABELS: Record<string, string> = {
  checkout: "taken",
  return: "returned",
  edit: "edited",
  purchased: "added / purchased",
};

function capitalize(str: string) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function minQtyOf(item: InventoryItem) {
  return typeof item.minQty === "number" && Number.isFinite(item.minQty)
    ? item.minQty
    : DEFAULT_MIN_QTY;
}

function locationLabel(item: InventoryItem) {
  return (item.location || "").trim();
}

function stockStatus(item: InventoryItem) {
  const qty = item.quantity || 0;
  if (qty === 0) return { cls: "status-out", text: "Out" };
  if (qty <= minQtyOf(item)) return { cls: "status-low", text: "Low" };
  return { cls: "status-ok", text: "In stock" };
}

function getItemCreatorName(item: InventoryItem) {
  return (
    item.createdByName ||
    item.createdByEmail ||
    item.createdBy ||
    "unknown"
  );
}

function getItemEditorName(item: InventoryItem) {
  return (
    item.updatedByName ||
    item.updatedByEmail ||
    item.updatedBy ||
    item.createdByName ||
    item.createdByEmail ||
    item.createdBy ||
    "unknown"
  );
}

function formatTimestamp(timestamp?: Timestamp) {
  if (!timestamp?.toDate) return "";
  return timestamp.toDate().toLocaleString([], {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function arrayToCSV(rows: Record<string, unknown>[]) {
  if (!rows || rows.length === 0) return "";
  const headers = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  const escape = (val: unknown) => {
    if (val === null || val === undefined) return "";
    const str = String(val);
    return str.includes(",") || str.includes('"') || str.includes("\n")
      ? `"${str.replace(/"/g, '""')}"`
      : str;
  };
  return [
    headers.join(","),
    ...rows.map((row) => headers.map((h) => escape(row[h])).join(",")),
  ].join("\n");
}

function downloadCSV(csvContent: string, filename: string) {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function normaliseRow(rawRow: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(rawRow)) {
    out[key.trim().toLowerCase()] = rawRow[key];
  }
  return out;
}

export function InventoryClient() {
  const { user, role, department, authLoading, signIn } = useAuth();

  const [allItems, setAllItems] = useState<InventoryItem[]>([]);
  const [itemsLoading, setItemsLoading] = useState(true);
  const [itemsError, setItemsError] = useState<string | null>(null);

  const [currentFilter, setCurrentFilter] = useState<string>("all");
  const [currentLocation, setCurrentLocation] = useState<string>("all");
  const [currentCategory, setCurrentCategory] = useState<string>("all");
  const [searchText, setSearchText] = useState<string>("");
  const [sortKey, setSortKey] = useState<string>("name");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [showArchived, setShowArchived] = useState<boolean>(false);
  const [exporting, setExporting] = useState(false);

  // Add / Edit item modal state
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editingBaseQty, setEditingBaseQty] = useState<number>(0);
  const [itemName, setItemName] = useState("");
  const [itemDept, setItemDept] = useState("programming");
  const [itemCategory, setItemCategory] = useState("");
  const [itemQty, setItemQty] = useState<number>(0);
  const [itemMinQty, setItemMinQty] = useState<number>(DEFAULT_MIN_QTY);
  const [itemLocation, setItemLocation] = useState("");
  const [itemNotes, setItemNotes] = useState("");

  // Take / Return modal state
  const [movingItemId, setMovingItemId] = useState<string | null>(null);
  const [moveAction, setMoveAction] = useState<"take" | "return">("take");
  const [moveQty, setMoveQty] = useState<number>(1);
  const [moveNote, setMoveNote] = useState("");
  const [moveSaving, setMoveSaving] = useState(false);

  // History modal state
  const [historyItemId, setHistoryItemId] = useState<string | null>(null);
  const [historyLogs, setHistoryLogs] = useState<ItemLog[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [logReason, setLogReason] = useState("used");
  const [logQtyChange, setLogQtyChange] = useState<number>(-1);
  const [logNote, setLogNote] = useState("");

  // Import modals state
  const [importGuideOpen, setImportGuideOpen] = useState(false);
  const [importPreviewOpen, setImportPreviewOpen] = useState(false);
  const [importRows, setImportRows] = useState<Record<string, unknown>[]>([]);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Restore saved view mode
  useEffect(() => {
    try {
      if (localStorage.getItem("inv-view") === "table") {
        setViewMode("table");
      }
    } catch {
      // storage unavailable
    }
  }, []);

  const handleSetViewMode = (mode: "cards" | "table") => {
    setViewMode(mode);
    try {
      localStorage.setItem("inv-view", mode);
    } catch {
      // ignore
    }
  };

  // Live items listener (only when signed in per firestore.rules)
  useEffect(() => {
    if (!user) {
      setAllItems([]);
      setItemsLoading(false);
      setItemsError(null);
      return;
    }

    setItemsLoading(true);
    setItemsError(null);
    const unsubscribe = onSnapshot(
      collection(db, "items"),
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<InventoryItem, "id">),
        }));
        setAllItems(items);
        setItemsLoading(false);
      },
      (err) => {
        console.error("Inventory listener failed:", err);
        setItemsError(err.message);
        setItemsLoading(false);
      }
    );
    return () => unsubscribe();
  }, [user]);

  // Live history logs listener
  useEffect(() => {
    if (!historyItemId) {
      setHistoryLogs([]);
      setHistoryError(null);
      return;
    }
    setHistoryLoading(true);
    setHistoryError(null);
    const logsRef = collection(db, "items", historyItemId, "logs");
    const q = query(logsRef, orderBy("timestamp", "desc"));
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const logs = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ItemLog, "id">),
        }));
        setHistoryLogs(logs);
        setHistoryLoading(false);
      },
      (err) => {
        setHistoryError(err.message);
        setHistoryLoading(false);
      }
    );
    return () => unsubscribe();
  }, [historyItemId]);

  const isEditorRole = role === "admin" || role === "lead";

  const userCanEditItem = (item: InventoryItem) => {
    if (!user) return false;
    if (role === "admin") return true;
    if (role === "lead" && department === item.department) return true;
    return false;
  };

  const getCurrentUserIdentity = () => {
    if (!user) {
      return { uid: "", name: "Unknown user", email: "" };
    }
    const email = user.email || "";
    return {
      uid: user.uid,
      name: user.displayName || email || "Unknown user",
      email,
    };
  };

  const newItemData = (
    fields: ItemFields,
    userIdentity: ReturnType<typeof getCurrentUserIdentity>
  ) => ({
    ...fields,
    archived: false,
    createdAt: serverTimestamp(),
    createdBy: userIdentity.email,
    createdByUid: userIdentity.uid,
    createdByName: userIdentity.name,
    createdByEmail: userIdentity.email,
    updatedAt: serverTimestamp(),
    updatedBy: userIdentity.email,
    updatedByUid: userIdentity.uid,
    updatedByName: userIdentity.name,
    updatedByEmail: userIdentity.email,
  });

  const editorStamp = (
    userIdentity: ReturnType<typeof getCurrentUserIdentity>
  ) => ({
    updatedAt: serverTimestamp(),
    updatedBy: userIdentity.email,
    updatedByUid: userIdentity.uid,
    updatedByName: userIdentity.name,
    updatedByEmail: userIdentity.email,
  });

  const logData = (
    userIdentity: ReturnType<typeof getCurrentUserIdentity>,
    { reason, qtyChange, note }: { reason: string; qtyChange: number; note: string }
  ) => ({
    reason,
    qtyChange,
    note: note || "",
    user: userIdentity.email,
    userUid: userIdentity.uid,
    userName: userIdentity.name,
    userEmail: userIdentity.email,
    timestamp: serverTimestamp(),
  });

  const applyStockChange = async (
    itemId: string,
    qtyChange: number,
    reason: string,
    note: string
  ) => {
    const userIdentity = getCurrentUserIdentity();
    const batch = writeBatch(db);
    batch.update(doc(db, "items", itemId), {
      quantity: increment(qtyChange),
      ...editorStamp(userIdentity),
    });
    batch.set(
      doc(collection(db, "items", itemId, "logs")),
      logData(userIdentity, { reason, qtyChange, note })
    );
    await batch.commit();
  };

  const knownLocations = useMemo(() => {
    const seen = new Map<string, string>();
    for (const i of allItems) {
      const loc = locationLabel(i);
      if (loc && !seen.has(loc.toLowerCase())) {
        seen.set(loc.toLowerCase(), loc);
      }
    }
    return [...seen.values()].sort((a, b) => a.localeCompare(b));
  }, [allItems]);

  const knownCategories = useMemo(() => {
    return [
      ...new Set(
        allItems.map((i) => (i.category || "").trim()).filter(Boolean)
      ),
    ].sort((a, b) => a.localeCompare(b));
  }, [allItems]);

  const visibleItems = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const items = allItems.filter((i) => {
      if (showArchived ? !i.archived : i.archived) return false;
      if (currentFilter !== "all" && i.department !== currentFilter) return false;
      const where = locationLabel(i).toLowerCase();
      if (currentLocation === "none") {
        if (where) return false;
      } else if (
        currentLocation !== "all" &&
        where !== currentLocation.toLowerCase()
      ) {
        return false;
      }
      if (currentCategory !== "all" && (i.category || "") !== currentCategory) {
        return false;
      }
      if (q) {
        const haystack = [
          i.name,
          i.category,
          i.department,
          i.notes,
          locationLabel(i),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const byName = (a: InventoryItem, b: InventoryItem) =>
      (a.name || "").localeCompare(b.name || "");
    const stamp = (i: InventoryItem) =>
      i.updatedAt?.toMillis ? i.updatedAt.toMillis() : 0;

    return [...items].sort((a, b) => {
      switch (sortKey) {
        case "qty-asc":
          return (a.quantity || 0) - (b.quantity || 0) || byName(a, b);
        case "qty-desc":
          return (b.quantity || 0) - (a.quantity || 0) || byName(a, b);
        case "recent":
          return stamp(b) - stamp(a);
        case "location":
          return (
            locationLabel(a).localeCompare(locationLabel(b)) || byName(a, b)
          );
        default:
          return byName(a, b);
      }
    });
  }, [
    allItems,
    showArchived,
    currentFilter,
    currentLocation,
    currentCategory,
    searchText,
    sortKey,
  ]);

  const openItemModal = (itemId: string | null) => {
    setEditingItemId(itemId);
    if (itemId) {
      const item = allItems.find((i) => i.id === itemId);
      if (item) {
        setItemName(item.name);
        setItemDept(item.department);
        setItemCategory(item.category || "");
        setItemQty(item.quantity || 0);
        setEditingBaseQty(item.quantity || 0);
        setItemMinQty(minQtyOf(item));
        setItemLocation(locationLabel(item));
        setItemNotes(item.notes || "");
      }
    } else {
      setItemName("");
      setItemDept(role === "lead" && department ? department : "programming");
      setItemCategory("");
      setItemQty(0);
      setEditingBaseQty(0);
      setItemMinQty(DEFAULT_MIN_QTY);
      setItemLocation("");
      setItemNotes("");
    }
    setItemModalOpen(true);
  };

  const handleSaveItem = async () => {
    const name = itemName.trim();
    const quantity = Number.isFinite(itemQty) ? itemQty : 0;
    const minQty = Math.max(0, Number.isFinite(itemMinQty) ? itemMinQty : 0);
    const category = itemCategory.trim();
    const location = itemLocation.trim();
    const notes = itemNotes.trim();

    if (!name) {
      alert("Item name is required");
      return;
    }
    if (quantity < 0) {
      alert("Quantity cannot be negative");
      return;
    }

    const fields: ItemFields = {
      name,
      department: itemDept,
      category,
      quantity,
      minQty,
      location,
      notes,
    };

    try {
      const userIdentity = getCurrentUserIdentity();
      if (editingItemId) {
        const { quantity: _ignored, ...rest } = fields;
        void _ignored;
        const delta = quantity - editingBaseQty;
        const batch = writeBatch(db);
        batch.update(doc(db, "items", editingItemId), {
          ...rest,
          ...(delta !== 0 ? { quantity: increment(delta) } : {}),
          ...editorStamp(userIdentity),
        });
        if (delta !== 0) {
          batch.set(
            doc(collection(db, "items", editingItemId, "logs")),
            logData(userIdentity, {
              reason: "edit",
              qtyChange: delta,
              note: "Quantity updated via edit",
            })
          );
        }
        await batch.commit();
      } else {
        const itemRef = doc(collection(db, "items"));
        const batch = writeBatch(db);
        batch.set(itemRef, newItemData(fields, userIdentity));
        batch.set(
          doc(collection(db, "items", itemRef.id, "logs")),
          logData(userIdentity, {
            reason: "purchased",
            qtyChange: quantity,
            note: "Item added to inventory",
          })
        );
        await batch.commit();
      }
      setItemModalOpen(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      alert("Save failed: " + message);
    }
  };

  const setArchived = async (id: string, archived: boolean) => {
    const userIdentity = getCurrentUserIdentity();
    const batch = writeBatch(db);
    batch.update(doc(db, "items", id), {
      archived,
      ...editorStamp(userIdentity),
    });
    batch.set(
      doc(collection(db, "items", id, "logs")),
      logData(userIdentity, {
        reason: archived ? "archived" : "restored",
        qtyChange: 0,
        note: "",
      })
    );
    await batch.commit();
  };

  const handleArchiveItem = async (id: string) => {
    if (
      !confirm(
        "Archive this item? It will be hidden from the inventory, and can be restored later."
      )
    ) {
      return;
    }
    try {
      await setArchived(id, true);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      alert("Archive failed: " + message);
    }
  };

  const handleRestoreItem = async (id: string) => {
    try {
      await setArchived(id, false);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      alert("Restore failed: " + message);
    }
  };

  const openMoveModal = (id: string) => {
    setMovingItemId(id);
    setMoveAction("take");
    setMoveQty(1);
    setMoveNote("");
  };

  const handleMoveSave = async () => {
    if (!movingItemId) return;
    const item = allItems.find((i) => i.id === movingItemId);
    if (!item) return;

    if (!Number.isInteger(moveQty) || moveQty < 1) {
      alert("Enter a quantity of 1 or more.");
      return;
    }
    const taking = moveAction === "take";
    if (taking && moveQty > (item.quantity || 0)) {
      alert(`Only ${item.quantity || 0} in stock.`);
      return;
    }
    if (taking && !moveNote.trim()) {
      alert("Add a short note on what it is for, so others know where it went.");
      return;
    }

    const change = taking ? -moveQty : moveQty;
    setMoveSaving(true);
    try {
      await applyStockChange(
        movingItemId,
        change,
        taking ? "checkout" : "return",
        moveNote.trim()
      );
      setMovingItemId(null);
    } catch (err) {
      const code = (err as { code?: string })?.code;
      const message = err instanceof Error ? err.message : "Unknown error";
      alert(
        code === "permission-denied"
          ? "Could not save. Someone may have just taken the same stock. Close this, check the quantity, and try again."
          : "Could not save: " + message
      );
    } finally {
      setMoveSaving(false);
    }
  };

  const handleLogSave = async () => {
    if (!historyItemId) return;
    const item = allItems.find((i) => i.id === historyItemId);
    if (!item) return;

    if (!logQtyChange) {
      alert("Enter a quantity change other than 0.");
      return;
    }
    if ((item.quantity || 0) + logQtyChange < 0) {
      alert(
        `Only ${item.quantity || 0} in stock; that would go below zero.`
      );
      return;
    }

    try {
      await applyStockChange(
        historyItemId,
        logQtyChange,
        logReason,
        logNote.trim()
      );
      setLogQtyChange(-1);
      setLogNote("");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      alert("Failed to log change: " + message);
    }
  };

  const handleExportCSV = () => {
    if (!user) return;
    setExporting(true);
    try {
      if (allItems.length === 0) {
        alert("No inventory items to export.");
        return;
      }
      const rows = allItems
        .filter((i) => !i.archived)
        .map((i) => ({
          name: i.name,
          department: i.department,
          category: i.category || "",
          quantity: i.quantity || 0,
          minQty: minQtyOf(i),
          location: locationLabel(i),
          notes: i.notes || "",
        }));
      const csv = arrayToCSV(rows);
      const date = new Date().toISOString().split("T")[0];
      downloadCSV(csv, `deeptech-inventory-${date}.csv`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      alert("Export failed: " + message);
    } finally {
      setExporting(false);
    }
  };

  const parseImportRows = useMemo(() => {
    const seen = new Set(
      allItems
        .filter((i) => !i.archived)
        .map((i) => `${i.department}|${(i.name || "").trim().toLowerCase()}`)
    );

    return importRows.map((raw) => {
      const row = normaliseRow(raw);
      const name = String(row.name || "").trim();
      const dept = String(row.department || "")
        .trim()
        .toLowerCase();
      const quantity = Number(row.quantity);
      const minQtyRaw =
        row.minqty === "" || row.minqty === undefined
          ? DEFAULT_MIN_QTY
          : Number(row.minqty);

      if (!name) return { error: "missing name" };
      if (!DEPARTMENTS.includes(dept as (typeof DEPARTMENTS)[number])) {
        return { error: `"${name}": unknown department "${row.department}"` };
      }
      if (role === "lead" && dept !== department) {
        return { error: `"${name}": you can only import into ${department}` };
      }
      if (!Number.isInteger(quantity) || quantity < 0) {
        return { error: `"${name}": quantity must be a whole number` };
      }
      if (!Number.isInteger(minQtyRaw) || minQtyRaw < 0) {
        return { error: `"${name}": minQty must be a whole number` };
      }

      const key = `${dept}|${name.toLowerCase()}`;
      if (seen.has(key)) {
        return { error: `"${name}": already in the inventory` };
      }
      seen.add(key);

      return {
        fields: {
          name,
          department: dept,
          category: String(row.category || "").trim(),
          quantity,
          minQty: minQtyRaw,
          location: String(row.location || "").trim(),
          notes: String(row.notes || "").trim(),
        } as ItemFields,
      };
    });
  }, [importRows, allItems, role, department]);

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = evt.target?.result;
      if (!data) return;
      const workbook = XLSX.read(new Uint8Array(data as ArrayBuffer), {
        type: "array",
      });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
        defval: "",
      });
      if (fileInputRef.current) fileInputRef.current.value = "";
      if (!rows.length) {
        alert("No data found in the file.");
        return;
      }
      setImportRows(rows);
      setImportPreviewOpen(true);
    };
    reader.readAsArrayBuffer(file);
  };

  const handleConfirmImport = async () => {
    if (!importRows.length || !user) return;
    setImporting(true);
    const valid = parseImportRows
      .filter((p): p is { fields: ItemFields } => Boolean("fields" in p && p.fields))
      .map((p) => p.fields);
    const skipped = parseImportRows.length - valid.length;
    const userIdentity = getCurrentUserIdentity();
    let imported = 0;
    let failed = 0;

    for (let i = 0; i < valid.length; i += IMPORT_CHUNK) {
      const chunk = valid.slice(i, i + IMPORT_CHUNK);
      const batch = writeBatch(db);
      for (const fields of chunk) {
        const itemRef = doc(collection(db, "items"));
        batch.set(itemRef, newItemData(fields, userIdentity));
        batch.set(
          doc(collection(db, "items", itemRef.id, "logs")),
          logData(userIdentity, {
            reason: "purchased",
            qtyChange: fields.quantity,
            note: "Imported from spreadsheet",
          })
        );
      }
      try {
        await batch.commit();
        imported += chunk.length;
      } catch (err) {
        console.error("Import chunk failed:", err);
        failed += chunk.length;
      }
    }

    setImporting(false);
    setImportPreviewOpen(false);
    setImportRows([]);
    alert(
      `Imported ${imported} item(s).` +
        (skipped ? `\nSkipped ${skipped} invalid row(s).` : "") +
        (failed
          ? `\n${failed} item(s) failed to save (see the browser console).`
          : "")
    );
  };

  const renderActionButtons = (item: InventoryItem) => {
    if (item.archived) {
      return userCanEditItem(item) ? (
        <button onClick={() => handleRestoreItem(item.id)}>Restore</button>
      ) : null;
    }
    const canEdit = userCanEditItem(item);
    return (
      <>
        <button
          onClick={() => openMoveModal(item.id)}
          className="btn-take"
        >
          Take / Return
        </button>
        <button onClick={() => setHistoryItemId(item.id)}>History</button>
        {canEdit && (
          <button onClick={() => openItemModal(item.id)}>Edit</button>
        )}
        {canEdit && (
          <button
            onClick={() => handleArchiveItem(item.id)}
            className="btn-danger"
          >
            Archive
          </button>
        )}
      </>
    );
  };

  const movingItem = movingItemId
    ? allItems.find((i) => i.id === movingItemId) || null
    : null;
  const historyItem = historyItemId
    ? allItems.find((i) => i.id === historyItemId) || null
    : null;

  const importHeaders = importRows.length > 0 ? Object.keys(importRows[0]) : [];
  const previewRows = importRows.slice(0, 50);
  const importProblems = parseImportRows
    .filter((p): p is { error: string } => Boolean("error" in p && p.error))
    .map((p) => p.error);
  const validImportCount = parseImportRows.length - importProblems.length;

  const hasActiveFilters =
    Boolean(searchText) ||
    currentFilter !== "all" ||
    currentLocation !== "all" ||
    currentCategory !== "all";

  return (
    <PortalSection id="inventory">
      <div className="container">
        <SectionLabel>Member Resources</SectionLabel>
        <SectionHeading>Club inventory.</SectionHeading>
        <SectionLead>
          Everything we own, tracked by department and by where it lives in the
          lab. Take what you need, return it when you&apos;re done, and log it
          so the next person knows where it went.
        </SectionLead>

        {authLoading ? (
          <PortalGrid>
            <LoadingBox>Checking session...</LoadingBox>
          </PortalGrid>
        ) : !user ? (
          <PortalGrid>
            <LockedCard>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <h3>Members only</h3>
              <p>Sign in to view the club inventory.</p>
              <PrimaryButton onClick={signIn}>Sign in with Google</PrimaryButton>
              <LockedHint>
                UTM emails only (@utm.my or @graduate.utm.my)
              </LockedHint>
            </LockedCard>
          </PortalGrid>
        ) : (
          <>
            <PortalToolbar>
              <DeptTabs>
                {FILTER_TABS.map((dept) => (
                  <DeptTab
                    key={dept}
                    $active={currentFilter === dept}
                    onClick={() => setCurrentFilter(dept)}
                  >
                    {capitalize(dept)}
                  </DeptTab>
                ))}
              </DeptTabs>
              <ToolbarActions>
                <ExportButton onClick={handleExportCSV} disabled={exporting}>
                  {exporting ? "⏳ Exporting..." : "Export CSV"}
                </ExportButton>
                {isEditorRole && (
                  <>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      style={{ display: "none" }}
                      onChange={handleFileSelected}
                    />
                    <ExportButton onClick={() => setImportGuideOpen(true)}>
                      Import Excel
                    </ExportButton>
                  </>
                )}
                <PrimaryButton onClick={() => openItemModal(null)}>
                  + Add item
                </PrimaryButton>
              </ToolbarActions>
            </PortalToolbar>

            <PortalFilters>
              <SearchInput
                type="search"
                placeholder="Search items or places"
                aria-label="Search inventory"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
              <select
                aria-label="Filter by location"
                value={currentLocation}
                onChange={(e) => setCurrentLocation(e.target.value)}
              >
                <option value="all">All locations</option>
                {knownLocations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
                <option value="none">No location set</option>
              </select>
              <select
                aria-label="Filter by category"
                value={currentCategory}
                onChange={(e) => setCurrentCategory(e.target.value)}
              >
                <option value="all">All categories</option>
                {knownCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <select
                aria-label="Sort items"
                value={sortKey}
                onChange={(e) => setSortKey(e.target.value)}
              >
                <option value="name">Sort: Name</option>
                <option value="qty-asc">Sort: Lowest stock</option>
                <option value="qty-desc">Sort: Highest stock</option>
                <option value="recent">Sort: Recently edited</option>
                <option value="location">Sort: Location</option>
              </select>
              {isEditorRole && (
                <ArchivedLabel>
                  <input
                    type="checkbox"
                    checked={showArchived}
                    onChange={(e) => setShowArchived(e.target.checked)}
                  />{" "}
                  Show archived
                </ArchivedLabel>
              )}
              <ViewToggle role="group" aria-label="View">
                <button
                  type="button"
                  className={viewMode === "cards" ? "active" : ""}
                  onClick={() => handleSetViewMode("cards")}
                >
                  Cards
                </button>
                <button
                  type="button"
                  className={viewMode === "table" ? "active" : ""}
                  onClick={() => handleSetViewMode("table")}
                >
                  Table
                </button>
              </ViewToggle>
            </PortalFilters>

            {itemsLoading ? (
              <PortalGrid>
                <LoadingBox>Loading inventory...</LoadingBox>
              </PortalGrid>
            ) : itemsError ? (
              <PortalGrid>
                <LoadingBox>
                  Could not load the inventory: {itemsError}
                </LoadingBox>
              </PortalGrid>
            ) : visibleItems.length === 0 ? (
              <PortalGrid>
                <LoadingBox>
                  {showArchived
                    ? "No archived items."
                    : hasActiveFilters
                      ? "No items match your filters."
                      : "No items yet."}
                </LoadingBox>
              </PortalGrid>
            ) : viewMode === "table" ? (
              <PortalTableWrap>
                <PortalTable>
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Department</th>
                      <th>Location</th>
                      <th>Qty</th>
                      <th>Status</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {visibleItems.map((item) => {
                      const st = stockStatus(item);
                      const variant =
                        st.cls === "status-ok"
                          ? "ok"
                          : st.cls === "status-low"
                            ? "low"
                            : "out";
                      const loc = locationLabel(item);
                      return (
                        <tr key={item.id}>
                          <td>
                            <PortalItemName>{item.name}</PortalItemName>
                            <TableSub>
                              {item.category || "—"} · added by{" "}
                              {getItemCreatorName(item)}
                            </TableSub>
                          </td>
                          <td>{capitalize(item.department)}</td>
                          <td>
                            {loc ? loc : <TableMuted>Not set</TableMuted>}
                          </td>
                          <TableNum>{item.quantity || 0}</TableNum>
                          <td>
                            <StatusBadge $variant={variant}>
                              {st.text}
                            </StatusBadge>
                          </td>
                          <td>
                            <TableRowActions>
                              {renderActionButtons(item)}
                            </TableRowActions>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </PortalTable>
              </PortalTableWrap>
            ) : (
              <PortalGrid>
                {visibleItems.map((item) => {
                  const qty = item.quantity || 0;
                  const st = stockStatus(item);
                  const variant =
                    st.cls === "status-ok"
                      ? "ok"
                      : st.cls === "status-low"
                        ? "low"
                        : "out";
                  const editorName = getItemEditorName(item);
                  const editorDate = formatTimestamp(
                    item.updatedAt || item.createdAt
                  );
                  const createdDate = formatTimestamp(item.createdAt);
                  const loc = locationLabel(item);

                  return (
                    <PortalCard key={item.id} $archived={item.archived}>
                      <PortalCardHeader>
                        <PortalItemName>{item.name}</PortalItemName>
                        <StatusBadge $variant={variant}>{st.text}</StatusBadge>
                      </PortalCardHeader>
                      <PortalDept>
                        {capitalize(item.department)} · {item.category || "—"}
                      </PortalDept>
                      <PortalLoc $unset={!loc}>
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          width="12"
                          height="12"
                        >
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>{" "}
                        {loc || "Location not set"}
                      </PortalLoc>
                      {item.notes && <PortalNotes>{item.notes}</PortalNotes>}
                      <PortalQty>
                        Qty: <span>{qty}</span>
                      </PortalQty>
                      <PortalEditor>
                        Added by <span>{getItemCreatorName(item)}</span>
                        {createdDate ? ` · ${createdDate}` : ""}
                        <br />
                        Last edited by <span>{editorName}</span>
                        {editorDate ? ` · ${editorDate}` : ""}
                      </PortalEditor>
                      <PortalActions>{renderActionButtons(item)}</PortalActions>
                    </PortalCard>
                  );
                })}
              </PortalGrid>
            )}
          </>
        )}
      </div>

      {/* Add / Edit Item Modal */}
      {itemModalOpen && (
        <ModalBackdrop>
          <ModalBox>
            <h3>{editingItemId ? "Edit item" : "Add item"}</h3>
            <label>Item name</label>
            <input
              type="text"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="e.g. BlueESC thruster"
            />
            <label>Department</label>
            <select
              value={itemDept}
              onChange={(e) => setItemDept(e.target.value)}
              disabled={Boolean(editingItemId) && role === "lead"}
            >
              <option value="programming">Programming</option>
              <option value="electronics">Electronics</option>
              <option value="mechanism">Mechanism</option>
            </select>
            <label>Category</label>
            <input
              type="text"
              value={itemCategory}
              onChange={(e) => setItemCategory(e.target.value)}
              placeholder="e.g. Propulsion"
            />
            <ModalRow>
              <div>
                <label>Quantity</label>
                <input
                  type="number"
                  min={0}
                  value={itemQty}
                  onChange={(e) =>
                    setItemQty(parseInt(e.target.value, 10) || 0)
                  }
                />
              </div>
              <div>
                <label>Low-stock alert at</label>
                <input
                  type="number"
                  min={0}
                  value={itemMinQty}
                  onChange={(e) =>
                    setItemMinQty(parseInt(e.target.value, 10) || 0)
                  }
                />
              </div>
            </ModalRow>
            <label>Where is it stored?</label>
            <input
              type="text"
              list="location-options"
              value={itemLocation}
              onChange={(e) => setItemLocation(e.target.value)}
              placeholder="e.g. Drawer 2, left wall"
              autoComplete="off"
            />
            <datalist id="location-options">
              {knownLocations.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
            <label>Notes (optional)</label>
            <textarea
              rows={2}
              value={itemNotes}
              onChange={(e) => setItemNotes(e.target.value)}
              placeholder="e.g. Spare set in the blue box"
            />
            <ModalActions>
              <OutlineButton onClick={() => setItemModalOpen(false)}>
                Cancel
              </OutlineButton>
              <PrimaryButton onClick={handleSaveItem}>Save</PrimaryButton>
            </ModalActions>
          </ModalBox>
        </ModalBackdrop>
      )}

      {/* Take / Return Stock Modal */}
      {movingItemId && movingItem && (
        <ModalBackdrop>
          <ModalBox>
            <h3>Take / return stock</h3>
            <HistoryItemName>{movingItem.name}</HistoryItemName>
            <MoveCurrent>
              In stock: {movingItem.quantity || 0}
              {locationLabel(movingItem)
                ? ` · ${locationLabel(movingItem)}`
                : ""}
            </MoveCurrent>
            <label>What are you doing?</label>
            <select
              value={moveAction}
              onChange={(e) =>
                setMoveAction(e.target.value as "take" | "return")
              }
            >
              <option value="take">Taking from storage</option>
              <option value="return">Returning to storage</option>
            </select>
            <label>Quantity</label>
            <input
              type="number"
              min={1}
              value={moveQty}
              onChange={(e) => setMoveQty(parseInt(e.target.value, 10) || 1)}
            />
            <label>Note (what it is for)</label>
            <input
              type="text"
              value={moveNote}
              onChange={(e) => setMoveNote(e.target.value)}
              placeholder="e.g. Pool test, ROV V2"
            />
            <ModalActions>
              <OutlineButton onClick={() => setMovingItemId(null)}>
                Cancel
              </OutlineButton>
              <PrimaryButton disabled={moveSaving} onClick={handleMoveSave}>
                {moveSaving ? "Saving..." : "Save"}
              </PrimaryButton>
            </ModalActions>
          </ModalBox>
        </ModalBackdrop>
      )}

      {/* History Modal */}
      {historyItemId && historyItem && (
        <ModalBackdrop>
          <ModalBox>
            <h3>Change history</h3>
            <HistoryItemName>{historyItem.name}</HistoryItemName>
            {userCanEditItem(historyItem) && (
              <div>
                <label>What happened?</label>
                <select
                  value={logReason}
                  onChange={(e) => setLogReason(e.target.value)}
                >
                  <option value="used">Used</option>
                  <option value="lost">Lost</option>
                  <option value="broken">Broken</option>
                  <option value="borrowed">Borrowed</option>
                  <option value="returned">Returned</option>
                  <option value="purchased">Purchased</option>
                  <option value="other">Other</option>
                </select>
                <label>Quantity change (negative to subtract)</label>
                <input
                  type="number"
                  value={logQtyChange}
                  onChange={(e) =>
                    setLogQtyChange(parseInt(e.target.value, 10) || 0)
                  }
                />
                <label>Note (optional)</label>
                <input
                  type="text"
                  value={logNote}
                  onChange={(e) => setLogNote(e.target.value)}
                  placeholder="e.g. Lost during pool test"
                />
                <PrimaryButton
                  style={{ marginTop: "10px" }}
                  onClick={handleLogSave}
                >
                  Log change
                </PrimaryButton>
              </div>
            )}
            <HistoryHeading>Past changes</HistoryHeading>
            <HistoryList>
              {historyLoading ? (
                <HistoryEmpty>Loading...</HistoryEmpty>
              ) : historyError ? (
                <HistoryEmpty>
                  Could not load history: {historyError}
                </HistoryEmpty>
              ) : historyLogs.length === 0 ? (
                <HistoryEmpty>No history yet.</HistoryEmpty>
              ) : (
                historyLogs.map((log) => {
                  const date = log.timestamp?.toDate
                    ? log.timestamp.toDate().toLocaleString()
                    : "Just now";
                  const qty = log.qtyChange || 0;
                  const qtySign = qty > 0 ? "+" : "";
                  const actor =
                    log.userName || log.userEmail || log.user || "unknown";
                  return (
                    <HistoryRow key={log.id}>
                      <HistoryRowTop>
                        <span>{REASON_LABELS[log.reason] || log.reason}</span>
                        <HistoryQty $up={qty > 0}>
                          {qty === 0 ? "" : `${qtySign}${qty}`}
                        </HistoryQty>
                      </HistoryRowTop>
                      <HistoryMeta>
                        {actor} · {date}
                      </HistoryMeta>
                      {log.note && (
                        <HistoryNote>&ldquo;{log.note}&rdquo;</HistoryNote>
                      )}
                    </HistoryRow>
                  );
                })
              )}
            </HistoryList>
            <ModalActions>
              <OutlineButton onClick={() => setHistoryItemId(null)}>
                Close
              </OutlineButton>
            </ModalActions>
          </ModalBox>
        </ModalBackdrop>
      )}

      {/* Import Format Guide Modal */}
      {importGuideOpen && (
        <ModalBackdrop>
          <ModalBox $wide>
            <ImportGuideHeader>
              <ImportGuideIcon>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14,2 14,8 20,8" />
                  <line x1="12" y1="18" x2="12" y2="12" />
                  <line x1="9" y1="15" x2="15" y2="15" />
                </svg>
              </ImportGuideIcon>
              <div>
                <h3>Import from Excel / CSV</h3>
                <ImportGuideSub>
                  Make sure your file matches the format below before uploading.
                </ImportGuideSub>
              </div>
            </ImportGuideHeader>
            <ImportGuideColumns>
              <ImportColRow $header>
                <span>Column name</span>
                <span>Type</span>
                <span>Required</span>
                <span>Notes</span>
              </ImportColRow>
              <ImportColRow>
                <span>name</span>
                <span>Text</span>
                <span>Yes</span>
                <span>Item name, e.g. &ldquo;BlueESC Thruster&rdquo;</span>
              </ImportColRow>
              <ImportColRow>
                <span>department</span>
                <span>Text</span>
                <span>Yes</span>
                <span>programming · electronics · mechanism</span>
              </ImportColRow>
              <ImportColRow>
                <span>category</span>
                <span>Text</span>
                <span>Yes</span>
                <span>e.g. &ldquo;Propulsion&rdquo;, &ldquo;Sensors&rdquo;</span>
              </ImportColRow>
              <ImportColRow>
                <span>quantity</span>
                <span>Number</span>
                <span>Yes</span>
                <span>Whole number, e.g. 3</span>
              </ImportColRow>
              <ImportColRow>
                <span>location</span>
                <span>Text</span>
                <span>No</span>
                <span>
                  Wherever it is kept, e.g. &ldquo;Drawer 2, left wall&rdquo;
                </span>
              </ImportColRow>
              <ImportColRow>
                <span>minQty</span>
                <span>Number</span>
                <span>No</span>
                <span>Low-stock alert level (default 2)</span>
              </ImportColRow>
              <ImportColRow>
                <span>notes</span>
                <span>Text</span>
                <span>No</span>
                <span>Anything useful for finding it</span>
              </ImportColRow>
            </ImportGuideColumns>
            <ImportTableWrap>
              <ImportTable>
                <thead>
                  <tr>
                    <th>name</th>
                    <th>department</th>
                    <th>category</th>
                    <th>quantity</th>
                    <th>location</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>BlueESC Thruster</td>
                    <td>mechanism</td>
                    <td>Propulsion</td>
                    <td>4</td>
                    <td>Drawer 2, left wall</td>
                  </tr>
                </tbody>
              </ImportTable>
            </ImportTableWrap>
            <ModalActions>
              <OutlineButton onClick={() => setImportGuideOpen(false)}>
                Cancel
              </OutlineButton>
              <PrimaryButton
                onClick={() => {
                  setImportGuideOpen(false);
                  fileInputRef.current?.click();
                }}
              >
                Choose File
              </PrimaryButton>
            </ModalActions>
          </ModalBox>
        </ModalBackdrop>
      )}

      {/* Import Preview Modal */}
      {importPreviewOpen && (
        <ModalBackdrop>
          <ModalBox $wide>
            <h3>Import Inventory from Excel</h3>
            <p style={{ fontSize: "13.5px", color: "#525E7A", marginBottom: "14px" }}>
              Preview of items to be imported. Required columns:{" "}
              <strong>name</strong>, <strong>department</strong>,{" "}
              <strong>category</strong>, <strong>quantity</strong>. Optional:
              location, minQty, notes.
            </p>
            <ImportTableWrap>
              <ImportTable>
                <thead>
                  <tr>
                    {importHeaders.map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {previewRows.map((row, idx) => (
                    <tr key={idx}>
                      {importHeaders.map((h) => (
                        <td key={h}>{String(row[h] ?? "")}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </ImportTable>
            </ImportTableWrap>
            <p style={{ fontSize: "13px", color: "#525E7A", marginTop: "12px" }}>
              {validImportCount} of {importRows.length} item(s) ready to import
              {importRows.length > 50 ? " (preview shows the first 50)" : ""}.
              {importProblems.length > 0 && (
                <>
                  <br />
                  <ImportProblems>
                    {importProblems.length} row(s) will be skipped:
                    <br />
                    {importProblems.slice(0, 8).map((prob, idx) => (
                      <React.Fragment key={idx}>
                        {prob}
                        <br />
                      </React.Fragment>
                    ))}
                    {importProblems.length > 8 ? "…" : ""}
                  </ImportProblems>
                </>
              )}
            </p>
            <ModalActions>
              <OutlineButton
                onClick={() => {
                  setImportPreviewOpen(false);
                  setImportRows([]);
                }}
              >
                Cancel
              </OutlineButton>
              <PrimaryButton
                disabled={importing}
                onClick={handleConfirmImport}
              >
                {importing ? "Importing…" : "Import All"}
              </PrimaryButton>
            </ModalActions>
          </ModalBox>
        </ModalBackdrop>
      )}
    </PortalSection>
  );
}
