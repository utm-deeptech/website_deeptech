"use client";

import { createGlobalStyle } from "styled-components";

export const GlobalStyle = createGlobalStyle`
  :root {
    --navy: ${({ theme }) => theme.colors.navy};
    --navy-mid: ${({ theme }) => theme.colors.navyMid};
    --navy-soft: ${({ theme }) => theme.colors.navySoft};
    --accent: ${({ theme }) => theme.colors.accent};
    --accent-hover: ${({ theme }) => theme.colors.accentHover};
    --accent-glow: ${({ theme }) => theme.colors.accentGlow};
    --paper: ${({ theme }) => theme.colors.paper};
    --paper-light: ${({ theme }) => theme.colors.paperLight};
    --white: ${({ theme }) => theme.colors.white};
    --gray-50: ${({ theme }) => theme.colors.gray50};
    --gray-100: ${({ theme }) => theme.colors.gray100};
    --gray-200: ${({ theme }) => theme.colors.gray200};
    --gray-300: ${({ theme }) => theme.colors.gray300};
    --gray-400: ${({ theme }) => theme.colors.gray400};
    --gray-500: ${({ theme }) => theme.colors.gray500};
    --gray-600: ${({ theme }) => theme.colors.gray600};
    --gray-800: ${({ theme }) => theme.colors.gray800};
    --text: ${({ theme }) => theme.colors.text};
    --text-muted: ${({ theme }) => theme.colors.textMuted};
    --border: ${({ theme }) => theme.colors.border};
    --radius: ${({ theme }) => theme.radii.md};
    --radius-lg: 24px;
    --shadow-sm: ${({ theme }) => theme.shadows.sm};
    --shadow: ${({ theme }) => theme.shadows.md};
    --shadow-lg: ${({ theme }) => theme.shadows.lg};
    --section-pad: ${({ theme }) => theme.layout.sectionPad};
    --container: ${({ theme }) => theme.layout.container};
  }

  *, *::before, *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  html {
    scroll-behavior: smooth;
    scroll-padding-top: 68px;
    -webkit-text-size-adjust: 100%;
  }

  body {
    font-family: ${({ theme }) => theme.fonts.sans};
    background: var(--white);
    color: var(--text);
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    overflow-x: hidden;
  }

  img {
    max-width: 100%;
    height: auto;
    display: block;
  }

  a {
    text-decoration: none;
    color: inherit;
  }

  button {
    font-family: inherit;
    cursor: pointer;
    border: none;
    background: none;
  }

  ul {
    list-style: none;
  }

  h1, h2, h3, h4 {
    font-family: ${({ theme }) => theme.fonts.heading};
    font-weight: 700;
    line-height: 1.15;
    letter-spacing: -0.02em;
  }

  .hidden {
    display: none !important;
  }

  .container {
    max-width: var(--container);
    margin: 0 auto;
    padding: 0 32px;
  }

  @media (max-width: 640px) {
    .container {
      padding: 0 20px;
    }
  }

  .reveal {
    opacity: 0;
    transform: translateY(28px);
    transition: opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1),
                transform 0.65s cubic-bezier(0.16, 1, 0.3, 1);
  }

  .reveal.delay-1 { transition-delay: 0.1s; }
  .reveal.delay-2 { transition-delay: 0.2s; }
  .reveal.delay-3 { transition-delay: 0.3s; }
  .reveal.delay-4 { transition-delay: 0.4s; }

  .reveal.revealed {
    opacity: 1;
    transform: none;
  }

  .animate-up {
    opacity: 0;
    transform: translateY(24px);
    animation: fadeUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }

  .delay-1 { animation-delay: 0.15s; }
  .delay-2 { animation-delay: 0.3s; }
  .delay-3 { animation-delay: 0.45s; }
  .delay-4 { animation-delay: 0.6s; }

  @keyframes fadeUp {
    to {
      opacity: 1;
      transform: none;
    }
  }
`;
