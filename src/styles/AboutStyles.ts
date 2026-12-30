"use client";

import styled from "styled-components";

/* ===== Mission ===== */
export const MissionSection = styled.section`
  padding: ${({ theme }) => theme.layout.sectionPad};
  background-color: #f3f5fa;
  background-image:
    linear-gradient(rgba(38, 51, 109, 0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(38, 51, 109, 0.045) 1px, transparent 1px);
  background-size: 36px 36px;
  border-top: 1px solid rgba(38, 51, 109, 0.08);
  border-bottom: 1px solid rgba(38, 51, 109, 0.08);
`;

export const MissionCards = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  align-items: stretch;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

export const MissionCard = styled.div<{ $featured?: boolean }>`
  background: ${({ $featured, theme }) =>
    $featured ? theme.colors.navy : "rgba(255, 255, 255, 0.9)"};
  ${({ $featured }) =>
    $featured
      ? `
    background-image:
      linear-gradient(160deg, rgba(20, 27, 66, 0.78) 0%, rgba(29, 39, 92, 0.92) 100%),
      url('/images/theme/wave-bg.png');
    background-size: cover;
    background-position: center;
    border: 1px solid rgba(147, 197, 253, 0.28);
    border-top: 4px solid #60A5FA;
    box-shadow: 0 22px 48px rgba(14, 19, 48, 0.26);
  `
      : `
    backdrop-filter: blur(8px);
    border: 1px solid rgba(38, 51, 109, 0.12);
    border-top: 4px solid #26336D;
    box-shadow: 0 12px 32px rgba(20, 27, 66, 0.06);
  `}
  border-radius: 20px;
  padding: 32px 28px;
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
  position: relative;
  display: flex;
  flex-direction: column;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 20px 44px rgba(20, 27, 66, 0.16);
  }

  h3 {
    font-size: 20px;
    font-weight: 700;
    color: ${({ $featured, theme }) =>
      $featured ? "#FFFFFF" : theme.colors.text};
    margin-bottom: 12px;
    line-height: 1.3;
  }

  p {
    font-size: 14.5px;
    color: ${({ $featured, theme }) =>
      $featured ? "rgba(226, 236, 255, 0.85)" : theme.colors.textMuted};
    line-height: 1.7;
  }
`;

export const MissionCardTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
`;

export const MissionCardIcon = styled.div<{ $featured?: boolean }>`
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: ${({ $featured }) =>
    $featured ? "rgba(96, 165, 250, 0.16)" : "rgba(38, 51, 109, 0.08)"};
  border: ${({ $featured }) =>
    $featured ? "1px solid rgba(147, 197, 253, 0.28)" : "none"};
  color: ${({ $featured, theme }) =>
    $featured ? "#93C5FD" : theme.colors.navySoft};
  display: flex;
  align-items: center;
  justify-content: center;

  svg {
    width: 22px;
    height: 22px;
  }
`;

export const MissionCardNum = styled.span<{ $featured?: boolean }>`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: ${({ $featured }) =>
    $featured ? "rgba(147, 197, 253, 0.55)" : "rgba(38, 51, 109, 0.45)"};
`;

export const MissionCardTag = styled.div<{ $featured?: boolean }>`
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ $featured, theme }) =>
    $featured ? "#93C5FD" : theme.colors.accent};
  margin-bottom: 12px;
