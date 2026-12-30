"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { uploadImageFile } from "@/lib/uploadImage";
import { useAuth, UserRole } from "@/context/AuthContext";
import {
  AnnouncementItem,
  BatchItem,
  BatchPin,
  CommunityImage,
  CommunityItem,
  ContentStatus,
  DEFAULT_ANNOUNCEMENTS,
  DEFAULT_BATCHES,
  DEFAULT_COMMUNITY,
  DEFAULT_PROGRAMS,
  DEFAULT_SPONSORS,
  PaperItem,
  ProgramItem,
  SponsorItem,
} from "@/lib/cms";
import {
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
  LoadingBox,
  LockedCard,
  ModalActions,
  ModalBackdrop,
  ModalBox,
  ModalRow,
  PortalActions,
  PortalCard,
  PortalCardHeader,
  PortalDept,
  PortalGrid,
  PortalItemName,
  PortalNotes,
  PortalSection,
  PortalToolbar,
  StatusBadge,
  ToolbarActions,
} from "@/styles/PortalStyles";

type AdminTab =
  | "announcements"
  | "programs"
  | "papers"
  | "sponsors"
  | "batches"
  | "community"
  | "members";

interface MemberRecord {
  id: string;
  email: string;
  displayName?: string;
  role: UserRole;
  department?: string | null;
  preRegistered?: boolean;
}

