"use client";

import styled from "styled-components";

export const ReceiptsBody = styled.div`
  h3 { font-size: 21px; margin: 32px 0 14px; }
  label { display: block; font-size: 13.5px; font-weight: 600; color: ${({ theme }) => theme.colors.gray600}; }
  input, select, textarea {
    width: 100%; min-height: 44px; margin-top: 5px; padding: 9px 12px; font: 400 16px ${({ theme }) => theme.fonts.sans};
    color: ${({ theme }) => theme.colors.text}; background: ${({ theme }) => theme.colors.white};
    border: 1px solid ${({ theme }) => theme.colors.gray300}; border-radius: ${({ theme }) => theme.radii.sm};
  }
  input.unsure { border-color: #ca8a04; background: #fffdf0; }
  button { min-height: 44px; font-size: 14.5px; }
  :focus-visible { outline: 3px solid #93c5fd; outline-offset: 2px; }
  input[type="file"] { display: none; }
  .no { color: #b91c1c; }
  .big { font-size: 22px; font-weight: 600; }
  .muted { font-size: 14px; color: ${({ theme }) => theme.colors.textMuted}; }
  .row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
  .stack > * + * { margin-top: 14px; }

  .cols { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 36px; align-items: start; }
  .drop {
    display: grid; place-items: center; min-height: 260px; padding: 18px; text-align: center; border-radius: ${({ theme }) => theme.radii.lg};
    border: 2px dashed ${({ theme }) => theme.colors.gray400}; background: ${({ theme }) => theme.colors.paperLight};
  }
  .drop img { max-height: 430px; border-radius: 6px; box-shadow: ${({ theme }) => theme.shadows.md}; }
  .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
  .full { grid-column: 1 / -1; }
  .item { display: grid; grid-template-columns: minmax(0, 1fr) 62px 98px 44px; gap: 8px; margin-top: 6px; }
  .item input { margin: 0; }
  .item button { padding: 0; }
  .help { padding: 28px; border-radius: ${({ theme }) => theme.radii.lg}; background: ${({ theme }) => theme.colors.paperLight}; }
  .help h3 { margin: 0 0 10px; }
  .help li { margin-top: 8px; }

  .flag { padding: 10px 14px; border-radius: 8px; font-size: 14.5px; background: #fef9c3; color: #854d0e; }
  .flag.bad { background: #fee2e2; color: #b91c1c; }
  .flag.ok { background: #dcfce7; color: #15803d; }

  .figs { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 16px; margin-bottom: 26px; padding: 22px 24px; color: #fff; border-radius: ${({ theme }) => theme.radii.lg}; background: ${({ theme }) => theme.colors.navy}; }
  .figs b { display: block; font: 700 clamp(17px, 2vw, 26px) / 1.2 ${({ theme }) => theme.fonts.heading}; white-space: nowrap; }
  .figs span { font-size: 13.5px; color: #cfdcf7; }

  .card {
    display: grid; grid-template-columns: 56px minmax(0, 1fr) auto; gap: 14px; align-items: center; width: 100%; margin-top: 10px; padding: 12px; text-align: left;
    border: 1px solid ${({ theme }) => theme.colors.border}; border-radius: ${({ theme }) => theme.radii.md}; background: ${({ theme }) => theme.colors.white}; color: inherit;
  }
  .card:hover { border-color: ${({ theme }) => theme.colors.accent}; }
  .card b { overflow-wrap: anywhere; }
  .thumb { width: 56px; height: 64px; border-radius: 6px; object-fit: cover; background: ${({ theme }) => theme.colors.paper}; }
  .amt { text-align: right; font: 600 17px ${({ theme }) => theme.fonts.heading}; white-space: nowrap; }
  .tag { display: inline-block; padding: 2px 10px; border-radius: 99px; font: 600 12.5px ${({ theme }) => theme.fonts.sans}; background: #fef9c3; color: #854d0e; }
  .tag.approved { background: #dcfce7; color: #15803d; }
  .tag.rejected { background: #fee2e2; color: #b91c1c; }
  .none { margin-top: 10px; padding: 36px; text-align: center; border-radius: ${({ theme }) => theme.radii.md}; background: ${({ theme }) => theme.colors.paperLight}; color: ${({ theme }) => theme.colors.textMuted}; }

  dialog { width: min(900px, 94vw); max-height: 92vh; margin: auto; padding: 24px; border: 0; border-radius: ${({ theme }) => theme.radii.lg}; color: inherit; overflow-y: auto; }
  dialog::backdrop { background: rgba(10, 15, 30, 0.65); }
  dialog h3 { margin: 0; overflow-wrap: anywhere; }
  dialog .photo { width: 100%; max-height: 68vh; object-fit: contain; border-radius: 8px; background: ${({ theme }) => theme.colors.paperLight}; }
  dl { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 6px 16px; font-size: 14.5px; }
  dt { color: ${({ theme }) => theme.colors.textMuted}; }
  dd { overflow-wrap: anywhere; }

  table { width: 100%; border-collapse: collapse; font-size: 14.5px; }
  th { text-align: left; font-size: 13.5px; color: ${({ theme }) => theme.colors.textMuted}; }
  th, td { padding: 10px 8px; border-bottom: 1px solid ${({ theme }) => theme.colors.border}; vertical-align: top; }
  .n { text-align: right; white-space: nowrap; }
  .nw { white-space: nowrap; }
  .filters { display: grid; grid-template-columns: repeat(3, minmax(0, 220px)); gap: 14px; }

  .tools { display: flex; flex-wrap: wrap; gap: 12px; align-items: end; margin-bottom: 20px; }
  .tools label { width: 150px; }
  .tools label.money { width: 190px; }
  .tools > button { margin-left: auto; }
  .projects { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 290px), 1fr)); gap: 18px; }
  .project {
    display: flex; flex-direction: column; gap: 8px; width: 100%; padding: 20px; text-align: left; color: inherit;
    border: 1px solid ${({ theme }) => theme.colors.border}; border-radius: ${({ theme }) => theme.radii.md}; background: ${({ theme }) => theme.colors.white};
  }
  .project:hover { border-color: ${({ theme }) => theme.colors.accent}; }
  .project.add { align-items: center; justify-content: center; min-height: 150px; text-align: center; background: ${({ theme }) => theme.colors.paperLight}; }
  .project.add b { color: ${({ theme }) => theme.colors.accentHover}; font-size: 16px; }
  .between { display: flex; justify-content: space-between; gap: 12px; align-items: center; }
  .project .between b { font: 700 18px / 1.3 ${({ theme }) => theme.fonts.heading}; overflow-wrap: anywhere; }
  .project .left { font: 700 25px / 1.2 ${({ theme }) => theme.fonts.heading}; }
  .tag { white-space: nowrap; }
  .tag.active { background: #dcfce7; color: #15803d; }
  .tag.over { background: #fee2e2; color: #b91c1c; }
  .tag.closed { background: ${({ theme }) => theme.colors.paper}; color: ${({ theme }) => theme.colors.textMuted}; }
  .meter { display: block; height: 10px; overflow: hidden; border-radius: 5px; background: ${({ theme }) => theme.colors.paper}; }
  .meter i { display: block; height: 100%; border-radius: 5px; background: ${({ theme }) => theme.colors.accent}; }
  .meter i.near { background: #ca8a04; }
  .meter i.over { background: #b91c1c; }
  .mini { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
  .mini div { padding: 12px; border-radius: ${({ theme }) => theme.radii.md}; background: ${({ theme }) => theme.colors.paperLight}; }
  .mini b { display: block; font: 700 17px / 1.3 ${({ theme }) => theme.fonts.heading}; }
  .mini span { font-size: 13px; color: ${({ theme }) => theme.colors.textMuted}; }
  .cat { display: grid; grid-template-columns: 150px minmax(0, 1fr) auto; gap: 12px; align-items: center; margin-top: 8px; font-size: 14.5px; }
  .line { display: grid; grid-template-columns: 92px minmax(0, 1fr) auto; gap: 12px; width: 100%; padding: 11px 0; text-align: left; color: inherit; background: none; border: 0; border-bottom: 1px solid ${({ theme }) => theme.colors.border}; }

  .pair { padding: 9px 0; font-size: 14.5px; border-bottom: 1px solid ${({ theme }) => theme.colors.border}; }
  .pair button, .promise button { min-height: 36px; padding: 4px 12px; }
  .deals { border: 1px solid ${({ theme }) => theme.colors.border}; border-radius: ${({ theme }) => theme.radii.md}; overflow: hidden; }
  .deals th { background: ${({ theme }) => theme.colors.paperLight}; }
  .deals th, .deals td { padding: 13px 14px; vertical-align: middle; }
  .deals tbody tr { cursor: pointer; }
  .deals tbody tr:hover { background: ${({ theme }) => theme.colors.gray50}; }
  .deals tr:last-child td { border-bottom: 0; }
  .deals td button { min-height: 0; padding: 0; text-align: left; font-weight: 600; font-size: 15px; color: inherit; background: none; border: 0; overflow-wrap: anywhere; }
  .deals .late { color: #b91c1c; }
  .promise { display: grid; grid-template-columns: minmax(0, 1fr) 160px 44px; gap: 8px; margin-top: 8px; }
  .promise input { margin: 0; }
  .promise button { min-height: 44px; padding: 0; }
  label.tick { display: flex; gap: 10px; align-items: center; min-height: 44px; font-size: 15px; font-weight: 400; color: inherit; }
  label.tick input { flex: none; width: 20px; min-height: 20px; height: 20px; margin: 0; accent-color: ${({ theme }) => theme.colors.accent}; }
  .ask { padding: 16px; border-radius: ${({ theme }) => theme.radii.md}; background: ${({ theme }) => theme.colors.paperLight}; }
  .pay { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)) auto; gap: 10px; align-items: end; }

  .toast { position: fixed; left: 50%; bottom: 20px; z-index: 300; max-width: 92vw; padding: 12px 20px; transform: translateX(-50%); border-radius: 10px; background: ${({ theme }) => theme.colors.navy}; color: #fff; box-shadow: ${({ theme }) => theme.shadows.lg}; }

  @media (max-width: 800px) {
    .deals { border: 0; border-radius: 0; overflow: visible; }
    .deals table, .deals tbody { display: block; }
    .deals thead { display: none; }
    .deals tbody tr { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 14px; margin-bottom: 12px; padding: 16px; border: 1px solid ${({ theme }) => theme.colors.border}; border-radius: ${({ theme }) => theme.radii.md}; }
    .deals td { padding: 0; border: 0; text-align: left; overflow-wrap: anywhere; }
    .deals td::before { content: attr(data-label); display: block; font-size: 12.5px; color: ${({ theme }) => theme.colors.textMuted}; }
    .deals td:first-child::before, .deals td.state::before { content: none; }
    .deals td.state { order: -1; text-align: right; }
    .deals td:first-child { order: -2; }
    .cols { grid-template-columns: minmax(0, 1fr); gap: 22px; }
    .drop { min-height: 180px; }
    .figs { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 560px) {
    .filters { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .promise { grid-template-columns: minmax(0, 1fr) 44px; }
    .promise input:first-child { grid-column: 1 / -1; }
    .pay { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .pay button { grid-column: 1 / -1; }
    .mini { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .cat { grid-template-columns: 100px minmax(0, 1fr) auto; }
    .tools label { width: calc(50% - 6px); }
    .tools label.money { width: 100%; }
    .figs div:first-child { grid-column: 1 / -1; }
    .tools > button { width: 100%; }
    .hm { display: none; }
    .item { grid-template-columns: minmax(0, 1fr) 50px 82px 40px; }
    dialog { padding: 18px; }
  }
`;
