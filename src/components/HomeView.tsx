"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { BatchItem, DEFAULT_BATCHES } from "@/lib/cms";
import { HeroActions } from "@/components/HeroActions";
import { AnnouncementsSection } from "@/components/AnnouncementsSection";
import {
  CompetitionList,
  CompetitionSection,
  CompetitionsDualGrid,
  CompShowcaseCard,
  CompShowcaseDesc,
  CompShowcaseHead,
  CompShowcaseLogo,
  CompShowcasePoster,
  CompShowcaseSub,
  CompShowcaseTitle,
  DisciplineAsset,
  DisciplineBadge,
  DisciplineCol,
  DisciplineCopy,
  DisciplinesBadgeCorner,
  DisciplineScript,
  DisciplinesGrid,
  DisciplineTop,
  FleetCol,
  FleetCopy,
  FleetGrid,
  FleetTitle,
  FleetWireframe,
  HeroAccent,
  HeroBadge,
  HeroBadgeDot,
  HeroBlueprintImg,
  HeroBlueprintWrap,
  HeroContent,
  HeroGlowOne,
  HeroGlowTwo,
  HeroGridBg,
  HeroInner,
  HeroPolaroidFloat,
  HeroProof,
  HeroScrollHint,
  HeroSection,
  HeroStat,
  HeroStatLabel,
  HeroStatNum,
  HeroStatSep,
  HeroSubtitle,
  HeroTitle,
  HeroVisual,
  MetricItem,
  MetricLabel,
  MetricNumber,
  MetricsGrid,
  MetricsSection,
  MetricSub,
  MetricSuffix,
  PortfolioLayout,
  PortfolioMediaTag,
  PortfolioMediaWrap,
  PortfolioSection,
  PortfolioSpec,
  PortfolioSpecs,
  PortfolioVideo,
  SpecNum,
} from "@/styles/HomeStyles";
import {
  OutlineLightLink,
  PaperPanel,
  SectionHeading,
  SectionLabel,
  SectionLead,
  WaveFramedSection,
} from "@/styles/SharedStyles";

