"use client";

import styled from "styled-components";
import Link from "next/link";

export const NavBar = styled.nav<{ $scrolled?: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    transition: background 0.3s ease, box-shadow 0.3s ease;
    ${({ $scrolled }) =>
      $scrolled
        ? `
      background: rgba(20, 27, 66, 0.96);
      -webkit-backdrop-filter: blur(16px);
      backdrop-filter: blur(16px);
      box-shadow: 0 1px 0 rgba(255, 255, 255, 0.08);
    `
        : ""}
  }
`;

export const NavInner = styled.div`
  max-width: ${({ theme }) => theme.layout.navContainer};
  margin: 0 auto;
  padding: 0 24px;
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;

  @media (max-width: 768px) {
    padding: 0 20px;
  }
`;

export const NavBrand = styled(Link)`
  flex-shrink: 0;
`;

export const NavLogo = styled.img`
  height: 44px;
  width: auto;
  filter: brightness(0) invert(1);
  opacity: 0.95;
`;

export const NavToggle = styled.button`
  display: none;
  flex-direction: column;
  gap: 5px;
  padding: 4px;

  span {
    display: block;
    width: 22px;
    height: 2px;
    background: rgba(255, 255, 255, 0.85);
    border-radius: 2px;
    transition: transform 0.25s ease, opacity 0.25s ease;
  }

  &[aria-expanded="true"] span:nth-child(1) {
    transform: translateY(7px) rotate(45deg);
  }
  &[aria-expanded="true"] span:nth-child(2) {
    opacity: 0;
  }
  &[aria-expanded="true"] span:nth-child(3) {
    transform: translateY(-7px) rotate(-45deg);
  }

  @media (max-width: 768px) {
    display: flex;
  }
`;

export const NavMenu = styled.div<{ $open?: boolean }>`
  display: flex;
  align-items: center;
  gap: 28px;
  flex: 1;
  justify-content: flex-end;

  @media (max-width: 768px) {
    position: fixed;
    top: 68px;
    left: 0;
    right: 0;
    background: rgba(10, 15, 30, 0.98);
    backdrop-filter: blur(20px);
    flex-direction: column;
    align-items: stretch;
    padding: 20px 24px 28px;
    gap: 20px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    transform: ${({ $open }) => ($open ? "translateY(0)" : "translateY(-110%)")};
    opacity: ${({ $open }) => ($open ? 1 : 0)};
    pointer-events: ${({ $open }) => ($open ? "all" : "none")};
    transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s ease;
  }
`;

export const NavLinks = styled.div`
  display: flex;
  align-items: center;
  gap: 24px;

  a {
    white-space: nowrap;
    font-size: 14px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.72);
    transition: color 0.2s;
    letter-spacing: 0.01em;
    position: relative;

    &::after {
      content: '';
      position: absolute;
      bottom: -4px;
      left: 0;
      width: 0;
      height: 1.5px;
      background: ${({ theme }) => theme.colors.accent};
      transition: width 0.25s ease;
    }

    &:hover {
      color: #fff;
    }

    &:hover::after {
      width: 100%;
    }

    &.active {
      color: #93c5fd;
    }
  }

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;

    a {
      font-size: 16px;
      padding: 10px 0;
      width: 100%;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    }
  }
`;

export const NavActions = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;

  @media (max-width: 768px) {
    flex-direction: row;
    flex-wrap: wrap;
  }
`;

export const UserInfoBadge = styled.span`
  font-size: 13px;
  font-weight: 500;
  color: rgba(186, 216, 255, 0.9);
  padding: 5px 10px;
  background: rgba(37, 99, 235, 0.12);
  border: 1px solid rgba(37, 99, 235, 0.25);
  border-radius: 6px;
`;

export const NavLoginBtn = styled.button`
  font-size: 13px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.8);
  padding: 7px 14px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  transition: all 0.2s;
  white-space: nowrap;

  &:hover {
    color: #fff;
    border-color: rgba(255, 255, 255, 0.35);
    background: rgba(255, 255, 255, 0.06);
  }
`;

export const NavCtaLink = styled(Link)`
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  background: ${({ theme }) => theme.colors.accent};
  padding: 8px 18px;
  border-radius: 8px;
  transition: background 0.2s, transform 0.15s;
  white-space: nowrap;

  &:hover {
    background: ${({ theme }) => theme.colors.accentHover};
    transform: translateY(-1px);
  }
`;

export const FooterWrapper = styled.footer`
  background-color: ${({ theme }) => theme.colors.navy};
  background-image:
    linear-gradient(180deg, rgba(16, 22, 56, 0.84) 0%, rgba(20, 27, 66, 0.92) 100%),
    url('/images/theme/wave-bg.png');
  background-size: cover;
  background-position: center;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
  padding: 64px 0 36px;
  color: rgba(255, 255, 255, 0.65);
`;

export const FooterTop = styled.div`
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 64px;
  padding-bottom: 48px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  margin-bottom: 32px;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    gap: 40px;
  }
`;

export const FooterLogo = styled.img`
  height: 40px;
  width: auto;
  filter: brightness(0) invert(1);
  opacity: 0.9;
  margin-bottom: 16px;
`;

export const FooterTagline = styled.p`
  font-size: 13.5px;
  line-height: 1.6;
  color: rgba(186, 216, 255, 0.72);
  margin-bottom: 24px;
`;

export const FooterSocial = styled.div`
  display: flex;
  gap: 10px;
`;

export const SocialLink = styled.a`
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.55);
  transition: all 0.2s;

  svg {
    width: 15px;
    height: 15px;
  }

  &:hover {
    color: #fff;
    background: rgba(37, 99, 235, 0.2);
    border-color: rgba(37, 99, 235, 0.4);
  }
`;

export const FooterLinks = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 32px;

  @media (max-width: 580px) {
    grid-template-columns: 1fr 1fr;
  }
`;

export const FooterCol = styled.div`
  h4 {
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.4);
    margin-bottom: 16px;
    font-family: ${({ theme }) => theme.fonts.sans};
  }

  ul {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  li a,
  li span {
    font-size: 13.5px;
    color: rgba(186, 216, 255, 0.72);
    transition: color 0.2s;
  }

  li a:hover {
    color: #fff;
  }
`;

export const FooterBottom = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
`;

export const FooterCopy = styled.div`
  font-size: 12.5px;
  color: rgba(147, 197, 253, 0.5);
`;

export const FooterStats = styled.div`
  display: flex;
  gap: 16px;
`;

export const StatCellMini = styled.div`
  font-size: 12.5px;
  color: rgba(147, 197, 253, 0.7);
  background: rgba(37, 99, 235, 0.1);
  border: 1px solid rgba(37, 99, 235, 0.25);
  padding: 5px 12px;
  border-radius: 6px;

  span {
    font-weight: 600;
    color: #fff;
  }
`;
