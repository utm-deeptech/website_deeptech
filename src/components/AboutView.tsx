"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { BatchItem, DEFAULT_BATCHES } from "@/lib/cms";
import {
  PaperPanel,
  PrimaryButton,
  SectionHeading,
  SectionLabel,
  SectionLead,
  ShowcaseCard,
  ShowcaseGrid,
  ShowcaseHead,
  ShowcasePhoto,
  WaveFramedSection,
} from "@/styles/SharedStyles";
import {
  BatchPhotoWrap,
  BatchPinTag,
  BatchPinLabel,
  ExtraBatchesGrid,
  HodAvatar,
  HodBio,
  HodCard,
  HodGrid,
  HodHeader,
  HodName,
  HodRole,
  MissionCard,
  MissionCardFoot,
  MissionCardIcon,
  MissionCardNum,
  MissionCardPoints,
  MissionCards,
  MissionCardTag,
  MissionCardTop,
  MissionSection,
  ProgramsSection,
  TimelineCard,
  TimelineGrid,
  TimelineStep,
  TimelineYearBadge,
} from "@/styles/AboutStyles";
import {
  PortfolioLayout,
  PortfolioMediaTag,
  PortfolioSpec,
  PortfolioSpecs,
  SpecNum,
} from "@/styles/HomeStyles";

