"use client";

import styled, { css, keyframes } from "styled-components";

const pulseDot = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
`;

const floatGlow = keyframes`
  from { transform: translate(0, 0) scale(1); }
  to { transform: translate(30px, 20px) scale(1.05); }
`;

const bounceDown = keyframes`
  0%, 100% { transform: translateX(-50%) translateY(0); }
  50% { transform: translateX(-50%) translateY(6px); }
`;

/* ===== Hero ===== */
export const HeroSection = styled.section`
  position: relative;
  min-height: 100vh;
  background-color: ${({ theme }) => theme.colors.navy};
  background-image:
    linear-gradient(180deg, rgba(16, 22, 56, 0.72) 0%, rgba(20, 27, 66, 0.86) 100%),
    url('/images/theme/wave-bg.png');
  background-size: cover;
  background-position: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
  overflow: hidden;
`;

export const HeroGridBg = styled.div`
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(37, 99, 235, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(37, 99, 235, 0.06) 1px, transparent 1px);
  background-size: 64px 64px;
  mask-image: radial-gradient(ellipse 80% 70% at 50% 40%, black 30%, transparent 100%);
  pointer-events: none;
`;

export const HeroGlowOne = styled.div`
  position: absolute;
  top: -200px;
  right: -100px;
  width: 700px;
  height: 700px;
  background: radial-gradient(circle, rgba(37, 99, 235, 0.16) 0%, transparent 65%);
  pointer-events: none;
  animation: ${floatGlow} 8s ease-in-out infinite alternate;
`;

export const HeroGlowTwo = styled.div`
  position: absolute;
  bottom: -150px;
  left: -100px;
  width: 500px;
  height: 500px;
  background: radial-gradient(circle, rgba(37, 99, 235, 0.12) 0%, transparent 65%);
  pointer-events: none;
  animation: ${floatGlow} 10s ease-in-out infinite alternate-reverse;