export function HomeView() {
  const [latestBatch, setLatestBatch] = useState<BatchItem>(DEFAULT_BATCHES[0]);

  useEffect(() => {
    let active = true;
    getDocs(collection(db, "batches"))
      .then((snap) => {
        if (!active || snap.empty) return;
        const rows = snap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<BatchItem, "id"> & {
              createdAt?: { seconds?: number };
            }),
          }))
          .filter((b) => b.status === "active");
        if (rows.length === 0) return;
        rows.sort((a, b) => {
          const yearDiff = (parseInt(b.year, 10) || 0) - (parseInt(a.year, 10) || 0);
          if (yearDiff !== 0) return yearDiff;
          return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
        });
        setLatestBatch(rows[0]);
      })
      .catch(() => {
        // Keep default batch on error
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      {/* ===== HERO ===== */}
      <HeroSection id="hero">
        <HeroGridBg />
        <HeroGlowOne />
        <HeroGlowTwo />

        <HeroInner>
          <HeroContent>
            <HeroBadge className="animate-up">
              <HeroBadgeDot />
              UTM DeepTech · Universiti Teknologi Malaysia
            </HeroBadge>

            <HeroTitle className="animate-up delay-1">
              Engineering the
              <br />
              <HeroAccent>Deep-Tech</HeroAccent>
              <br />
              Future.
            </HeroTitle>

            <HeroSubtitle className="animate-up delay-2">
              Malaysia&apos;s elite autonomous underwater robotics team,
              building world-class AUVs, pushing the frontier of deep-tech, and
              producing the engineers of tomorrow.
            </HeroSubtitle>

            <HeroActions />

            <HeroProof className="animate-up delay-4">
              <HeroStat>
                <HeroStatNum>20+</HeroStatNum>
                <HeroStatLabel>Engineers</HeroStatLabel>
              </HeroStat>
              <HeroStatSep />
              <HeroStat>
                <HeroStatNum>3</HeroStatNum>
                <HeroStatLabel>Disciplines</HeroStatLabel>
              </HeroStat>
              <HeroStatSep />
              <HeroStat>
                <HeroStatNum>SAUVC · MUVEC</HeroStatNum>
                <HeroStatLabel>Competitions</HeroStatLabel>
              </HeroStat>
              <HeroStatSep />
              <HeroStat>
                <HeroStatNum>100%</HeroStatNum>
                <HeroStatLabel>Student Built</HeroStatLabel>
              </HeroStat>
            </HeroProof>
          </HeroContent>

          <HeroVisual className="animate-up delay-2">
            <HeroBlueprintWrap>
              <HeroBlueprintImg
                src="/images/theme/orca-white.png"
                alt="Orca AUV CAD Blueprint Schematic"
              />
              <HeroPolaroidFloat>
                <Link
                  href="/about#batches"
                  aria-label="Meet the UTM DeepTech founding batch and club batches"
                  title="Meet the team"
                  style={{ display: "block" }}
                >
                  <img
                    src={latestBatch.imageUrl || "/images/team.jpeg"}
                    alt={latestBatch.title || "The UTM DeepTech team with their ROVs"}
                    loading="lazy"
                  />
                </Link>
              </HeroPolaroidFloat>
            </HeroBlueprintWrap>
          </HeroVisual>
        </HeroInner>

        <HeroScrollHint>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M12 5v14M5 12l7 7 7-7" />
          </svg>
        </HeroScrollHint>
      </HeroSection>

      {/* ===== ANNOUNCEMENTS: WORKSHOP + RECRUITMENT ===== */}
      <AnnouncementsSection />

      {/* ===== FLEET EVOLUTION (V1 -> V2 -> ORCA) ===== */}
      <WaveFramedSection id="fleet">
        <div className="container">
          <PaperPanel className="reveal">
            <FleetGrid>
              <FleetCol className="reveal">
                <div>
                  <SectionLabel>Vehicle Evolution</SectionLabel>
                  <FleetTitle>V1</FleetTitle>
                  <FleetCopy>
                    Where it all began. V1, the humble foundation of our
                    underwater robotics journey. It might just be PVC pipes and
                    a dream, but this early chassis taught us the fundamentals
                    of frame design, buoyancy, and layout.
                  </FleetCopy>
                </div>
                <FleetWireframe $edge="bottom">
                  <img
                    src="/images/theme/v1-dark.png"
                    alt="ROV V1 CAD wireframe"
                    loading="lazy"
                  />
                </FleetWireframe>
              </FleetCol>

              <FleetCol className="reveal delay-1">
                <FleetWireframe $edge="top">
                  <img
                    src="/images/theme/v2-navy.png"
                    alt="ROV V2 CAD wireframe"
                    loading="lazy"
                  />
                </FleetWireframe>
                <div>
                  <FleetTitle>V2</FleetTitle>
                  <FleetCopy>
                    After learning the ropes with our first model, it was time
                    to scale up. V2 introduced a heavy-duty pressure hull and an
                    upgraded thruster configuration to really test our limits
                    underwater. Moving to a more complex assembly meant
                    navigating a massive tree of revisions.
                  </FleetCopy>
                </div>
              </FleetCol>

              <FleetCol className="reveal delay-2">
                <FleetWireframe $edge="top-right">
                  <img
                    src="/images/theme/orca-dark.png"
                    alt="Orca AUV CAD wireframe"
                    loading="lazy"
                  />
                </FleetWireframe>
                <div>
                  <FleetTitle>Orca</FleetTitle>
                  <FleetCopy>
                    The culmination of all our testing, iterations, and
                    late-night CAD sessions is finally here. Orca is our most
                    advanced vehicle yet, featuring a fully refined chassis, an
                    optimized omnidrive thruster setup, and a custom gripper
                    ready for complex underwater tasks.
                  </FleetCopy>
                </div>
              </FleetCol>
            </FleetGrid>
          </PaperPanel>
        </div>
      </WaveFramedSection>

      {/* ===== PORTFOLIO / AUV PLATFORM ===== */}
      <PortfolioSection id="portfolio">
        <div className="container">
          <SectionLabel className="reveal">Our Platform</SectionLabel>
          <SectionHeading className="reveal">
            Autonomous vehicles.
            <br />
            Built from the ground up.
          </SectionHeading>
          <SectionLead className="reveal">
            Two active competition vehicles, Orca AUV and ROVEN ROV, designed,
            fabricated, and programmed entirely by our team.
          </SectionLead>

          <PortfolioLayout className="reveal">
            <PortfolioMediaWrap $square>
              <PortfolioVideo controls autoPlay loop muted playsInline>
                <source src="/assets/orca-showcase.mp4" type="video/mp4" />
              </PortfolioVideo>
              <PortfolioMediaTag>Orca AUV &amp; ROVEN ROV</PortfolioMediaTag>
            </PortfolioMediaWrap>

            <PortfolioSpecs>
              <PortfolioSpec className="reveal">
                <SpecNum>01</SpecNum>
                <div>
                  <h3>Autonomous Navigation</h3>
                  <p>
                    Custom ROS2 autonomy stack with real-time sensor fusion,
                    state estimation, and mission planning for complex
                    underwater tasks.
                  </p>
                </div>
              </PortfolioSpec>
              <PortfolioSpec className="reveal delay-1">
                <SpecNum>02</SpecNum>
                <div>
                  <h3>Computer Vision</h3>
                  <p>
                    YOLO-based object detection pipeline optimized for
                    underwater conditions, identifying targets, gates, and
                    obstacles in real time.
                  </p>
                </div>
              </PortfolioSpec>
              <PortfolioSpec className="reveal delay-2">
                <SpecNum>03</SpecNum>
                <div>
                  <h3>Custom Electronics</h3>
                  <p>
                    In-house PCB design with custom power distribution, motor
                    control, and sensor integration, rated for pressure and
                    salinity.
                  </p>
                </div>
              </PortfolioSpec>
              <PortfolioSpec className="reveal delay-3">
                <SpecNum>04</SpecNum>
                <div>
                  <h3>Precision Mechanics</h3>
                  <p>
                    Waterproof hull design with high-torque thrusters,
                    watertight penetrators, and CNC-machined structural
                    components.
                  </p>
                </div>
              </PortfolioSpec>
            </PortfolioSpecs>
          </PortfolioLayout>
        </div>
      </PortfolioSection>

      {/* ===== RESEARCH / DISCIPLINES (PAPER-CARD SHOWCASE) ===== */}
      <WaveFramedSection id="research">
        <div className="container">
          <PaperPanel $disciplines className="reveal">
            <DisciplinesBadgeCorner>
              <img
                src="/images/theme/deeptech-utm-badge.png"
                alt="DeepTech UTM"
                loading="lazy"
              />
            </DisciplinesBadgeCorner>

            <SectionLabel>Three Disciplines</SectionLabel>
            <SectionHeading>
              The Muscle, The Spark,
              <br />
              and The Brain.
            </SectionHeading>

            <DisciplinesGrid>
              <DisciplineCol className="reveal">
                <DisciplineTop>
                  <DisciplineBadge>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      width="32"
                      height="32"
                    >
                      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                    </svg>
                    <span>Mechanical</span>
                  </DisciplineBadge>
                  <DisciplineScript>The Muscle</DisciplineScript>
                  <DisciplineCopy>
                    This physical foundation designs ROV frames in CAD and
                    develops protective waterproof housings. It handles
                    analyzing the vehicle&apos;s buoyancy and stability,
                    fabricating parts via 3D printing and machining, and
                    managing the final assembly and underwater testing.
                  </DisciplineCopy>
                </DisciplineTop>
                <DisciplineAsset $variant="muscle">
                  <img
                    src="/images/theme/polaroid-pool.png"
                    alt="DeepTech team working on the ROV"
                    loading="lazy"
                  />
                </DisciplineAsset>
              </DisciplineCol>

              <DisciplineCol className="reveal delay-1">
                <DisciplineTop>
                  <DisciplineBadge>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      width="32"
                      height="32"
                    >
                      <rect x="4" y="4" width="16" height="16" rx="2" />
                      <rect x="9" y="9" width="6" height="6" />
                      <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
                    </svg>
                    <span>Electronics</span>
                  </DisciplineBadge>
                  <DisciplineScript>The Spark</DisciplineScript>
                  <DisciplineCopy>
                    Powering the vehicle, this core designs and prints custom
                    PCBs specifically for STM32 microcontrollers. Its
                    responsibilities include waterproofing all electronic
                    hardware, routing wiring and connectors, and seamlessly
                    integrating sensors into the system.
                  </DisciplineCopy>
                </DisciplineTop>
                <DisciplineAsset $variant="pcb">
                  <img
                    src="/images/theme/pcb-deeptech.png"
                    alt="Custom DeepTech STM32 PCB"
                    loading="lazy"
                  />
                </DisciplineAsset>
              </DisciplineCol>

              <DisciplineCol className="reveal delay-2">
                <DisciplineTop>
                  <DisciplineBadge>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      width="32"
                      height="32"
                    >
                      <rect x="2" y="3" width="20" height="18" rx="2" />
                      <path d="m8 10-3 3 3 3M16 10l3 3-3 3M13 9l-2 8" />
                    </svg>
                    <span>Programming</span>
                  </DisciplineBadge>
                  <DisciplineScript>The Brain</DisciplineScript>
                  <DisciplineCopy>
                    Directing the system&apos;s logic, this element writes code
                    for the microcontrollers and operates within ROS2 and Linux
                    environments. It is tasked with writing vehicle control
                    loops, processing incoming sensor data, and developing
                    autonomous AI.
                  </DisciplineCopy>
                </DisciplineTop>
                <DisciplineAsset $variant="code">
                  <img
                    src="/images/theme/polaroid-code.png"
                    alt="Autonomy code polaroid"
                    loading="lazy"
                  />
                </DisciplineAsset>
              </DisciplineCol>
            </DisciplinesGrid>
          </PaperPanel>
        </div>
      </WaveFramedSection>

      {/* ===== METRICS ===== */}
      <MetricsSection>
        <div className="container">
          <MetricsGrid>
            <MetricItem className="reveal">
              <MetricNumber className="metric-number" data-target="20">
                0
              </MetricNumber>
              <MetricSuffix>+</MetricSuffix>
              <MetricLabel>Active Engineers</MetricLabel>
              <MetricSub>Across 3 technical disciplines</MetricSub>
            </MetricItem>
            <MetricItem className="reveal delay-1">
              <MetricNumber className="metric-number" data-target="3">
                0
              </MetricNumber>
              <MetricSuffix />
              <MetricLabel>Core Departments</MetricLabel>
              <MetricSub>Software, Hardware, Mechanical</MetricSub>
            </MetricItem>
            <MetricItem className="reveal delay-2">
              <MetricNumber className="metric-number" data-target="100">
                0
              </MetricNumber>
              <MetricSuffix>%</MetricSuffix>
              <MetricLabel>Student Built</MetricLabel>
              <MetricSub>Every component, by our team</MetricSub>
            </MetricItem>
            <MetricItem className="reveal delay-3">
              <MetricNumber className="metric-number" data-target="2">
                0
              </MetricNumber>
              <MetricSuffix />
              <MetricLabel>Target Competitions</MetricLabel>
              <MetricSub>SAUVC 2027 &amp; MUVEC 27</MetricSub>
            </MetricItem>
          </MetricsGrid>
        </div>
      </MetricsSection>

      {/* ===== COMPETITIONS (SAUVC + MUVEC) ===== */}
      <CompetitionSection id="competition">
        <div className="container">
          <SectionLabel $light className="reveal">
            Target Competitions
          </SectionLabel>
          <SectionHeading $light className="reveal">
            SAUVC &amp; MUVEC 27.
          </SectionHeading>
          <SectionLead $light className="reveal">
            Where every line of code, every circuit, and every mechanical
            decision is put to the test on national and international stages.
          </SectionLead>

          <CompetitionsDualGrid>
            <CompShowcaseCard className="reveal">
              <CompShowcaseHead>
                <div>
                  <CompShowcaseTitle>Singapore AUV Challenge</CompShowcaseTitle>
                  <CompShowcaseSub>SAUVC 2027 · Singapore</CompShowcaseSub>
                </div>
                <CompShowcaseLogo
                  src="/images/logo_notext.png"
                  alt="SAUVC Logo"
                />
              </CompShowcaseHead>
              <CompShowcaseDesc>
                Asia&apos;s most prestigious autonomous underwater vehicle
                competition, pitting university teams from across the globe
                against fully autonomous underwater missions with zero human
                intervention.
              </CompShowcaseDesc>
              <CompetitionList>
                <li>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    width="15"
                    height="15"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Fully autonomous underwater navigation &amp; vision tasks
                </li>
                <li>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    width="15"
                    height="15"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  International university teams at a world-class facility
                </li>
              </CompetitionList>
              <OutlineLightLink
                href="https://sauvc.org/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ alignSelf: "flex-start", marginTop: "auto" }}
              >
                Learn about SAUVC
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  width="14"
                  height="14"
                >
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
              </OutlineLightLink>
            </CompShowcaseCard>

            <CompShowcaseCard className="reveal delay-1">
              <CompShowcaseHead>
                <div>
                  <CompShowcaseTitle>MUVEC 27</CompShowcaseTitle>
                  <CompShowcaseSub>
                    8–10 April 2027 · Seri Perdana Hall, UTM Skudai
                  </CompShowcaseSub>
                </div>
              </CompShowcaseHead>
              <CompShowcasePoster
                href="/images/muvec-27.jpeg"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View MUVEC 27 poster in full size"
              >
                <img
                  src="/images/muvec-27.jpeg"
                  alt="MUVEC 27 Malaysia Underwater Vehicle Exhibition and Competition"
                  loading="lazy"
                />
              </CompShowcasePoster>
              <CompShowcaseDesc>
                Malaysia Underwater Vehicle Exhibition and Competition at UTM
                Skudai, bringing university teams together for ROV competition,
                exhibitions, and interactive engineering booths.
              </CompShowcaseDesc>
              <CompetitionList>
                <li>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    width="15"
                    height="15"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Exhibition, interactive booths &amp; ROV competition
                </li>
                <li>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    width="15"
                    height="15"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Hosted at Seri Perdana Hall, Universiti Teknologi Malaysia
                </li>
              </CompetitionList>
            </CompShowcaseCard>
          </CompetitionsDualGrid>
        </div>
      </CompetitionSection>
    </>
  );
}
