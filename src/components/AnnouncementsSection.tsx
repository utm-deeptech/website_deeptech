"use client";

import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AnnouncementItem, DEFAULT_ANNOUNCEMENTS } from "@/lib/cms";
import {
  AnnounceBody,
  AnnounceCard,
  AnnounceContact,
  AnnounceGrid,
  AnnounceList,
  AnnounceMeta,
  AnnounceNote,
  AnnouncePoster,
  AnnounceSection,
  AnnounceTag,
} from "@/styles/HomeStyles";
import {
  PrimaryButton,
  SectionHeading,
  SectionLabel,
  SectionLead,
} from "@/styles/SharedStyles";

export function AnnouncementsSection() {
  const [items, setItems] = useState<AnnouncementItem[]>(DEFAULT_ANNOUNCEMENTS);
  const [hasDocs, setHasDocs] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getDocs(collection(db, "announcements"))
      .then((snap) => {
        if (cancelled) return;
        if (snap.empty) {
          setHasDocs(false);
          setItems(DEFAULT_ANNOUNCEMENTS);
        } else {
          setHasDocs(true);
          setItems(
            snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<AnnouncementItem, "id">),
            }))
          );
        }
      })
      .catch(() => {
        if (!cancelled) setItems(DEFAULT_ANNOUNCEMENTS);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const activeItems = items.filter((i) => i.status === "active");
  if (hasDocs && activeItems.length === 0) return null;

  return (
    <AnnounceSection id="announcements">
      <div className="container">
        <SectionLabel className="reveal">Announcements</SectionLabel>
        <SectionHeading className="reveal">
          Join DeepTech.
          <br />
          Workshops &amp; Recruitment.
        </SectionHeading>
        <SectionLead className="reveal">
          Stay up to date with our upcoming hands-on workshops, registration
          windows, and team recruitment calls.
        </SectionLead>

        <AnnounceGrid>
          {activeItems.map((item, idx) => (
            <AnnounceCard
              key={item.id}
              className={`reveal ${idx % 2 === 1 ? "delay-1" : ""}`}
            >
              {item.posterUrl && (
                <AnnouncePoster
                  href={item.posterUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${item.title} poster in full size`}
                >
                  <img src={item.posterUrl} alt={item.title} loading="lazy" />
                </AnnouncePoster>
              )}
              <AnnounceBody>
                <AnnounceTag $closed={item.tagVariant === "closed"}>
                  {item.tag}
                </AnnounceTag>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                {item.bullets && item.bullets.length > 0 && (
                  <AnnounceList>
                    {item.bullets.map((b, bIdx) => (
                      <li key={bIdx}>{b}</li>
                    ))}
                  </AnnounceList>
                )}
                {item.meta && item.meta.length > 0 && (
                  <AnnounceMeta>
                    {item.meta.map((m, mIdx) => (
                      <span key={mIdx}>{m}</span>
                    ))}
                  </AnnounceMeta>
                )}
                {item.note && <AnnounceNote>{item.note}</AnnounceNote>}
                {item.contact && (
                  <AnnounceContact>{item.contact}</AnnounceContact>
                )}
                {item.ctaLabel && item.ctaUrl && (
                  <PrimaryButton
                    as="a"
                    href={item.ctaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ alignSelf: "flex-start", marginTop: "6px" }}
                  >
                    {item.ctaLabel}
                  </PrimaryButton>
                )}
              </AnnounceBody>
            </AnnounceCard>
          ))}
        </AnnounceGrid>
      </div>
    </AnnounceSection>
  );
}