`;

export const HeroInner = styled.div`
  position: relative;
  z-index: 2;
  flex: 1;
  max-width: ${({ theme }) => theme.layout.container};
  margin: 0 auto;
  padding: clamp(96px, 12vh, 130px) 24px clamp(48px, 6vh, 72px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: clamp(32px, 4vw, 64px);
  width: 100%;

  @media (max-width: 960px) {
    flex-direction: column;
    padding: 120px 24px 64px;
    gap: 48px;
  }
`;

export const HeroContent = styled.div`
  flex: 0 0 auto;
  max-width: 560px;

  @media (max-width: 960px) {
    max-width: 100%;
  }
`;

export const HeroBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: rgba(147, 197, 253, 0.9);
  background: rgba(37, 99, 235, 0.15);
  border: 1px solid rgba(37, 99, 235, 0.35);
  padding: 8px 16px;
  border-radius: 99px;
  margin-bottom: 28px;
`;

export const HeroBadgeDot = styled.span`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #60a5fa;
  animation: ${pulseDot} 2s infinite;
`;

export const HeroTitle = styled.h1`
  font-size: clamp(44px, 6vw, 76px);
  font-weight: 700;
  color: #f0f8ff;
  line-height: 1.05;
  letter-spacing: -0.03em;
  margin-bottom: 24px;
`;

export const HeroAccent = styled.span`
  background: linear-gradient(135deg, #60a5fa 0%, #2563eb 50%, #818cf8 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
`;

export const HeroSubtitle = styled.p`
  font-size: 17px;
  color: rgba(186, 216, 255, 0.8);
  line-height: 1.7;
  margin-bottom: 36px;
  max-width: 480px;
`;

export const HeroCtas = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 48px;
`;

export const HeroPrimaryCta = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 28px;
  font-size: 14px;
  font-weight: 600;
  color: #fff;
  background: ${({ theme }) => theme.colors.accent};
  border-radius: 10px;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    background: ${({ theme }) => theme.colors.accentHover};
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(37, 99, 235, 0.4);
  }
`;

export const HeroOutlineCta = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 28px;
  font-size: 14px;
  font-weight: 500;
  color: rgba(186, 216, 255, 0.9);
  border: 1px solid rgba(37, 99, 235, 0.4);
  border-radius: 10px;
  transition: all 0.2s;
  background: rgba(37, 99, 235, 0.07);

  &:hover {
    color: #fff;
    border-color: rgba(96, 165, 250, 0.6);
    background: rgba(37, 99, 235, 0.15);
  }
`;

export const HeroProof = styled.div`
  display: flex;
  align-items: center;
  gap: 0;
  flex-wrap: wrap;
`;

export const HeroStat = styled.div`
  display: flex;
  flex-direction: column;
  padding: 0 20px;

  &:first-child {
    padding-left: 0;
  }

  @media (max-width: 520px) {
    padding: 0 12px;
  }
`;

export const HeroStatNum = styled.span`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 22px;
  font-weight: 700;
  color: #f0f8ff;
  letter-spacing: -0.02em;
  line-height: 1.2;
`;

export const HeroStatLabel = styled.span`
  font-size: 11px;
  font-weight: 500;
  color: rgba(147, 197, 253, 0.7);
  letter-spacing: 0.03em;
  text-transform: uppercase;
  margin-top: 2px;
`;

export const HeroStatSep = styled.div`
  width: 1px;
  height: 32px;
  background: rgba(255, 255, 255, 0.1);
  flex-shrink: 0;
`;

export const HeroVisual = styled.div`
  flex: 1.25;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  max-width: 740px;

  @media (max-width: 960px) {
    width: 100%;
    max-width: 540px;
  }
`;

export const HeroBlueprintWrap = styled.div`
  position: relative;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const HeroBlueprintImg = styled.img`
  width: 150%;
  max-width: none;
  height: auto;
  display: block;
  filter: drop-shadow(0 24px 52px rgba(8, 12, 32, 0.75))
    drop-shadow(0 0 32px rgba(96, 165, 250, 0.24));

  @media (max-width: 960px) {
    width: 100%;
  }
`;

export const HeroPolaroidFloat = styled.div`
  position: absolute;
  bottom: -22px;
  left: -16px;
  width: 48%;
  max-width: 310px;
  background: #ffffff;
  padding: 10px 10px 26px;
  border-radius: 6px;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.42);
  transform: rotate(-4deg);
  transition: transform 0.3s ease;
  cursor: pointer;

  &:hover {
    transform: rotate(-1deg) scale(1.03);
  }

  img {
    width: 100%;
    aspect-ratio: 4 / 3;
    object-fit: cover;
    border-radius: 3px;
  }

  @media (max-width: 640px) {
    display: none;
  }
`;

export const HeroScrollHint = styled.div`
  position: absolute;
  bottom: 28px;
  left: 50%;
  transform: translateX(-50%);
  color: rgba(255, 255, 255, 0.25);
  animation: ${bounceDown} 2.5s ease-in-out infinite;
  z-index: 2;
`;

/* ===== Announcements ===== */
export const AnnounceSection = styled.section`
  padding: ${({ theme }) => theme.layout.sectionPad};
  background: ${({ theme }) => theme.colors.white};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

export const AnnounceGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 28px;
  align-items: start;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

export const AnnounceCard = styled.article`
  background: ${({ theme }) => theme.colors.gray50};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

export const AnnouncePoster = styled.a`
  display: block;
  background: ${({ theme }) => theme.colors.navy};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  overflow: hidden;

  img {
    max-height: clamp(230px, 34vh, 330px);
    width: 100%;
    object-fit: contain;
    background: ${({ theme }) => theme.colors.navy};
    transition: transform 0.4s ease;
  }

  &:hover img {
    transform: scale(1.02);
  }
`;

export const AnnounceBody = styled.div`
  padding: 28px;
  display: flex;
  flex-direction: column;
  gap: 14px;

  h3 {
    font-size: 21px;
    color: ${({ theme }) => theme.colors.text};
  }

  p {
    font-size: 14.5px;
    color: ${({ theme }) => theme.colors.textMuted};
    line-height: 1.65;
  }

  @media (max-width: 560px) {
    padding: 22px;
  }
`;

export const AnnounceTag = styled.div<{ $closed?: boolean }>`
  display: inline-block;
  align-self: flex-start;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 4px 10px;
  border-radius: 6px;
  color: ${({ $closed, theme }) =>
    $closed ? theme.colors.gray600 : theme.colors.accent};
  background: ${({ $closed, theme }) =>
    $closed ? theme.colors.gray200 : "rgba(37, 99, 235, 0.08)"};
`;

export const AnnounceList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 8px;

  li {
    position: relative;
    padding-left: 16px;
    font-size: 14px;
    color: ${({ theme }) => theme.colors.text};
  }

  li::before {
    content: '';
    position: absolute;
    left: 0;
    top: 9px;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.accent};
  }
