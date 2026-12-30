"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { PaperItem } from "@/lib/cms";
import {
  PaperPanel,
  PrimaryButton,
  SectionHeading,
  SectionLabel,
  SectionLead,
  ShowcaseCard,
  ShowcaseGrid,
  ShowcaseHead,
  WaveFramedSection,
} from "@/styles/SharedStyles";

export function PapersSection() {
  const [papers, setPapers] = useState<PaperItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    getDocs(collection(db, "papers"))
      .then((snap) => {
        if (cancelled) return;
        setPapers(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<PaperItem, "id">),
          }))
        );
      })
      .catch(() => {
        if (!cancelled) setPapers([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const activePapers = papers.filter((p) => p.status === "active");

  return (
    <WaveFramedSection>
      <div className="container">
        <PaperPanel className="reveal">
          <SectionLabel>Publications</SectionLabel>
          <SectionHeading>
            Research Papers &amp;
            <br />
            Technical Reports.
          </SectionHeading>
          <SectionLead>
            Documenting our autonomous navigation, custom STM32 electronics, and
            underwater vehicle design work at Universiti Teknologi Malaysia.
          </SectionLead>

          {activePapers.length === 0 ? (
            <div
              style={{
                background: "rgba(255, 255, 255, 0.7)",
                border: "1px dashed rgba(38, 51, 109, 0.28)",
                borderRadius: "20px",
                padding: "48px 32px",
                textAlign: "center",
                maxWidth: "680px",
                margin: "12px auto 0",
              }}
            >
              <div
                style={{
                  width: "56px",
                  height: "56px",
                  borderRadius: "14px",
                  background: "rgba(38, 51, 109, 0.08)",
                  color: "#26336D",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 18px",
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  width="26"
                  height="26"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
              </div>
              <h3
                style={{
                  fontSize: "22px",
                  color: "#1A224A",
                  marginBottom: "10px",
                }}
              >
                No published papers yet
              </h3>
              <p
                style={{
                  fontSize: "15px",
                  color: "#525E7A",
                  lineHeight: 1.65,
                  marginBottom: "24px",
                }}
              >
                Our team is currently focused on building and testing Orca for
                SAUVC 2027 and MUVEC 27. Technical papers and whitepapers will
                be archived here as they are published.
              </p>
              <Link href="/#research">
                <PrimaryButton as="span">Explore Our Disciplines</PrimaryButton>
              </Link>
            </div>
          ) : (
            <ShowcaseGrid $columns={2}>
              {activePapers.map((paper) => (
                <ShowcaseCard key={paper.id}>
                  <ShowcaseHead>
                    <span>{paper.title}</span>
                  </ShowcaseHead>
                  <div
                    style={{
                      fontSize: "13px",
                      fontWeight: 600,
                      color: "#2563EB",
                      marginBottom: "8px",
                    }}
                  >
                    {paper.authors} · {paper.venue} ({paper.year})
                  </div>
                  <p>{paper.abstract}</p>
                  {paper.pdfUrl && (
                    <PrimaryButton
                      as="a"
                      href={paper.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ alignSelf: "flex-start" }}
                    >
                      Read Paper ↗
                    </PrimaryButton>
                  )}
                </ShowcaseCard>
              ))}
            </ShowcaseGrid>
          )}
        </PaperPanel>
      </div>
    </WaveFramedSection>
  );
}
