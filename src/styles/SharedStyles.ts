"use client";

import styled from "styled-components";

export const SiteShell = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
`;

export const PageMain = styled.main<{ $subpage?: boolean }>`
  flex: 1;
  ${({ $subpage }) => ($subpage ? "padding-top: 68px;" : "")}
`;

export const WaveFramedSection = styled.section`
  padding: clamp(28px, 4.2vh, 48px) 0;
  background-color: ${({ theme }) => theme.colors.navy};
  background-image:
    linear-gradient(180deg, rgba(20, 27, 66, 0.55) 0%, rgba(20, 27, 66, 0.72) 100%),
    url('/images/theme/wave-bg.png');
  background-size: cover;
  background-position: center;
`;

export const PaperPanel = styled.div<{ $disciplines?: boolean }>`
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(circle at 18% 20%, rgba(255, 255, 255, 0.72), transparent 55%),
    radial-gradient(circle at 85% 80%, rgba(215, 222, 236, 0.65), transparent 55%),
    ${({ theme }) => theme.colors.paper};
  border-radius: ${({ theme }) => theme.radii.xl};
  padding: ${({ $disciplines }) =>
    $disciplines
      ? "clamp(32px, 4.5vh, 48px) clamp(24px, 3vw, 48px) clamp(24px, 3vh, 36px)"
      : "clamp(28px, 4vh, 44px) clamp(24px, 3vw, 48px)"};
  box-shadow: 0 28px 70px rgba(8, 12, 32, 0.45);
  border: 1px solid rgba(255, 255, 255, 0.65);
  color: ${({ theme }) => theme.colors.text};

  @media (max-width: 768px) {
    padding: 36px 22px;
    border-radius: ${({ theme }) => theme.radii.lg};
  }
`;

export const SectionLabel = styled.div<{ $light?: boolean }>`
  font-family: ${({ theme }) => theme.fonts.sans};
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${({ $light, theme }) =>
    $light ? "rgba(147, 197, 253, 0.9)" : theme.colors.accent};
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 10px;

  &::before {
    content: '';
    display: inline-block;
    width: 24px;
    height: 2px;
    background: ${({ $light, theme }) =>
      $light ? "rgba(147, 197, 253, 0.7)" : theme.colors.accent};
    border-radius: 2px;
    flex-shrink: 0;
  }
`;

export const SectionHeading = styled.h2<{ $light?: boolean }>`
  font-size: clamp(28px, 3.6vw, 44px);
  color: ${({ $light, theme }) => ($light ? "#F0F6FF" : theme.colors.text)};
  margin-bottom: 14px;
`;

export const SectionLead = styled.p<{ $light?: boolean }>`
  font-size: 16px;
  color: ${({ $light, theme }) =>
    $light ? "rgba(186, 216, 255, 0.85)" : theme.colors.textMuted};
  max-width: 620px;
  line-height: 1.65;
  margin-bottom: clamp(20px, 3vh, 34px);
`;

export const PrimaryButton = styled.button`
  padding: 9px 18px;
  background: ${({ theme }) => theme.colors.accent};
  color: white;
  border-radius: ${({ theme }) => theme.radii.sm};
  font-size: 13.5px;
  font-weight: 600;
  transition: background 0.18s;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.accentHover};
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

export const OutlineButton = styled.button`
  padding: 9px 18px;
  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.gray600};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm};
  font-size: 13.5px;
  font-weight: 500;
  transition: border-color 0.18s;

  &:hover {
    border-color: ${({ theme }) => theme.colors.gray400};
  }
`;

export const ExportButton = styled.button`
  padding: 9px 16px;
  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.text};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm};
  font-size: 13px;
  font-weight: 500;
  transition: all 0.18s;

  &:hover:not(:disabled) {
    border-color: ${({ theme }) => theme.colors.accent};
    color: ${({ theme }) => theme.colors.accent};
  }
`;

export const OutlineLightLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  border: 1px solid rgba(59, 130, 246, 0.45);
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  color: rgba(186, 216, 255, 0.9);
  transition: all 0.2s;
  background: rgba(37, 99, 235, 0.08);

  &:hover {
    color: #fff;
    border-color: rgba(96, 165, 250, 0.65);
    background: rgba(37, 99, 235, 0.18);
  }
`;

export const ShowcaseGrid = styled.div<{ $columns?: 2 | 3 }>`
  display: grid;
  grid-template-columns: repeat(${({ $columns }) => $columns || 3}, 1fr);
  gap: 28px;
  margin-top: 32px;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

export const ShowcaseCard = styled.div`
  display: flex;
  flex-direction: column;
  background: rgba(255, 255, 255, 0.55);
  border-radius: 18px;
  padding: 24px;
  border: 1px solid rgba(38, 51, 109, 0.12);

  p {
    font-size: 14.5px;
    line-height: 1.6;
    color: #1e2433;
    margin-bottom: 18px;
    flex: 1;
  }
`;

export const ShowcaseHead = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 22px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.navySoft};

  img {
    height: 44px;
    width: auto;
    object-fit: contain;
  }
`;

export const ShowcasePhoto = styled.div`
  border: 3px solid ${({ theme }) => theme.colors.navySoft};
  border-radius: 16px;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.navyMid};
  aspect-ratio: 16 / 10;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;