export function AboutView() {
  const [batches, setBatches] = useState<BatchItem[]>(DEFAULT_BATCHES);

  useEffect(() => {
    let cancelled = false;
    getDocs(collection(db, "batches"))
      .then((snap) => {
        if (cancelled) return;
        if (snap.empty) {
          setBatches(DEFAULT_BATCHES);
        } else {
          setBatches(
            snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<BatchItem, "id">),
            }))
          );
        }
      })
      .catch(() => {
        if (!cancelled) setBatches(DEFAULT_BATCHES);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const activeBatches = batches.filter((b) => b.status === "active");
  const primaryBatch = activeBatches[0] || DEFAULT_BATCHES[0];
  const extraBatches = activeBatches.slice(1);
  return (
    <>
      {/* ===== OUR STORY & MARINE ROBOTICS ===== */}
      <WaveFramedSection>
        <div className="container">
          <PaperPanel className="reveal">
            <SectionLabel>About UTM DeepTech · Est. 2025</SectionLabel>
            <SectionHeading>
              Founded by students.
              <br />
              Built for the deep.
            </SectionHeading>
            <SectionLead style={{ maxWidth: "740px" }}>
              UTM DeepTech was established in 2025 at Universiti Teknologi
              Malaysia in Skudai with a clear goal: give students a place to
              build real autonomous underwater vehicles from scratch. What began
              with a PVC-pipe prototype and a dedicated founding batch has grown
              into a multidisciplinary robotics hub spanning mechanical design,
              custom STM32 electronics, and ROS2 autonomy.
            </SectionLead>

            <ShowcaseGrid $columns={2}>
              <ShowcaseCard>
                <ShowcaseHead>
                  <span>Why Marine Robotics</span>
                </ShowcaseHead>
                <p>
                  Underwater environments are among the harshest frontiers in
                  engineering. High pressure, zero GPS, and limited visibility
                  demand vehicles that can sense, decide, and navigate on their
                  own, supporting ocean exploration, subsea inspection, and
                  environmental monitoring.
                </p>
                <ShowcasePhoto>
                  <img
                    src="/images/about/rov-noaa-1.jpg"
                    alt="Deep-sea Remotely Operated Vehicle illuminated on the ocean floor"
                    loading="lazy"
                  />
                </ShowcasePhoto>
              </ShowcaseCard>

              <ShowcaseCard>
                <ShowcaseHead>
                  <span>From Lab Bench to Open Water</span>
                </ShowcaseHead>
                <p>
                  Every generation of our fleet, from V1 to V2 to Orca, is
                  designed, fabricated, wired, and programmed by UTM students.
                  Along the way, we share our engineering workflow through open
                  campus workshops and competitions like SAUVC and MUVEC.
                </p>
                <ShowcasePhoto>
                  <img
                    src="/images/about/rov-noaa-2.jpg"
                    alt="Marine robotics ROV system prepared on deck for deployment"
                    loading="lazy"
                  />
                </ShowcasePhoto>
              </ShowcaseCard>
            </ShowcaseGrid>
          </PaperPanel>
        </div>
      </WaveFramedSection>

      {/* ===== FOUNDING BATCH & LEADERSHIP ===== */}
      <ProgramsSection id="batches" style={{ scrollMarginTop: "80px" }}>
        <div className="container">
          <SectionLabel className="reveal">
            Founding Batch · Est. 2025
          </SectionLabel>
          <SectionHeading className="reveal">
            The people who started it.
          </SectionHeading>
          <SectionLead className="reveal">
            Led by President and Founder Anas Aburaya, Vice President Omar
            Batis, and Secretary Ameer Shafiq, our founding batch built UTM
            DeepTech from the ground up in 2025.
          </SectionLead>

          <PortfolioLayout className="reveal" style={{ marginBottom: "40px" }}>
            <BatchPhotoWrap>
              <img
                src={primaryBatch.imageUrl}
                alt={primaryBatch.title}
                loading="lazy"
              />
              {(primaryBatch.pins || []).map((pin, idx) => (
                <BatchPinTag
                  key={idx}
                  type="button"
                  $x={pin.x}
                  $y={pin.y}
                  aria-label={pin.role ? `${pin.name}, ${pin.role}` : pin.name}
                >
                  <BatchPinLabel $x={pin.x} $y={pin.y}>
                    {pin.name}
                    {pin.role ? <small>· {pin.role}</small> : null}
                  </BatchPinLabel>
                </BatchPinTag>
              ))}
              <PortfolioMediaTag>{primaryBatch.title}</PortfolioMediaTag>
            </BatchPhotoWrap>

            <PortfolioSpecs>
              <PortfolioSpec>
                <SpecNum>01</SpecNum>
                <div>
                  <h3>Anas Aburaya · President &amp; Founder</h3>
                  <p>
                    Founded UTM DeepTech in 2025 to unite UTM students across
                    software, electronics, and mechanical engineering around
                    autonomous underwater robotics.
                  </p>
                </div>
              </PortfolioSpec>
              <PortfolioSpec>
                <SpecNum>02</SpecNum>
                <div>
                  <h3>Omar Batis · Vice President</h3>
                  <p>
                    Co-leading club operations, technical workshops, and
                    competition readiness as the team scales from early ROV
                    prototypes to Orca.
                  </p>
                </div>
              </PortfolioSpec>
              <PortfolioSpec>
                <SpecNum>03</SpecNum>
                <div>
                  <h3>Ameer Shafiq · Secretary</h3>
                  <p>
                    As the only local founding member, helped officially
                    establish UTM DeepTech within the university and set up the
                    club&apos;s official bank account.
                  </p>
                </div>
              </PortfolioSpec>
              <PortfolioSpec>
                <SpecNum>04</SpecNum>
                <div>
                  <h3>Founding Engineering Batch</h3>
                  <p>
                    12 student engineers across Programming, Electronics, and
                    Mechanism who designed, wired, and tested our first fleet.
                  </p>
                </div>
              </PortfolioSpec>
            </PortfolioSpecs>
          </PortfolioLayout>

          {extraBatches.length > 0 && (
            <>
              <SectionLabel className="reveal" style={{ marginBottom: "18px" }}>
                Club Batches
              </SectionLabel>
              <ExtraBatchesGrid>
                {extraBatches.map((batch) => (
                  <BatchPhotoWrap key={batch.id} className="reveal">
                    <img
                      src={batch.imageUrl}
                      alt={batch.title}
                      loading="lazy"
                    />
                    {(batch.pins || []).map((pin, idx) => (
                      <BatchPinTag
                        key={idx}
                        type="button"
                        $x={pin.x}
                        $y={pin.y}
                        aria-label={
                          pin.role ? `${pin.name}, ${pin.role}` : pin.name
                        }
                      >
                        <BatchPinLabel $x={pin.x} $y={pin.y}>
                          {pin.name}
                          {pin.role ? <small>· {pin.role}</small> : null}
                        </BatchPinLabel>
                      </BatchPinTag>
                    ))}
                    <PortfolioMediaTag>{batch.title}</PortfolioMediaTag>
                  </BatchPhotoWrap>
                ))}
              </ExtraBatchesGrid>
            </>
          )}

          <SectionLabel
            className="reveal"
            style={{ marginTop: "8px", marginBottom: "18px" }}
          >
            Heads of Department
          </SectionLabel>
          <HodGrid>
            <HodCard className="reveal">
              <HodHeader>
                <HodAvatar>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <rect x="2" y="3" width="20" height="18" rx="2" />
                    <path d="m8 10-3 3 3 3M16 10l3 3-3 3M13 9l-2 8" />
                  </svg>
                </HodAvatar>
                <div>
                  <HodRole>Programming HOD</HodRole>
                  <HodName>Anas Alanqar</HodName>
                </div>
              </HodHeader>
              <HodBio>
                Leading ROS2 autonomy, computer vision, simulation, and mission
                control software.
              </HodBio>
            </HodCard>

            <HodCard className="reveal delay-1">
              <HodHeader>
                <HodAvatar>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <rect x="4" y="4" width="16" height="16" rx="2" />
                    <rect x="9" y="9" width="6" height="6" />
                    <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
                  </svg>
                </HodAvatar>
                <div>
                  <HodRole>Electronics HOD</HodRole>
                  <HodName>Anas Aburaya</HodName>
                </div>
              </HodHeader>
              <HodBio>
                Leading custom STM32 PCB design, power distribution, and sensor
                integration.
              </HodBio>
            </HodCard>

            <HodCard className="reveal delay-2">
              <HodHeader>
                <HodAvatar>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                  </svg>
                </HodAvatar>
                <div>
                  <HodRole>Mechanism HOD</HodRole>
                  <HodName>Fouad Alsamna</HodName>
                </div>
              </HodHeader>
              <HodBio>
                Leading Onshape CAD, pressure hull fabrication, waterproofing,
                thruster mounting, and buoyancy testing.
              </HodBio>
            </HodCard>
          </HodGrid>

          <SectionLabel className="reveal" style={{ marginBottom: "22px" }}>
            Milestones &amp; Achievements
          </SectionLabel>
          <TimelineGrid>
            <TimelineStep className="reveal">
              <TimelineYearBadge>2025 · Founding</TimelineYearBadge>
              <TimelineCard>
                <h3>Established &amp; V1</h3>
                <p>
                  UTM DeepTech was established in 2025, assembling our first
                  PVC-frame ROV prototype to master buoyancy, waterproofing, and
                  thruster control.
                </p>
              </TimelineCard>
            </TimelineStep>

            <TimelineStep className="reveal delay-1">
              <TimelineYearBadge>2025–2026 · Scaling Up</TimelineYearBadge>
              <TimelineCard>
                <h3>V2 &amp; Campus Workshops</h3>
                <p>
                  Moved to a custom pressure-hull chassis with multi-thruster
                  maneuvering and began hosting Onshape, KiCAD, and YOLO
                  workshops for UTM students.
                </p>
              </TimelineCard>
            </TimelineStep>

            <TimelineStep className="reveal delay-2">
              <TimelineYearBadge $current>
                2026–2027 · Orca &amp; ROVEN
              </TimelineYearBadge>
              <TimelineCard>
                <h3>Orca AUV, ROVEN ROV, SAUVC &amp; MUVEC</h3>
                <p>
                  Engineered our dual fleet, Orca AUV and ROVEN ROV, with custom
                  STM32 PCBs, omnidrive thrusters, and ROS2 autonomy as we
                  prepare for SAUVC 2027 and MUVEC 27.
                </p>
              </TimelineCard>
            </TimelineStep>
          </TimelineGrid>
        </div>
      </ProgramsSection>

      {/* ===== VISION, MISSION & IMPACT ===== */}
      <MissionSection id="mission">
        <div className="container">
          <SectionLabel className="reveal">Our Foundation</SectionLabel>
          <SectionHeading className="reveal">
            Driven by purpose.
            <br />
            Defined by precision.
          </SectionHeading>
          <SectionLead className="reveal">
            We exist to push the frontier of autonomous underwater technology,
            producing elite engineers who solve real-world challenges in ocean
            exploration and marine infrastructure.
          </SectionLead>

          <MissionCards className="reveal">
            <MissionCard>
              <MissionCardTop>
                <MissionCardIcon>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </MissionCardIcon>
                <MissionCardNum>01</MissionCardNum>
              </MissionCardTop>
              <MissionCardTag>Vision</MissionCardTag>
              <h3>Lead Malaysia in marine autonomous systems.</h3>
              <p>
                Become Southeast Asia&apos;s premier university robotics team,
                advancing AUV technology and setting the standard for deep-tech
                innovation in higher education.
              </p>
              <MissionCardPoints>
                <li>Full-stack in-house AUV engineering</li>
                <li>Regional benchmark for student marine robotics</li>
                <li>Long-term continuity across engineering batches</li>
              </MissionCardPoints>
              <MissionCardFoot>Malaysia &amp; Southeast Asia</MissionCardFoot>
            </MissionCard>

            <MissionCard $featured>
              <MissionCardTop>
                <MissionCardIcon $featured>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <circle cx="12" cy="12" r="6" />
                    <circle cx="12" cy="12" r="2" />
                  </svg>
                </MissionCardIcon>
                <MissionCardNum $featured>02</MissionCardNum>
              </MissionCardTop>
              <MissionCardTag $featured>Mission</MissionCardTag>
              <h3>Build elite engineers through deep-tech competition.</h3>
              <p>
                Empowering UTM students with hands-on mastery in robotics, AI,
                and systems engineering through international competition,
                rigorous research, and collaborative innovation.
              </p>
              <MissionCardPoints $featured>
                <li>Hands-on CAD, PCB, and ROS2 workshops</li>
                <li>Pool trials and iterative hardware testing</li>
                <li>Cross-disciplinary mentorship for new members</li>
              </MissionCardPoints>
              <MissionCardFoot $featured>
                SAUVC 2027 · MUVEC 27
              </MissionCardFoot>
            </MissionCard>

            <MissionCard>
              <MissionCardTop>
                <MissionCardIcon>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                  </svg>
                </MissionCardIcon>
                <MissionCardNum>03</MissionCardNum>
              </MissionCardTop>
              <MissionCardTag>Impact</MissionCardTag>
              <h3>Create technology that works beyond the lab.</h3>
              <p>
                Developing systems with real-world applications in underwater
                inspection, environmental monitoring, and marine exploration,
                connecting academic research and industry engineering.
              </p>
              <MissionCardPoints>
                <li>Subsea inspection and autonomy research</li>
                <li>Industry collaboration with Onshape &amp; A2Tech</li>
                <li>Community outreach and STEM demonstrations</li>
              </MissionCardPoints>
              <MissionCardFoot>Research &amp; Industry</MissionCardFoot>
            </MissionCard>
          </MissionCards>

          <div style={{ marginTop: "32px" }}>
            <Link href="/sponsors#contact">
              <PrimaryButton as="span">Get in Touch with the Team</PrimaryButton>
            </Link>
          </div>
        </div>
      </MissionSection>
    </>
  );
}