`;

export const AnnounceMeta = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  padding: 12px 0;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  font-size: 13px;
  color: ${({ theme }) => theme.colors.gray600};
  font-weight: 500;
`;

export const AnnounceNote = styled.p`
  font-size: 13.5px !important;
  color: ${({ theme }) => theme.colors.gray600} !important;
`;

export const AnnounceContact = styled.p`
  font-size: 13px !important;
  color: ${({ theme }) => theme.colors.textMuted};

  a {
    color: ${({ theme }) => theme.colors.accent};
    font-weight: 500;
  }

  a:hover {
    text-decoration: underline;
  }
`;

/* ===== Fleet Evolution (V1 -> V2 -> Orca) ===== */
export const FleetGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: clamp(24px, 3vw, 48px);
  margin-top: 0;
  align-items: stretch;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    gap: 28px;
  }
`;

export const FleetCol = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 18px;

  @media (max-width: 900px) {
    justify-content: flex-start;
    padding-bottom: 28px;
    border-bottom: 1px solid rgba(20, 27, 66, 0.1);

    &:last-child {
      padding-bottom: 0;
      border-bottom: none;
    }
  }
`;

export const FleetTitle = styled.div`
  font-family: ${({ theme }) => theme.fonts.script};
  font-size: 46px;
  font-weight: 700;
  line-height: 1;
  color: ${({ theme }) => theme.colors.navySoft};
  margin-bottom: 10px;
`;

export const FleetCopy = styled.p`
  font-size: 14.5px;
  line-height: 1.6;
  color: #1e2433;
`;

export const FleetWireframe = styled.div<{
  $edge?: "bottom" | "top" | "top-right";
}>`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;

  img {
    width: 100%;
    max-height: clamp(220px, 32vh, 300px);
    object-fit: contain;
  }

  @media (max-width: 900px) {
    order: 2;
    background: rgba(20, 27, 66, 0.03);
    border: 1px solid rgba(20, 27, 66, 0.08);
    border-radius: 14px;
    padding: 14px;

    img {
      max-height: 220px;
    }
  }

  @media (min-width: 901px) {
    ${({ $edge }) =>
    $edge === "bottom" &&
    css`
        margin-bottom: calc(-1 * clamp(28px, 4vh, 44px));
        align-items: flex-end;
      `}
    ${({ $edge }) =>
    $edge === "top" &&
    css`
        margin-top: calc(-1 * clamp(28px, 4vh, 44px));
        align-items: flex-start;
      `}
    ${({ $edge }) =>
    $edge === "top-right" &&
    css`
        margin-top: calc(-1 * clamp(28px, 4vh, 44px));
        margin-right: calc(-1 * clamp(24px, 3vw, 48px));
        justify-content: flex-end;
        align-items: flex-start;
      `}
  }
`;