`;

export const MissionCardPoints = styled.ul<{ $featured?: boolean }>`
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid
    ${({ $featured }) =>
      $featured ? "rgba(147, 197, 253, 0.18)" : "rgba(38, 51, 109, 0.1)"};
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 13.5px;
  color: ${({ $featured, theme }) =>
    $featured ? "rgba(226, 236, 255, 0.92)" : theme.colors.text};

  li {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  li::before {
    content: '';
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: ${({ $featured, theme }) =>
      $featured ? "#60A5FA" : theme.colors.accent};
    flex-shrink: 0;
  }
`;

export const MissionCardFoot = styled.div<{ $featured?: boolean }>`
  margin-top: auto;
  padding-top: 18px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: ${({ $featured, theme }) =>
    $featured ? "#93C5FD" : theme.colors.navySoft};
`;

/* ===== Programs / Milestones / HODs ===== */
export const ProgramsSection = styled.section`
  padding: ${({ theme }) => theme.layout.sectionPad};
  background: ${({ theme }) => theme.colors.gray50};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

export const ProgramsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

export const ProgramCard = styled.div`
  background: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: 32px;
  display: flex;
  flex-direction: column;
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: ${({ theme }) => theme.shadows.lg};
    border-color: ${({ theme }) => theme.colors.gray300};
  }

  h3 {
    font-size: 18px;
    font-weight: 700;
    color: ${({ theme }) => theme.colors.text};
    margin-bottom: 10px;
  }

  p {
    font-size: 14px;
    color: ${({ theme }) => theme.colors.textMuted};
    line-height: 1.65;
    flex: 1;
    margin-bottom: 20px;
  }
`;

export const ProgramStatus = styled.div`
  display: inline-block;
  align-self: flex-start;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #16a34a;
  background: #dcfce7;
  padding: 4px 10px;
  border-radius: 6px;
  margin-bottom: 20px;
`;

export const ProgramIconBox = styled.div`
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: rgba(37, 99, 235, 0.07);
  color: ${({ theme }) => theme.colors.accent};
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 18px;

  svg {
    width: 20px;
    height: 20px;
  }
`;

export const ProgramPoster = styled.div`
  width: 100%;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid ${({ theme }) => theme.colors.border};
  margin-bottom: 18px;
  background: ${({ theme }) => theme.colors.navy};

  img {
    width: 100%;
    max-height: 220px;
    object-fit: cover;
    display: block;
  }
`;

export const ProgramMeta = styled.div`
  display: flex;
  gap: 16px;
  font-size: 12.5px;
  color: ${({ theme }) => theme.colors.gray400};
  padding-bottom: 20px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  margin-bottom: 18px;

  span {
    display: flex;
    align-items: center;
    gap: 5px;
  }
`;

export const ProgramCta = styled.span`
  font-size: 13.5px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.accent};
  transition: opacity 0.15s;

  &:hover {
    opacity: 0.75;
  }
`;

/* ===== Heads of Department ===== */
export const HodGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 56px;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

export const HodCard = styled.div`
  background: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 18px;
  padding: 26px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  box-shadow: ${({ theme }) => theme.shadows.sm};
  transition: transform 0.2s ease, box-shadow 0.2s ease;

  &:hover {
    transform: translateY(-3px);
    box-shadow: ${({ theme }) => theme.shadows.md};
  }
`;

export const HodHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
`;

export const HodAvatar = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.navySoft};
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 6px 16px rgba(38, 51, 109, 0.22);

  svg {
    width: 22px;
    height: 22px;
  }
`;

export const HodRole = styled.div`
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.accent};
`;

export const HodName = styled.h3`
  font-size: 18px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  margin-top: 2px;
`;

export const HodBio = styled.p`
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textMuted};
  line-height: 1.6;
`;

/* ===== Milestones Timeline ===== */
export const TimelineGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  position: relative;

  @media (min-width: 901px) {
    &::before {
      content: '';
      position: absolute;
      top: 22px;
      left: 24px;
      right: 24px;
      height: 2px;
      background: linear-gradient(
        90deg,
        ${({ theme }) => theme.colors.accent} 0%,
        rgba(38, 51, 109, 0.25) 100%
      );
      z-index: 0;
    }
  }

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

export const TimelineStep = styled.div`
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

export const TimelineYearBadge = styled.div<{ $current?: boolean }>`
  align-self: flex-start;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.04em;
  padding: 8px 16px;
  border-radius: 999px;
  background: ${({ $current, theme }) =>
    $current ? theme.colors.accent : theme.colors.navySoft};
  color: #ffffff;
  border: 3px solid ${({ theme }) => theme.colors.gray50};
  box-shadow: 0 4px 12px rgba(20, 27, 66, 0.16);
`;

export const TimelineCard = styled.div`
  background: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-left: 3px solid ${({ theme }) => theme.colors.navySoft};
  border-radius: 14px;
  padding: 22px 24px;
  flex: 1;

  h3 {
    font-size: 17px;
    font-weight: 700;
    color: ${({ theme }) => theme.colors.text};
    margin-bottom: 8px;
  }

  p {
    font-size: 14px;
    color: ${({ theme }) => theme.colors.textMuted};
    line-height: 1.6;
  }
`;

/* ===== Batch Floating Name Pins ===== */
export const BatchPinTag = styled.button<{ $x: number; $y: number }>`
  position: absolute;
  left: ${({ $x }) => $x}%;
  top: ${({ $y }) => $y}%;
  transform: translate(-50%, -50%);
  width: 14px;
  height: 14px;
  padding: 0;
  border-radius: 999px;
  background: rgba(96, 165, 250, 0.92);
  border: 2px solid rgba(255, 255, 255, 0.92);
  box-shadow: 0 0 0 3px rgba(16, 22, 56, 0.45), 0 4px 12px rgba(0, 0, 0, 0.4);
  cursor: pointer;
  opacity: 0.55;
  transition: transform 0.2s ease, opacity 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
  z-index: 2;

  &:hover,
  &:focus-visible {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1.25);
    background: #2563eb;
    box-shadow: 0 0 0 4px rgba(96, 165, 250, 0.45), 0 8px 20px rgba(0, 0, 0, 0.5);
    z-index: 20;
    outline: none;
  }