export function AdminClient() {
  const { user, role, authLoading, signIn } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>("announcements");
  const [showArchived, setShowArchived] = useState(false);

  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [programs, setPrograms] = useState<ProgramItem[]>([]);
  const [papers, setPapers] = useState<PaperItem[]>([]);
  const [sponsors, setSponsors] = useState<SponsorItem[]>([]);
  const [batches, setBatches] = useState<BatchItem[]>([]);
  const [community, setCommunity] = useState<CommunityItem[]>([]);
  const [members, setMembers] = useState<MemberRecord[]>([]);
  const [cmsError, setCmsError] = useState<string | null>(null);
  const seededOnceRef = useRef(false);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  const handleImageUpload = async (
    files: FileList | null,
    folder: string,
    fieldKey: string,
    onUrl: (url: string) => void
  ) => {
    if (!files || files.length === 0) return;
    setUploadingField(fieldKey);
    try {
      const url = await uploadImageFile(files[0], folder);
      onUrl(url);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      alert("Image upload failed: " + msg);
    } finally {
      setUploadingField(null);
    }
  };

  // Shared / per-tab form fields
  const [title, setTitle] = useState("");
  const [tag, setTag] = useState("");
  const [tagVariant, setTagVariant] = useState<"open" | "closed">("open");
  const [description, setDescription] = useState("");
  const [bulletsText, setBulletsText] = useState("");
  const [metaText, setMetaText] = useState("");
  const [posterUrl, setPosterUrl] = useState("");
  const [ctaLabel, setCtaLabel] = useState("");
  const [ctaUrl, setCtaUrl] = useState("");

  // Programs fields
  const [badge, setBadge] = useState("Upcoming");
  const [eventDate, setEventDate] = useState("TBA");
  const [eventLocation, setEventLocation] = useState("UTM, Skudai");
  const [programIcon, setProgramIcon] = useState<"cad" | "pcb" | "cv">("cad");

  // Papers fields
  const [authors, setAuthors] = useState("");
  const [venue, setVenue] = useState("");
  const [year, setYear] = useState("2026");
  const [pdfUrl, setPdfUrl] = useState("");

  // Sponsors fields
  const [logoUrl, setLogoUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [darkLogoBg, setDarkLogoBg] = useState(false);

  // Batches fields
  const [batchYear, setBatchYear] = useState("2025");
  const [batchPins, setBatchPins] = useState<BatchPin[]>([]);
  const [newPinName, setNewPinName] = useState("");
  const [newPinRole, setNewPinRole] = useState("");
  const [newPinX, setNewPinX] = useState<number>(50);
  const [newPinY, setNewPinY] = useState<number>(50);
  const [editingPinIndex, setEditingPinIndex] = useState<number | null>(null);

  // Community fields
  const [heroAlt, setHeroAlt] = useState("");
  const [communityImages, setCommunityImages] = useState<CommunityImage[]>([]);
  const [newImgUrl, setNewImgUrl] = useState("");
  const [newImgAlt, setNewImgAlt] = useState("");
  const [newImgWide, setNewImgWide] = useState(false);

  // Members fields
  const [memberEmail, setMemberEmail] = useState("");
  const [memberName, setMemberName] = useState("");
  const [memberRole, setMemberRole] = useState<"member" | "lead" | "admin">(
    "member"
  );
  const [memberDept, setMemberDept] = useState<string>("");

  const canManage = role === "admin" || role === "lead";

  const loadAllData = async () => {
    try {
      const [
        annSnap,
        progSnap,
        paperSnap,
        sponSnap,
        batchSnap,
        commSnap,
        userSnap,
      ] = await Promise.all([
        getDocs(collection(db, "announcements")).catch(() => null),
        getDocs(collection(db, "programs")).catch(() => null),
        getDocs(collection(db, "papers")).catch(() => null),
        getDocs(collection(db, "sponsors")).catch(() => null),
        getDocs(collection(db, "batches")).catch(() => null),
        getDocs(collection(db, "community")).catch(() => null),
        getDocs(collection(db, "users")).catch(() => null),
      ]);

      if (!annSnap && !progSnap && !sponSnap) {
        setCmsError(
          "Firestore CMS collections are not accessible yet. Run `firebase deploy --only firestore:rules` to enable saving edits."
        );
      } else {
        setCmsError(null);
      }

      setAnnouncements(
        annSnap && !annSnap.empty
          ? annSnap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<AnnouncementItem, "id">),
            }))
          : DEFAULT_ANNOUNCEMENTS
      );
      setPrograms(
        progSnap && !progSnap.empty
          ? progSnap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<ProgramItem, "id">),
            }))
          : DEFAULT_PROGRAMS
      );
      setPapers(
        paperSnap
          ? paperSnap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<PaperItem, "id">),
            }))
          : []
      );
      setSponsors(
        sponSnap && !sponSnap.empty
          ? sponSnap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<SponsorItem, "id">),
            }))
          : DEFAULT_SPONSORS
      );
      setBatches(
        batchSnap && !batchSnap.empty
          ? batchSnap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<BatchItem, "id">),
            }))
          : DEFAULT_BATCHES
      );
      setCommunity(
        commSnap && !commSnap.empty
          ? commSnap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<CommunityItem, "id">),
            }))
          : DEFAULT_COMMUNITY
      );
      if (userSnap) {
        setMembers(
          userSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<MemberRecord, "id">),
          }))
        );
      }
    } catch (err) {
      console.warn("Admin load error:", err);
    }
  };

  // Auto-seed existing site items into Firestore once if collections are empty
  useEffect(() => {
    if (!user || !canManage || seededOnceRef.current) return;
    seededOnceRef.current = true;

    const seedAndLoad = async () => {
      try {
        const [annSnap, progSnap, sponSnap, batchSnap, commSnap] =
          await Promise.all([
            getDocs(collection(db, "announcements")),
            getDocs(collection(db, "programs")),
            getDocs(collection(db, "sponsors")),
            getDocs(collection(db, "batches")),
            getDocs(collection(db, "community")),
          ]);

        if (annSnap.empty) {
          for (const item of DEFAULT_ANNOUNCEMENTS) {
            const { id: _id, ...rest } = item;
            void _id;
            await addDoc(collection(db, "announcements"), {
              ...rest,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
        if (progSnap.empty) {
          for (const item of DEFAULT_PROGRAMS) {
            const { id: _id, ...rest } = item;
            void _id;
            await addDoc(collection(db, "programs"), {
              ...rest,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
        if (sponSnap.empty) {
          for (const item of DEFAULT_SPONSORS) {
            const { id: _id, ...rest } = item;
            void _id;
            await addDoc(collection(db, "sponsors"), {
              ...rest,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
        if (batchSnap.empty) {
          for (const item of DEFAULT_BATCHES) {
            const { id: _id, ...rest } = item;
            void _id;
            await addDoc(collection(db, "batches"), {
              ...rest,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
        if (commSnap.empty) {
          for (const item of DEFAULT_COMMUNITY) {
            const { id: _id, ...rest } = item;
            void _id;
            await addDoc(collection(db, "community"), {
              ...rest,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
      } catch (err) {
        console.warn("Auto-seed skipped:", err);
      }
      await loadAllData();
    };

    seedAndLoad();
  }, [user, canManage]);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setTag("");
    setTagVariant("open");
    setDescription("");
    setBulletsText("");
    setMetaText("");
    setPosterUrl("");
    setCtaLabel("");
    setCtaUrl("");
    setBadge("Upcoming");
    setEventDate("TBA");
    setEventLocation("UTM, Skudai");
    setProgramIcon("cad");
    setAuthors("");
    setVenue("");
    setYear("2026");
    setPdfUrl("");
    setLogoUrl("");
    setImageUrl("");
    setWebsiteUrl("");
    setDarkLogoBg(false);
    setBatchYear("2025");
    setBatchPins([]);
    setNewPinName("");
    setNewPinRole("");
    setNewPinX(50);
    setNewPinY(50);
    setEditingPinIndex(null);
    setHeroAlt("");
    setCommunityImages([]);
    setNewImgUrl("");
    setNewImgAlt("");
    setNewImgWide(false);
    setMemberEmail("");
    setMemberName("");
    setMemberRole("member");
    setMemberDept("");
  };

  const openCreateModal = () => {
    resetForm();
    setModalOpen(true);
  };

  const openEditModal = (
    item:
      | AnnouncementItem
      | ProgramItem
      | PaperItem
      | SponsorItem
      | BatchItem
      | CommunityItem
      | MemberRecord
  ) => {
    resetForm();
    setEditingId(item.id);
    if (activeTab === "announcements") {
      const a = item as AnnouncementItem;
      setTitle(a.title);
      setTag(a.tag);
      setTagVariant(a.tagVariant || "open");
      setDescription(a.description);
      setBulletsText((a.bullets || []).join("\n"));
      setMetaText((a.meta || []).join(", "));
      setPosterUrl(a.posterUrl || "");
      setCtaLabel(a.ctaLabel || "");
      setCtaUrl(a.ctaUrl || "");
    } else if (activeTab === "programs") {
      const p = item as ProgramItem;
      setTitle(p.title);
      setBadge(p.badge);
      setDescription(p.description);
      setEventDate(p.date);
      setEventLocation(p.location);
      setCtaLabel(p.ctaLabel || "");
      setCtaUrl(p.ctaUrl || "");
      setProgramIcon(p.icon || "cad");
      setPosterUrl(p.posterUrl || "");
    } else if (activeTab === "papers") {
      const r = item as PaperItem;
      setTitle(r.title);
      setAuthors(r.authors);
      setVenue(r.venue);
      setYear(r.year);
      setDescription(r.abstract);
      setPdfUrl(r.pdfUrl || "");
    } else if (activeTab === "sponsors") {
      const s = item as SponsorItem;
      setTitle(s.name);
      setLogoUrl(s.logoUrl);
      setImageUrl(s.imageUrl);
      setDescription(s.description);
      setWebsiteUrl(s.websiteUrl || "");
      setDarkLogoBg(Boolean(s.darkLogoBg));
    } else if (activeTab === "batches") {
      const b = item as BatchItem;
      setTitle(b.title);
      setBatchYear(b.year);
      setImageUrl(b.imageUrl);
      setBatchPins(b.pins || []);
      setEditingPinIndex(null);
    } else if (activeTab === "community") {
      const c = item as CommunityItem;
      setTitle(c.title);
      setDescription(c.description);
      setImageUrl(c.heroImage);
      setHeroAlt(c.heroAlt || "");
      setCommunityImages(c.images || []);
    } else if (activeTab === "members") {
      const m = item as MemberRecord;
      setMemberEmail(m.email || "");
      setMemberName(m.displayName || "");
      setMemberRole((m.role as "member" | "lead" | "admin") || "member");
      setMemberDept(m.department || "");
    }
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (activeTab === "members") {
      const cleanEmail = memberEmail.trim().toLowerCase();
      if (!cleanEmail || !cleanEmail.includes("@")) {
        alert("Valid UTM email is required.");
        return;
      }
      setSaving(true);
      try {
        const targetId = editingId || cleanEmail;
        await setDoc(
          doc(db, "users", targetId),
          {
            email: cleanEmail,
            displayName: memberName.trim() || cleanEmail.split("@")[0],
            role: memberRole,
            department: memberDept || null,
            ...(!editingId ? { preRegistered: true, createdAt: serverTimestamp() } : {}),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        await loadAllData();
        setModalOpen(false);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        alert("Save failed: " + msg);
      } finally {
        setSaving(false);
      }
      return;
    }

    if (!title.trim()) {
      alert("Title / Name is required.");
      return;
    }
    setSaving(true);
    try {
      let payload: Record<string, unknown> = {};
      if (activeTab === "announcements") {
        payload = {
          title: title.trim(),
          tag: tag.trim() || "Announcement",
          tagVariant,
          description: description.trim(),
          bullets: bulletsText
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          meta: metaText
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          posterUrl: posterUrl.trim(),
          ctaLabel: ctaLabel.trim(),
          ctaUrl: ctaUrl.trim(),
        };
      } else if (activeTab === "programs") {
        payload = {
          title: title.trim(),
          badge: badge.trim() || "Upcoming",
          description: description.trim(),
          date: eventDate.trim() || "TBA",
          location: eventLocation.trim() || "UTM, Skudai",
          ctaLabel: ctaLabel.trim() || "Register Interest →",
          ctaUrl: ctaUrl.trim() || "/sponsors#contact",
          icon: programIcon,
          posterUrl: posterUrl.trim(),
        };
      } else if (activeTab === "papers") {
        payload = {
          title: title.trim(),
          authors: authors.trim(),
          venue: venue.trim(),
          year: year.trim(),
          abstract: description.trim(),
          pdfUrl: pdfUrl.trim(),
        };
      } else if (activeTab === "sponsors") {
        payload = {
          name: title.trim(),
          logoUrl: logoUrl.trim(),
          imageUrl: imageUrl.trim(),
          description: description.trim(),
          websiteUrl: websiteUrl.trim(),
          darkLogoBg,
        };
      } else if (activeTab === "batches") {
        payload = {
          title: title.trim(),
          year: batchYear.trim() || "2025",
          imageUrl: imageUrl.trim() || "/images/team.jpeg",
          pins: batchPins,
        };
      } else if (activeTab === "community") {
        payload = {
          label: "Community",
          title: title.trim(),
          description: description.trim(),
          heroImage: imageUrl.trim(),
          heroAlt: heroAlt.trim(),
          images: communityImages,
        };
      }

      if (editingId && !editingId.startsWith("default-")) {
        await updateDoc(doc(db, activeTab, editingId), {
          ...payload,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, activeTab), {
          ...payload,
          status: "active",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await loadAllData();
      setModalOpen(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      alert("Save failed: " + msg);
    } finally {
      setSaving(false);
    }
  };

  const setItemStatus = async (id: string, status: ContentStatus) => {
    if (id.startsWith("default-")) {
      alert("Run `firebase deploy --only firestore:rules` first so default items can sync to Firestore.");
      return;
    }
    try {
      await updateDoc(doc(db, activeTab, id), {
        status,
        updatedAt: serverTimestamp(),
      });
      await loadAllData();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      alert("Status update failed: " + msg);
    }
  };

  const handleDelete = async (id: string) => {
    if (id.startsWith("default-")) return;
    if (!confirm("Permanently delete this entry?")) return;
    try {
      await deleteDoc(doc(db, activeTab === "members" ? "users" : activeTab, id));
      await loadAllData();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      alert("Delete failed: " + msg);
    }
  };

  const rawList =
    activeTab === "announcements"
      ? announcements
      : activeTab === "programs"
        ? programs
        : activeTab === "papers"
          ? papers
          : activeTab === "batches"
            ? batches
            : activeTab === "community"
              ? community
              : sponsors;

  const visibleList = rawList.filter((item) =>
    showArchived ? item.status === "archived" : item.status !== "archived"
  );

  return (
    <PortalSection>
      <div className="container">
        <SectionLabel>Club Portal</SectionLabel>
        <SectionHeading>Admin Content Manager.</SectionHeading>
        <SectionLead>
          Add, hide, or archive workshops, recruitment announcements, research
          papers, sponsors, and club members in real time.
        </SectionLead>

        {cmsError && (
          <div
            style={{
              background: "#FEF3C7",
              border: "1px solid #F59E0B",
              color: "#92400E",
              padding: "12px 16px",
              borderRadius: "10px",
              marginBottom: "20px",
              fontSize: "14px",
            }}
          >
            {cmsError}
          </div>
        )}

        {authLoading ? (
          <LoadingBox>Checking session...</LoadingBox>
        ) : !user ? (
          <LockedCard>
            <h3>Members only</h3>
            <p>Sign in with your UTM Google account to access the admin page.</p>
            <PrimaryButton onClick={signIn}>Sign in with Google</PrimaryButton>
          </LockedCard>
        ) : !canManage ? (
          <LockedCard>
            <h3>Lead or Admin access required</h3>
            <p>
              You are signed in as a <strong>{role || "member"}</strong>. Ask a
              club admin to upgrade your role to manage site content.
            </p>
          </LockedCard>
        ) : (
          <>
            <PortalToolbar>
              <DeptTabs>
                <DeptTab
                  $active={activeTab === "announcements"}
                  onClick={() => setActiveTab("announcements")}
                >
                  Recruitment &amp; Announcements
                </DeptTab>
                <DeptTab
                  $active={activeTab === "programs"}
                  onClick={() => setActiveTab("programs")}
                >
                  Events &amp; Workshops
                </DeptTab>
                <DeptTab
                  $active={activeTab === "papers"}
                  onClick={() => setActiveTab("papers")}
                >
                  Research Papers
                </DeptTab>
                <DeptTab
                  $active={activeTab === "sponsors"}
                  onClick={() => setActiveTab("sponsors")}
                >
                  Sponsors
                </DeptTab>
                <DeptTab
                  $active={activeTab === "batches"}
                  onClick={() => setActiveTab("batches")}
                >
                  Batches ({batches.length})
                </DeptTab>
                <DeptTab
                  $active={activeTab === "community"}
                  onClick={() => setActiveTab("community")}
                >
                  Community ({community.length})
                </DeptTab>
                <DeptTab
                  $active={activeTab === "members"}
                  onClick={() => setActiveTab("members")}
                >
                  Members ({members.length})
                </DeptTab>
              </DeptTabs>

              <ToolbarActions>
                {activeTab !== "members" && (
                  <ArchivedLabel>
                    <input
                      type="checkbox"
                      checked={showArchived}
                      onChange={(e) => setShowArchived(e.target.checked)}
                    />{" "}
                    Show archived
                  </ArchivedLabel>
                )}
                {(activeTab !== "members" || role === "admin") && (
                  <PrimaryButton onClick={openCreateModal}>
                    + Add{" "}
                    {activeTab === "papers"
                      ? "paper"
                      : activeTab === "members"
                        ? "member"
                        : activeTab === "batches"
                          ? "batch"
                          : activeTab === "community"
                            ? "post"
                            : activeTab.slice(0, -1)}
                  </PrimaryButton>
                )}
              </ToolbarActions>
            </PortalToolbar>

            {activeTab === "members" ? (
              members.length === 0 ? (
                <LoadingBox>No members recorded yet.</LoadingBox>
              ) : (
                <PortalGrid>
                  {members.map((m) => (
                    <PortalCard key={m.id}>
                      <PortalCardHeader>
                        <PortalItemName>
                          {m.displayName || m.email}
                        </PortalItemName>
                        <StatusBadge
                          $variant={
                            m.role === "admin"
                              ? "ok"
                              : m.role === "lead"
                                ? "low"
                                : "out"
                          }
                        >
                          {m.role || "member"}
                        </StatusBadge>
                      </PortalCardHeader>
                      <PortalDept>{m.email}</PortalDept>
                      <PortalNotes>
                        Department: {m.department || "None"}
                        {m.preRegistered ? " · Pre-registered" : ""}
                      </PortalNotes>
                      {role === "admin" && (
                        <PortalActions>
                          <button onClick={() => openEditModal(m)}>
                            Edit Role
                          </button>
                          <button
                            className="btn-danger"
                            onClick={() => handleDelete(m.id)}
                          >
                            Remove
                          </button>
                        </PortalActions>
                      )}
                    </PortalCard>
                  ))}
                </PortalGrid>
              )
            ) : visibleList.length === 0 ? (
              <LoadingBox>
                {showArchived
                  ? "No archived items in this category."
                  : "No items in this category yet."}
              </LoadingBox>
            ) : (
              <PortalGrid>
                {visibleList.map((item) => {
                  const displayTitle =
                    "title" in item ? item.title : (item as SponsorItem).name;
                  const sub =
                    "tag" in item
                      ? item.tag
                      : "badge" in item
                        ? `${item.badge} · ${item.date}`
                        : "venue" in item
                          ? `${item.venue} (${item.year})`
                          : "pins" in item
                            ? `${item.year} · ${(item.pins || []).length} tagged`
                            : "images" in item
                              ? `${(item.images || []).length} gallery photos`
                              : (item as SponsorItem).websiteUrl || "Sponsor";

                  return (
                    <PortalCard
                      key={item.id}
                      $archived={item.status === "archived"}
                    >
                      <PortalCardHeader>
                        <PortalItemName>{displayTitle}</PortalItemName>
                        <StatusBadge
                          $variant={
                            item.status === "active"
                              ? "ok"
                              : item.status === "hidden"
                                ? "low"
                                : "out"
                          }
                        >
                          {item.status}
                        </StatusBadge>
                      </PortalCardHeader>
                      <PortalDept>{sub}</PortalDept>
                      <PortalNotes>
                        {"description" in item
                          ? item.description
                          : "abstract" in item
                            ? (item as PaperItem).abstract
                            : (item as BatchItem).pins
                                .map((p) => p.name)
                                .join(", ") || "No name pins yet"}
                      </PortalNotes>
                      <PortalActions>
                        <button onClick={() => openEditModal(item)}>Edit</button>
                        {item.status === "active" && (
                          <button
                            onClick={() => setItemStatus(item.id, "hidden")}
                          >
                            Hide
                          </button>
                        )}
                        {item.status === "hidden" && (
                          <button
                            onClick={() => setItemStatus(item.id, "active")}
                          >
                            Show
                          </button>
                        )}
                        {item.status !== "archived" ? (
                          <button
                            className="btn-danger"
                            onClick={() => setItemStatus(item.id, "archived")}
                          >
                            Archive
                          </button>
                        ) : (
                          <>
                            <button
                              onClick={() => setItemStatus(item.id, "active")}
                            >
                              Restore
                            </button>
                            <button
                              className="btn-danger"
                              onClick={() => handleDelete(item.id)}
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </PortalActions>
                    </PortalCard>
                  );
                })}
              </PortalGrid>
            )}
          </>
        )}
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <ModalBackdrop>
          <ModalBox
            $full={activeTab === "batches" || activeTab === "community"}
          >
            <h3>
              {editingId ? "Edit" : "Add"}{" "}
              {activeTab === "announcements"
                ? "Announcement / Recruitment"
                : activeTab === "programs"
                  ? "Event / Workshop"
                  : activeTab === "papers"
                    ? "Research Paper"
                    : activeTab === "batches"
                      ? "Club Batch"
                      : activeTab === "community"
                        ? "Community Post"
                        : activeTab === "members"
                          ? "Club Member"
                          : "Sponsor"}
            </h3>

            {activeTab === "members" ? (
              <>
                <label>UTM Email</label>
                <input
                  type="email"
                  value={memberEmail}
                  disabled={Boolean(editingId)}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  placeholder="name@graduate.utm.my"
                />
                <label>Full Name</label>
                <input
                  type="text"
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  placeholder="e.g. Omar Batis"
                />
                <label>Role</label>
                <select
                  value={memberRole}
                  onChange={(e) =>
                    setMemberRole(
                      e.target.value as "member" | "lead" | "admin"
                    )
                  }
                >
                  <option value="member">Member</option>
                  <option value="lead">Lead (Department Editor)</option>
                  <option value="admin">Admin (Full Access)</option>
                </select>
                <label>Department (for Leads / Members)</label>
                <select
                  value={memberDept}
                  onChange={(e) => setMemberDept(e.target.value)}
                >
                  <option value="">None</option>
                  <option value="programming">Programming</option>
                  <option value="electronics">Electronics</option>
                  <option value="mechanism">Mechanism</option>
                </select>
              </>
            ) : activeTab === "batches" || activeTab === "community" ? null : (
              <>
                <label>
                  {activeTab === "sponsors" ? "Sponsor name" : "Title"}
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter title..."
                />
              </>
            )}

            {activeTab === "announcements" && (
              <>
                <label>Tag badge</label>
                <input
                  type="text"
                  value={tag}
                  onChange={(e) => setTag(e.target.value)}
                  placeholder="e.g. Workshop · Registration open"
                />
                <label>Tag style</label>
                <select
                  value={tagVariant}
                  onChange={(e) =>
                    setTagVariant(e.target.value as "open" | "closed")
                  }
                >
                  <option value="open">Open (Blue)</option>
                  <option value="closed">Closed (Gray)</option>
                </select>
                <label>Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
                <label>Bullet points (one per line)</label>
                <textarea
                  rows={3}
                  value={bulletsText}
                  onChange={(e) => setBulletsText(e.target.value)}
                />
                <label>Meta tags (comma-separated)</label>
                <input
                  type="text"
                  value={metaText}
                  onChange={(e) => setMetaText(e.target.value)}
                  placeholder="Hybrid, 3 weeks, UTM Skudai"
                />
                <label>Poster image (URL or upload)</label>
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <input
                    type="text"
                    value={posterUrl}
                    onChange={(e) => setPosterUrl(e.target.value)}
                    placeholder="/images/announcements/workshop-register.jpg"
                    style={{ flex: 1 }}
                  />
                  <label
                    style={{
                      margin: 0,
                      padding: "10px 14px",
                      borderRadius: "8px",
                      background: "#EFF6FF",
                      border: "1px solid #BFDBFE",
                      color: "#1D4ED8",
                      fontSize: "12.5px",
                      fontWeight: 600,
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {uploadingField === "ann-poster" ? "Uploading..." : "Upload"}
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={(e) => {
                        handleImageUpload(
                          e.target.files,
                          "announcements",
                          "ann-poster",
                          setPosterUrl
                        );
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
                {posterUrl.trim() && (
                  <div
                    style={{
                      marginTop: "8px",
                      borderRadius: "10px",
                      overflow: "hidden",
                      border: "1px solid #D9DFE9",
                      background: "#141B42",
                    }}
                  >
                    <img
                      src={posterUrl.trim()}
                      alt="Announcement poster preview"
                      style={{
                        width: "100%",
                        maxHeight: "180px",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  </div>
                )}
                <label>Registration button label (optional)</label>
                <input
                  type="text"
                  value={ctaLabel}
                  onChange={(e) => setCtaLabel(e.target.value)}
                  placeholder="e.g. Register Now"
                />
                <label>Registration button link (optional)</label>
                <input
                  type="text"
                  value={ctaUrl}
                  onChange={(e) => setCtaUrl(e.target.value)}
                  placeholder="https://..."
                />
              </>
            )}

            {activeTab === "programs" && (
              <>
                <label>Status badge</label>
                <input
                  type="text"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="Upcoming / Open / Closed"
                />
                <label>Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
                <ModalRow>
                  <div>
                    <label>Date</label>
                    <input
                      type="text"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <label>Location</label>
                    <input
                      type="text"
                      value={eventLocation}
                      onChange={(e) => setEventLocation(e.target.value)}
                    />
                  </div>
                </ModalRow>
                <label>Icon (used when no poster image is set)</label>
                <select
                  value={programIcon}
                  onChange={(e) =>
                    setProgramIcon(e.target.value as "cad" | "pcb" | "cv")
                  }
                >
                  <option value="cad">Mechanical / CAD</option>
                  <option value="pcb">Electronics / PCB</option>
                  <option value="cv">Programming / Vision</option>
                </select>
                <label>Poster image (optional — URL or upload)</label>
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <input
                    type="text"
                    value={posterUrl}
                    onChange={(e) => setPosterUrl(e.target.value)}
                    placeholder="/images/announcements/workshop-register.jpg"
                    style={{ flex: 1 }}
                  />
                  <label
                    style={{
                      margin: 0,
                      padding: "10px 14px",
                      borderRadius: "8px",
                      background: "#EFF6FF",
                      border: "1px solid #BFDBFE",
                      color: "#1D4ED8",
                      fontSize: "12.5px",
                      fontWeight: 600,
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {uploadingField === "prog-poster" ? "Uploading..." : "Upload"}
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={(e) => {
                        handleImageUpload(
                          e.target.files,
                          "programs",
                          "prog-poster",
                          setPosterUrl
                        );
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
                {posterUrl.trim() && (
                  <div
                    style={{
                      marginTop: "8px",
                      borderRadius: "10px",
                      overflow: "hidden",
                      border: "1px solid #D9DFE9",
                      background: "#141B42",
                    }}
                  >
                    <img
                      src={posterUrl.trim()}
                      alt="Workshop poster preview"
                      style={{
                        width: "100%",
                        maxHeight: "180px",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  </div>
                )}
                <label>Action link label</label>
                <input
                  type="text"
                  value={ctaLabel}
                  onChange={(e) => setCtaLabel(e.target.value)}
                  placeholder="Register Interest →"
                />
                <label>Action link URL</label>
                <input
                  type="text"
                  value={ctaUrl}
                  onChange={(e) => setCtaUrl(e.target.value)}
                  placeholder="/sponsors#contact"
                />
              </>
            )}

            {activeTab === "papers" && (
              <>
                <label>Authors</label>
                <input
                  type="text"
                  value={authors}
                  onChange={(e) => setAuthors(e.target.value)}
                  placeholder="e.g. A. Rahman, O. Ali"
                />
                <ModalRow>
                  <div>
                    <label>Venue / Conference</label>
                    <input
                      type="text"
                      value={venue}
                      onChange={(e) => setVenue(e.target.value)}
                      placeholder="e.g. IEEE OES"
                    />
                  </div>
                  <div>
                    <label>Year</label>
                    <input
                      type="text"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                    />
                  </div>
                </ModalRow>
                <label>Abstract</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
                <label>PDF / Paper URL</label>
                <input
                  type="text"
                  value={pdfUrl}
                  onChange={(e) => setPdfUrl(e.target.value)}
                  placeholder="https://..."
                />
              </>
            )}

            {activeTab === "sponsors" && (
              <>
                <label>Logo (URL or upload)</label>
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <input
                    type="text"
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    placeholder="/images/onshape.png"
                    style={{ flex: 1 }}
                  />
                  <label
                    style={{
                      margin: 0,
                      padding: "10px 14px",
                      borderRadius: "8px",
                      background: "#EFF6FF",
                      border: "1px solid #BFDBFE",
                      color: "#1D4ED8",
                      fontSize: "12.5px",
                      fontWeight: 600,
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {uploadingField === "spon-logo" ? "Uploading..." : "Upload"}
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={(e) => {
                        handleImageUpload(
                          e.target.files,
                          "sponsors",
                          "spon-logo",
                          setLogoUrl
                        );
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
                <label>Showcase Photo (URL or upload)</label>
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="/images/sponsors/onshape-cad.png"
                    style={{ flex: 1 }}
                  />
                  <label
                    style={{
                      margin: 0,
                      padding: "10px 14px",
                      borderRadius: "8px",
                      background: "#EFF6FF",
                      border: "1px solid #BFDBFE",
                      color: "#1D4ED8",
                      fontSize: "12.5px",
                      fontWeight: 600,
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {uploadingField === "spon-img" ? "Uploading..." : "Upload"}
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={(e) => {
                        handleImageUpload(
                          e.target.files,
                          "sponsors",
                          "spon-img",
                          setImageUrl
                        );
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
                <label>Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
                <label>Website URL</label>
                <input
                  type="text"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://..."
                />
                <label
                  style={{
                    display: "flex",
                    gap: "8px",
                    alignItems: "center",
                    marginTop: "10px",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={darkLogoBg}
                    onChange={(e) => setDarkLogoBg(e.target.checked)}
                    style={{ width: "auto" }}
                  />
                  Dark badge behind logo (for light/white logos)
                </label>
              </>
            )}

            {activeTab === "batches" && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "minmax(0, 1.45fr) minmax(300px, 1fr)",
                  gap: "24px",
                  alignItems: "start",
                }}
              >
                <div>
                  <label style={{ marginTop: 0 }}>
                    Click anywhere on the photo to set pin coordinates ({newPinX}
                    %, {newPinY}%)
                  </label>
                  <div
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const x = Math.round(
                        ((e.clientX - rect.left) / rect.width) * 100
                      );
                      const y = Math.round(
                        ((e.clientY - rect.top) / rect.height) * 100
                      );
                      setNewPinX(Math.max(3, Math.min(97, x)));
                      setNewPinY(Math.max(3, Math.min(97, y)));
                    }}
                    style={{
                      position: "relative",
                      borderRadius: "12px",
                      overflow: "hidden",
                      cursor: "crosshair",
                      border: "1px solid #D9DFE9",
                      background: "#141B42",
                    }}
                  >
                    <img
                      src={imageUrl || "/images/team.jpeg"}
                      alt="Batch preview"
                      style={{ width: "100%", display: "block" }}
                    />
                    {batchPins.map((pin, idx) => {
                      const isEditing = editingPinIndex === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingPinIndex(idx);
                            setNewPinName(pin.name);
                            setNewPinRole(pin.role || "");
                            setNewPinX(pin.x);
                            setNewPinY(pin.y);
                          }}
                          title={`${pin.name}${pin.role ? ` · ${pin.role}` : ""} (click to edit)`}
                          style={{
                            position: "absolute",
                            left: `${isEditing ? newPinX : pin.x}%`,
                            top: `${isEditing ? newPinY : pin.y}%`,
                            transform: "translate(-50%, -50%)",
                            width: isEditing ? "16px" : "13px",
                            height: isEditing ? "16px" : "13px",
                            padding: 0,
                            borderRadius: "50%",
                            background: isEditing
                              ? "#F59E0B"
                              : "rgba(37, 99, 235, 0.92)",
                            border: "2px solid #fff",
                            boxShadow: isEditing
                              ? "0 0 0 4px rgba(245, 158, 11, 0.45)"
                              : "0 2px 8px rgba(0, 0, 0, 0.45)",
                            cursor: "pointer",
                            zIndex: isEditing ? 10 : 2,
                          }}
                        />
                      );
                    })}
                    {editingPinIndex === null && (
                      <div
                        style={{
                          position: "absolute",
                          left: `${newPinX}%`,
                          top: `${newPinY}%`,
                          transform: "translate(-50%, -50%)",
                          width: "16px",
                          height: "16px",
                          borderRadius: "50%",
                          background: "#22C55E",
                          border: "2px solid #fff",
                          boxShadow: "0 0 0 4px rgba(34, 197, 94, 0.35)",
                          pointerEvents: "none",
                        }}
                      />
                    )}
                  </div>
                </div>

                <div>
                  <label style={{ marginTop: 0 }}>Batch Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Founding Batch · Est. 2025"
                  />
                  <ModalRow>
                    <div>
                      <label>Year</label>
                      <input
                        type="text"
                        value={batchYear}
                        onChange={(e) => setBatchYear(e.target.value)}
                        placeholder="2025"
                      />
                    </div>
                    <div>
                      <label>Photo (URL or upload)</label>
                      <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                        <input
                          type="text"
                          value={imageUrl}
                          onChange={(e) => setImageUrl(e.target.value)}
                          placeholder="/images/team.jpeg"
                          style={{ flex: 1 }}
                        />
                        <label
                          style={{
                            margin: 0,
                            padding: "10px 12px",
                            borderRadius: "8px",
                            background: "#EFF6FF",
                            border: "1px solid #BFDBFE",
                            color: "#1D4ED8",
                            fontSize: "12px",
                            fontWeight: 600,
                            cursor: "pointer",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {uploadingField === "batch-img" ? "..." : "Upload"}
                          <input
                            type="file"
                            accept="image/*"
                            style={{ display: "none" }}
                            onChange={(e) => {
                              handleImageUpload(
                                e.target.files,
                                "batches",
                                "batch-img",
                                setImageUrl
                              );
                              e.target.value = "";
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </ModalRow>

                  <ModalRow>
                    <div>
                      <label>Member Name</label>
                      <input
                        type="text"
                        value={newPinName}
                        onChange={(e) => setNewPinName(e.target.value)}
                        placeholder="e.g. Aley"
                      />
                    </div>
                    <div>
                      <label>Role (optional)</label>
                      <input
                        type="text"
                        value={newPinRole}
                        onChange={(e) => setNewPinRole(e.target.value)}
                        placeholder="e.g. Vice President"
                      />
                    </div>
                  </ModalRow>
                  <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                    <PrimaryButton
                      type="button"
                      style={{ flex: 1 }}
                      onClick={() => {
                        if (!newPinName.trim()) return;
                        const updatedPin: BatchPin = {
                          name: newPinName.trim(),
                          ...(newPinRole.trim()
                            ? { role: newPinRole.trim() }
                            : {}),
                          x: newPinX,
                          y: newPinY,
                        };
                        if (editingPinIndex !== null) {
                          setBatchPins((prev) =>
                            prev.map((p, i) =>
                              i === editingPinIndex ? updatedPin : p
                            )
                          );
                          setEditingPinIndex(null);
                        } else {
                          setBatchPins((prev) => [...prev, updatedPin]);
                        }
                        setNewPinName("");
                        setNewPinRole("");
                      }}
                    >
                      {editingPinIndex !== null
                        ? `Update Pin (${newPinX}%, ${newPinY}%)`
                        : `+ Add Pin at (${newPinX}%, ${newPinY}%)`}
                    </PrimaryButton>
                    {editingPinIndex !== null && (
                      <OutlineButton
                        type="button"
                        onClick={() => {
                          setEditingPinIndex(null);
                          setNewPinName("");
                          setNewPinRole("");
                        }}
                      >
                        Cancel
                      </OutlineButton>
                    )}
                  </div>

                  {batchPins.length > 0 && (
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "6px",
                        marginTop: "14px",
                        maxHeight: "220px",
                        overflowY: "auto",
                        paddingRight: "4px",
                      }}
                    >
                      {batchPins.map((pin, idx) => {
                        const isEditing = editingPinIndex === idx;
                        return (
                          <span
                            key={idx}
                            onClick={() => {
                              setEditingPinIndex(idx);
                              setNewPinName(pin.name);
                              setNewPinRole(pin.role || "");
                              setNewPinX(pin.x);
                              setNewPinY(pin.y);
                            }}
                            title="Click to edit pin"
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "6px",
                              fontSize: "12px",
                              padding: "4px 10px",
                              borderRadius: "999px",
                              background: isEditing ? "#FEF3C7" : "#F1F5F9",
                              border: isEditing
                                ? "1px solid #F59E0B"
                                : "1px solid #CBD5E1",
                              cursor: "pointer",
                            }}
                          >
                            {pin.name} ({pin.x}%, {pin.y}%)
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setBatchPins((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                );
                                if (editingPinIndex === idx) {
                                  setEditingPinIndex(null);
                                  setNewPinName("");
                                  setNewPinRole("");
                                } else if (
                                  editingPinIndex !== null &&
                                  editingPinIndex > idx
                                ) {
                                  setEditingPinIndex(editingPinIndex - 1);
                                }
                              }}
                              style={{ color: "#dc2626", fontWeight: 700 }}
                            >
                              ×
                            </button>
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "community" && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "minmax(0, 1.35fr) minmax(320px, 1fr)",
                  gap: "24px",
                  alignItems: "start",
                }}
              >
                <div>
                  <label style={{ marginTop: 0 }}>Hero Banner Preview</label>
                  <div
                    style={{
                      borderRadius: "10px",
                      overflow: "hidden",
                      border: "1px solid #D9DFE9",
                      background: "#141B42",
                      marginBottom: "16px",
                    }}
                  >
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={heroAlt || title || "Hero preview"}
                        style={{
                          width: "100%",
                          maxHeight: "220px",
                          objectFit: "cover",
                          display: "block",
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          padding: "36px",
                          textAlign: "center",
                          color: "#94A3B8",
                          fontSize: "13px",
                        }}
                      >
                        Enter a Hero Banner Image URL to preview
                      </div>
                    )}
                  </div>

                  <label>
                    Gallery Photos Preview ({communityImages.length})
                  </label>
                  {communityImages.length === 0 ? (
                    <div
                      style={{
                        padding: "28px",
                        textAlign: "center",
                        borderRadius: "10px",
                        border: "1px dashed #CBD5E1",
                        color: "#64748B",
                        fontSize: "13px",
                      }}
                    >
                      No gallery photos added yet.
                    </div>
                  ) : (
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fill, minmax(125px, 1fr))",
                        gap: "10px",
                        maxHeight: "300px",
                        overflowY: "auto",
                        paddingRight: "4px",
                      }}
                    >
                      {communityImages.map((img, idx) => (
                        <div
                          key={idx}
                          style={{
                            position: "relative",
                            borderRadius: "8px",
                            overflow: "hidden",
                            border: "1px solid #CBD5E1",
                            background: "#0F172A",
                          }}
                        >
                          <img
                            src={img.url}
                            alt={img.alt || "Gallery preview"}
                            style={{
                              width: "100%",
                              height: "88px",
                              objectFit: "cover",
                              display: "block",
                            }}
                          />
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              padding: "4px 6px",
                              background: "#F8FAFC",
                              fontSize: "11px",
                              gap: "4px",
                            }}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setCommunityImages((prev) =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? { ...item, wide: !item.wide }
                                      : item
                                  )
                                )
                              }
                              title="Toggle 2-column wide span"
                              style={{
                                fontSize: "10px",
                                fontWeight: 600,
                                padding: "2px 6px",
                                borderRadius: "4px",
                                background: img.wide ? "#DBEAFE" : "#E2E8F0",
                                color: img.wide ? "#1D4ED8" : "#475569",
                              }}
                            >
                              {img.wide ? "Wide" : "Normal"}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setCommunityImages((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                              title="Remove photo"
                              style={{
                                color: "#dc2626",
                                fontWeight: 700,
                                fontSize: "14px",
                                lineHeight: 1,
                              }}
                            >
                              ×
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label style={{ marginTop: 0 }}>Post Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. RoboCup Malaysia Open Outreach Program."
                  />
                  <label>Description</label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Highlights from our outreach session..."
                  />
                  <ModalRow>
                    <div>
                      <label>Hero Banner (URL or upload)</label>
                      <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                        <input
                          type="text"
                          value={imageUrl}
                          onChange={(e) => setImageUrl(e.target.value)}
                          placeholder="/images/outreach/hero.jpg"
                          style={{ flex: 1 }}
                        />
                        <label
                          style={{
                            margin: 0,
                            padding: "10px 12px",
                            borderRadius: "8px",
                            background: "#EFF6FF",
                            border: "1px solid #BFDBFE",
                            color: "#1D4ED8",
                            fontSize: "12px",
                            fontWeight: 600,
                            cursor: "pointer",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {uploadingField === "comm-hero" ? "..." : "Upload"}
                          <input
                            type="file"
                            accept="image/*"
                            style={{ display: "none" }}
                            onChange={(e) => {
                              handleImageUpload(
                                e.target.files,
                                "community",
                                "comm-hero",
                                setImageUrl
                              );
                              e.target.value = "";
                            }}
                          />
                        </label>
                      </div>
                    </div>
                    <div>
                      <label>Hero Alt Text</label>
                      <input
                        type="text"
                        value={heroAlt}
                        onChange={(e) => setHeroAlt(e.target.value)}
                        placeholder="Team and guests at outreach..."
                      />
                    </div>
                  </ModalRow>

                  <label>Add Gallery Image (Upload or URL)</label>
                  <label
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "100%",
                      padding: "10px 14px",
                      marginBottom: "10px",
                      borderRadius: "8px",
                      background: "#EFF6FF",
                      border: "1px dashed #93C5FD",
                      color: "#1D4ED8",
                      fontSize: "13px",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    {uploadingField === "comm-gallery"
                      ? "Uploading photos..."
                      : "+ Upload Photos from Device (multi-select)"}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      style={{ display: "none" }}
                      onChange={async (e) => {
                        const files = Array.from(e.target.files || []);
                        e.target.value = "";
                        if (files.length === 0) return;
                        setUploadingField("comm-gallery");
                        try {
                          const uploaded = await Promise.all(
                            files.map(async (f) => ({
                              url: await uploadImageFile(f, "community"),
                              alt: f.name.replace(/\.[^.]+$/, ""),
                            }))
                          );
                          setCommunityImages((prev) => [...prev, ...uploaded]);
                        } catch (err) {
                          const msg =
                            err instanceof Error ? err.message : "Upload failed";
                          alert("Photo upload failed: " + msg);
                        } finally {
                          setUploadingField(null);
                        }
                      }}
                    />
                  </label>
                  <ModalRow>
                    <div>
                      <input
                        type="text"
                        value={newImgUrl}
                        onChange={(e) => setNewImgUrl(e.target.value)}
                        placeholder="/images/outreach/09128.jpg"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        value={newImgAlt}
                        onChange={(e) => setNewImgAlt(e.target.value)}
                        placeholder="Photo caption / alt text"
                      />
                    </div>
                  </ModalRow>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "12px",
                      marginTop: "10px",
                    }}
                  >
                    <label
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        margin: 0,
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={newImgWide}
                        onChange={(e) => setNewImgWide(e.target.checked)}
                        style={{ width: "auto" }}
                      />
                      Wide photo (2 cols)
                    </label>
                    <PrimaryButton
                      type="button"
                      onClick={() => {
                        if (!newImgUrl.trim()) return;
                        setCommunityImages((prev) => [
                          ...prev,
                          {
                            url: newImgUrl.trim(),
                            alt: newImgAlt.trim() || title.trim(),
                            ...(newImgWide ? { wide: true } : {}),
                          },
                        ]);
                        setNewImgUrl("");
                        setNewImgAlt("");
                        setNewImgWide(false);
                      }}
                    >
                      + Add Photo
                    </PrimaryButton>
                  </div>
                </div>
              </div>
            )}

            <ModalActions>
              <OutlineButton onClick={() => setModalOpen(false)}>
                Cancel
              </OutlineButton>
              <PrimaryButton disabled={saving} onClick={handleSave}>
                {saving ? "Saving..." : "Save"}
              </PrimaryButton>
            </ModalActions>
          </ModalBox>
        </ModalBackdrop>
      )}
    </PortalSection>
  );
}