/* ===== Portfolio / Platform ===== */
export const PortfolioSection = styled.section`
  padding: ${({ theme }) => theme.layout.sectionPad};
  background: ${({ theme }) => theme.colors.gray50};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

export const PortfolioLayout = styled.div`
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 56px;
  align-items: center;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    gap: 36px;
  }
`;

export const PortfolioMediaWrap = styled.div<{ $square?: boolean }>`
  position: relative;
  border-radius: ${({ theme }) => theme.radii.lg};
  overflow: hidden;
  box-shadow: ${({ theme }) => theme.shadows.lg};
  background: ${({ theme }) => theme.colors.navy};
  border: 1px solid ${({ theme }) => theme.colors.border};

  ${({ $square }) =>
    $square &&
    css`
      aspect-ratio: 1 / 1;
      max-width: 440px;
      width: 100%;
      margin: 0 auto;
    `}
`;

export const PortfolioVideo = styled.video`
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
`;

export const PortfolioImg = styled.img`
  width: 100%;
  display: block;
  object-fit: cover;
  aspect-ratio: 16 / 10;
`;

export const PortfolioMediaTag = styled.div`
  position: absolute;
  bottom: 16px;
  left: 16px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.85);
  background: rgba(10, 15, 30, 0.78);
  backdrop-filter: blur(8px);
  padding: 5px 12px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.1);
`;

export const PortfolioSpecs = styled.div`
  display: flex;
  flex-direction: column;
  gap: 28px;
`;

export const PortfolioSpec = styled.div`
  display: flex;
  gap: 20px;
  align-items: flex-start;

  h3 {
    font-size: 16px;
    font-weight: 700;
    color: ${({ theme }) => theme.colors.text};
    margin-bottom: 5px;
  }

  p {
    font-size: 14px;
    color: ${({ theme }) => theme.colors.textMuted};
    line-height: 1.6;
  }
`;

export const SpecNum = styled.div`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 12px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.accent};
  letter-spacing: 0.06em;
  padding-top: 3px;
  flex-shrink: 0;
`;

/* ===== Disciplines (Muscle / Spark / Brain) ===== */
export const DisciplinesBadgeCorner = styled.div`
  position: absolute;
  top: clamp(24px, 3.5vh, 40px);
  right: clamp(24px, 3vw, 48px);
  z-index: 2;
  pointer-events: none;

  img {
    height: clamp(56px, 6.5vh, 78px);
    width: auto;
  }

  @media (max-width: 900px) {
    display: none;
  }
`;

export const DisciplinesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: clamp(24px, 3vw, 48px);
  margin-top: 24px;
  align-items: stretch;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    gap: 32px;
  }
`;

export const DisciplineCol = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  justify-content: space-between;
`;

export const DisciplineTop = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
`;

export const DisciplineBadge = styled.div`
  width: 88px;
  height: 88px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.navySoft};
  color: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  box-shadow: 0 10px 24px rgba(38, 51, 109, 0.28);
  border: 3px solid #ffffff;
  margin-bottom: 14px;

  span {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.04em;
    opacity: 0.92;
  }
`;

export const DisciplineScript = styled.div`
  font-family: ${({ theme }) => theme.fonts.script};
  font-size: 42px;
  font-weight: 700;
  line-height: 1.05;
  color: ${({ theme }) => theme.colors.navySoft};
  margin-bottom: 12px;
`;

export const DisciplineCopy = styled.p`
  font-size: 14.5px;
  line-height: 1.6;
  color: #1e2433;
  margin-bottom: 10px;
`;

