"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { DEFAULT_PROGRAMS, ProgramItem } from "@/lib/cms";
import {
  ProgramCard,
  ProgramCta,
  ProgramIconBox,
  ProgramMeta,
  ProgramPoster,
  ProgramsGrid,
  ProgramsSection as StyledProgramsSection,
  ProgramStatus,
} from "@/styles/AboutStyles";
import {
  SectionHeading,
  SectionLabel,
  SectionLead,
} from "@/styles/SharedStyles";
import { LoadingBox } from "@/styles/PortalStyles";

function ProgramIcon({ icon }: { icon?: "cad" | "pcb" | "cv" }) {
  if (icon === "pcb") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18" />
      </svg>
    );
  }
  if (icon === "cv") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  );
}

export function ProgramsSection() {
  const [items, setItems] = useState<ProgramItem[]>(DEFAULT_PROGRAMS);

  useEffect(() => {
    let cancelled = false;
    getDocs(collection(db, "programs"))
      .then((snap) => {
        if (cancelled) return;
        if (snap.empty) {
          setItems(DEFAULT_PROGRAMS);
        } else {
          setItems(
            snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<ProgramItem, "id">),
            }))
          );
        }
      })
      .catch(() => {
        if (!cancelled) setItems(DEFAULT_PROGRAMS);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const activeItems = items.filter((i) => i.status === "active");

  return (
    <StyledProgramsSection id="programs">
      <div className="container">
        <SectionLabel className="reveal">Training Programs</SectionLabel>
        <SectionHeading className="reveal">
          Learn deep-tech.
          <br />
          From practitioners.
        </SectionHeading>
        <SectionLead className="reveal">
          Our workshops are taught by team members who&apos;ve built real
          systems — not textbooks. Hands-on, practical, and industry-relevant.
        </SectionLead>

        {activeItems.length === 0 ? (
          <LoadingBox>No active workshops right now.</LoadingBox>
        ) : (
          <ProgramsGrid>
            {activeItems.map((prog, idx) => (
              <ProgramCard
                key={prog.id}
                className={`reveal ${idx % 3 === 1 ? "delay-1" : idx % 3 === 2 ? "delay-2" : ""}`}
              >
                <ProgramStatus>{prog.badge}</ProgramStatus>
                {prog.posterUrl ? (
                  <ProgramPoster>
                    <img
                      src={prog.posterUrl}
                      alt={prog.title}
                      loading="lazy"
                    />
                  </ProgramPoster>
                ) : (
                  <ProgramIconBox>
                    <ProgramIcon icon={prog.icon} />
                  </ProgramIconBox>
                )}
                <h3>{prog.title}</h3>
                <p>{prog.description}</p>
                <ProgramMeta>
                  <span>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      width="13"
                      height="13"
                    >
                      <rect x="3" y="4" width="18" height="18" rx="2" />
                      <path d="M16 2v4M8 2v4M3 10h18" />
                    </svg>
                    {prog.date}
                  </span>
                  <span>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      width="13"
                      height="13"
                    >
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    {prog.location}
                  </span>
                </ProgramMeta>
                {prog.ctaUrl?.startsWith("http") ? (
                  <ProgramCta
                    as="a"
                    href={prog.ctaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {prog.ctaLabel || "Register Interest →"}
                  </ProgramCta>
                ) : (
                  <Link href={prog.ctaUrl || "/sponsors#contact"}>
                    <ProgramCta>
                      {prog.ctaLabel || "Register Interest →"}
                    </ProgramCta>
                  </Link>
                )}
              </ProgramCard>
            ))}
          </ProgramsGrid>
        )}
      </div>
    </StyledProgramsSection>
  );
}
