"use client";

import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { DEFAULT_SPONSORS, SponsorItem } from "@/lib/cms";
import {
  PaperPanel,
  SectionHeading,
  SectionLabel,
  SectionLead,
  ShowcaseCard,
  ShowcaseGrid,
  ShowcaseHead,
  ShowcasePhoto,
  WaveFramedSection,
} from "@/styles/SharedStyles";

export function SponsorsSection() {
  const [items, setItems] = useState<SponsorItem[]>(DEFAULT_SPONSORS);

  useEffect(() => {
    let cancelled = false;
    getDocs(collection(db, "sponsors"))
      .then((snap) => {
        if (cancelled) return;
        if (snap.empty) {
          setItems(DEFAULT_SPONSORS);
        } else {
          setItems(
            snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<SponsorItem, "id">),
            }))
          );
        }
      })
      .catch(() => {
        if (!cancelled) setItems(DEFAULT_SPONSORS);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const activeItems = items.filter((i) => i.status === "active");

  return (
    <WaveFramedSection id="partners">
      <div className="container">
        <PaperPanel className="reveal">
          <SectionLabel>Official Sponsors</SectionLabel>
          <SectionHeading>
            Backed by leaders
            <br />
            in deep-tech.
          </SectionHeading>
          <SectionLead>
            We collaborate with industry organizations who support our
            engineering workflow, hardware development, and competition builds.
          </SectionLead>

          <ShowcaseGrid $columns={2}>
            {activeItems.map((sponsor) => (
              <ShowcaseCard key={sponsor.id}>
                <ShowcaseHead>
                  <span>About</span>
                  {sponsor.logoUrl ? (
                    <img
                      src={sponsor.logoUrl}
                      alt={sponsor.name}
                      style={
                        sponsor.darkLogoBg
                          ? {
                              background: "#141B42",
                              padding: "6px 10px",
                              borderRadius: "6px",
                              height: "40px",
                            }
                          : { height: "54px" }
                      }
                    />
                  ) : (
                    <span>{sponsor.name}</span>
                  )}
                </ShowcaseHead>
                <p>{sponsor.description}</p>
                {sponsor.imageUrl && (
                  <ShowcasePhoto style={{ background: "#FFFFFF" }}>
                    <img
                      src={sponsor.imageUrl}
                      alt={sponsor.name}
                      style={{ objectFit: "contain", padding: "6px" }}
                    />
                  </ShowcasePhoto>
                )}
              </ShowcaseCard>
            ))}
          </ShowcaseGrid>
        </PaperPanel>
      </div>
    </WaveFramedSection>
  );
}