export const DisciplineAsset = styled.div<{
  $variant: "muscle" | "pcb" | "code";
}>`
  width: 80%;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  margin-top: 0px;


  ${({ $variant }) =>
    $variant === "muscle" &&
    css`
      margin-bottom: 10px;
      img {
        width: min(270px, 92%);
        height: auto;
        filter: drop-shadow(0 14px 28px rgba(20, 27, 66, 0.25));
      }
    `}

  ${({ $variant }) =>
    $variant === "pcb" &&
    css`
      margin-bottom: 36px;
      img {
        width: min(380px, 100%);
        height: auto;
        filter: drop-shadow(0 14px 28px rgba(20, 27, 66, 0.3));
      }
    `}

  ${({ $variant }) =>
    $variant === "code" &&
    css`
      justify-content: flex-end;
      margin-bottom: 10px;
      margin-right: calc(-1 * clamp(24px, 3vw, 48px));
      img {
        width: min(300px, 70%);
        height: auto;
        filter: drop-shadow(0 14px 28px rgba(20, 27, 66, 0.25));
      }
    `}

  @media (max-width: 900px) {
    width: 100%;
    justify-content: center;
    margin-right: 0;
    margin-bottom: 8px;
  }
`;

/* ===== Metrics ===== */
export const MetricsSection = styled.section`
  background: ${({ theme }) => theme.colors.white};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  padding: 64px 0;
`;

export const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0;

  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
  }
`;

export const MetricItem = styled.div`
  padding: 20px 32px;
  border-right: 1px solid ${({ theme }) => theme.colors.border};
  text-align: center;

  &:last-child {
    border-right: none;
  }

  @media (max-width: 768px) {
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    &:nth-child(2n) {
      border-right: none;
    }
    &:nth-last-child(-n + 2) {
      border-bottom: none;
    }
  }
`;

export const MetricNumber = styled.span`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: clamp(36px, 4vw, 52px);
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  letter-spacing: -0.03em;
  line-height: 1;
`;

export const MetricSuffix = styled.span`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: clamp(28px, 3vw, 40px);
  font-weight: 700;
  color: ${({ theme }) => theme.colors.accent};
`;

export const MetricLabel = styled.div`
  font-size: 13.5px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin-top: 8px;
`;

export const MetricSub = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textMuted};
  margin-top: 2px;
`;

/* ===== Competitions ===== */
export const CompetitionSection = styled.section`
  padding: ${({ theme }) => theme.layout.sectionPad};
  background-color: ${({ theme }) => theme.colors.navy};
  background-image:
    linear-gradient(180deg, rgba(16, 22, 56, 0.84) 0%, rgba(20, 27, 66, 0.92) 100%),
    url('/images/theme/wave-bg.png');
  background-size: cover;
  background-position: center;
`;

export const CompetitionsDualGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 28px;
  margin-top: 28px;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

export const CompShowcaseCard = styled.div`
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(147, 197, 253, 0.18);
  border-radius: 20px;
  padding: 28px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  backdrop-filter: blur(8px);
`;

export const CompShowcaseHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
`;

export const CompShowcaseTitle = styled.div`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 26px;
  font-weight: 700;
  color: #ffffff;
  line-height: 1.15;
`;

export const CompShowcaseSub = styled.div`
  font-size: 13px;
  font-weight: 600;
  color: #93c5fd;
  margin-top: 4px;
`;

export const CompShowcaseLogo = styled.img`
  width: 56px;
  height: 56px;
  object-fit: contain;
  flex-shrink: 0;
`;

export const CompShowcasePoster = styled.a`
  display: block;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid rgba(147, 197, 253, 0.22);
  background: rgba(14, 19, 48, 0.6);
  max-height: 220px;

  img {
    width: 100%;
    height: 220px;
    object-fit: cover;
    object-position: top;
  }
`;

export const CompShowcaseDesc = styled.p`
  font-size: 14.5px;
  line-height: 1.65;
  color: rgba(219, 234, 254, 0.85);
`;

export const CompetitionList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 12px;

  li {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 14.5px;
    color: rgba(186, 216, 255, 0.88);
  }

  svg {
    color: #60a5fa;
    flex-shrink: 0;
  }
`;