`;

export const BatchPinLabel = styled.span<{ $x: number; $y: number }>`
  position: absolute;
  ${({ $y }) => ($y < 22 ? "top: calc(100% + 10px);" : "bottom: calc(100% + 10px);")}
  ${({ $x }) =>
    $x < 18
      ? "left: -4px; transform: translateY(4px);"
      : $x > 82
        ? "right: -4px; transform: translateY(4px);"
        : "left: 50%; transform: translateX(-50%) translateY(4px);"}
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(16, 22, 56, 0.94);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(147, 197, 253, 0.55);
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 600;
  white-space: nowrap;
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.45);
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.18s ease, transform 0.18s ease;

  ${BatchPinTag}:hover &,
  ${BatchPinTag}:focus-visible & {
    opacity: 1;
    transform: ${({ $x }) =>
      $x < 18 || $x > 82 ? "translateY(0)" : "translateX(-50%) translateY(0)"};
  }

  small {
    font-weight: 400;
    font-size: 11px;
    color: rgba(191, 219, 254, 0.95);
  }
`;

export const BatchPhotoWrap = styled.div`
  position: relative;
  border-radius: ${({ theme }) => theme.radii.lg};
  overflow: hidden;
  box-shadow: ${({ theme }) => theme.shadows.lg};
  background: ${({ theme }) => theme.colors.navy};
  border: 1px solid ${({ theme }) => theme.colors.border};

  img {
    width: 100%;
    height: auto;
    display: block;
  }

  &:hover ${BatchPinTag}:not(:hover):not(:focus-visible) {
    opacity: 0.9;
  }
`;

export const ExtraBatchesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  margin-bottom: 48px;

  @media (max-width: 800px) {
    grid-template-columns: 1fr;
  }
`;

/* ===== Outreach Gallery ===== */
export const OutreachSection = styled.section`
  padding: ${({ theme }) => theme.layout.sectionPad};
  background: ${({ theme }) => theme.colors.navy};
  color: var(--white);
`;

export const OutreachHero = styled.figure`
  border-radius: ${({ theme }) => theme.radii.lg};
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
  margin-bottom: 16px;

  img {
    width: 100%;
    display: block;
  }
`;

export const OutreachGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;

  a {
    display: block;
    aspect-ratio: 4 / 3;
    border-radius: ${({ theme }) => theme.radii.lg};
    overflow: hidden;
    background: ${({ theme }) => theme.colors.navySoft};
  }

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.4s ease;
  }

  a:hover img {
    transform: scale(1.04);
  }

  .outreach-wide {
    grid-column: span 2;
    aspect-ratio: auto;
  }

  @media (max-width: 900px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 560px) {
    grid-template-columns: 1fr;
    .outreach-wide {
      grid-column: auto;
    }
  }
`;

/* ===== Contact ===== */
export const ContactSection = styled.section`
  padding: ${({ theme }) => theme.layout.sectionPad};
  background-color: ${({ theme }) => theme.colors.navy};
  background-image:
    linear-gradient(180deg, rgba(16, 22, 56, 0.84) 0%, rgba(20, 27, 66, 0.92) 100%),
    url('/images/theme/wave-bg.png');
  background-size: cover;
  background-position: center;
`;

export const ContactLayout = styled.div`
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: 64px;
  align-items: center;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    gap: 40px;
  }
`;

export const ContactOptions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export const ContactOption = styled.a`
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: ${({ theme }) => theme.radii.md};
  transition: all 0.2s;

  &:hover {
    background: rgba(37, 99, 235, 0.1);
    border-color: rgba(37, 99, 235, 0.35);
    transform: translateX(4px);
  }
`;

export const ContactOptionIcon = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: rgba(37, 99, 235, 0.15);
  color: #60a5fa;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

export const ContactOptionLabel = styled.div`
  font-size: 11px;
  color: rgba(147, 197, 253, 0.65);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;

export const ContactOptionVal = styled.div`
  font-size: 14.5px;
  font-weight: 600;
  color: #f0f6ff;
  margin-top: 2px;
`;

export const ContactCard = styled.div`
  background: ${({ theme }) => theme.colors.white};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: 36px;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.3);
`;

export const ContactCardHeader = styled.div`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 20px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 12px;
`;

export const ContactCardBody = styled.p`
  font-size: 14.5px;
  color: ${({ theme }) => theme.colors.textMuted};
  line-height: 1.65;
  margin-bottom: 20px;
`;

export const ContactReqList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 28px;

  li {
    font-size: 13.5px;
    color: ${({ theme }) => theme.colors.gray600};
    padding-left: 18px;
    position: relative;
  }

  li::before {
    content: '→';
    position: absolute;
    left: 0;
    color: ${({ theme }) => theme.colors.accent};
    font-weight: 700;
  }
`;

export const ContactPrimaryFull = styled.a`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 14px 24px;
  background: ${({ theme }) => theme.colors.accent};
  color: white;
  font-size: 14px;
  font-weight: 600;
  border-radius: 10px;
  transition: background 0.2s, transform 0.15s;

  &:hover {
    background: ${({ theme }) => theme.colors.accentHover};
    transform: translateY(-1px);
  }
`;
