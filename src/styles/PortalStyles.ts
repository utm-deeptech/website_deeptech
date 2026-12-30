"use client";

import styled from "styled-components";

export const PortalSection = styled.section`
  padding: ${({ theme }) => theme.layout.sectionPad};
  background: ${({ theme }) => theme.colors.white};
`;

export const PortalToolbar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 12px;
`;

export const DeptTabs = styled.div`
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
`;

export const DeptTab = styled.button<{ $active?: boolean }>`
  padding: 8px 18px;
  border: 1px solid
    ${({ $active, theme }) =>
      $active ? theme.colors.accent : theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ $active, theme }) =>
    $active ? theme.colors.accent : theme.colors.white};
  font-size: 13.5px;
  color: ${({ $active, theme }) =>
    $active ? "white" : theme.colors.gray600};
  font-weight: 500;
  transition: all 0.18s;

  &:hover {
    border-color: ${({ theme }) => theme.colors.accent};
    color: ${({ $active, theme }) =>
      $active ? "white" : theme.colors.accent};
  }
`;

export const ToolbarActions = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
`;

export const PortalFilters = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 24px;

  select {
    padding: 8px 12px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radii.sm};
    background: ${({ theme }) => theme.colors.white};
    font-size: 13.5px;
    color: ${({ theme }) => theme.colors.text};
    font-family: inherit;
    cursor: pointer;

    &:focus {
      outline: none;
      border-color: ${({ theme }) => theme.colors.accent};
    }
  }
`;

export const SearchInput = styled.input`
  flex: 1 1 220px;
  min-width: 180px;
  padding: 8px 14px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ theme }) => theme.colors.white};
  font-size: 13.5px;
  color: ${({ theme }) => theme.colors.text};
  font-family: inherit;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.accent};
  }
`;

export const ArchivedLabel = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.gray600};
  cursor: pointer;
  user-select: none;
`;

export const ViewToggle = styled.div`
  display: inline-flex;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm};
  overflow: hidden;
  margin-left: auto;

  button {
    padding: 7px 14px;
    font-size: 13px;
    font-weight: 500;
    color: ${({ theme }) => theme.colors.gray600};
    background: ${({ theme }) => theme.colors.white};
    border-right: 1px solid ${({ theme }) => theme.colors.border};
    transition: background 0.15s, color 0.15s;

    &:last-child {
      border-right: none;
    }

    &.active {
      background: ${({ theme }) => theme.colors.accent};
      color: #fff;
    }
  }
`;

export const PortalGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
`;

export const LoadingBox = styled.div`
  grid-column: 1 / -1;
  text-align: center;
  padding: 56px 20px;
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 15px;
`;

export const LockedCard = styled.div`
  grid-column: 1 / -1;
  text-align: center;
  padding: 64px 24px;
  color: ${({ theme }) => theme.colors.textMuted};

  svg {
    width: 44px;
    height: 44px;
    color: ${({ theme }) => theme.colors.accent};
    margin: 0 auto 16px;
    opacity: 0.7;
  }

  h3 {
    font-size: 20px;
    color: ${({ theme }) => theme.colors.text};
    margin-bottom: 8px;
  }

  p {
    font-size: 14.5px;
    margin-bottom: 24px;
  }
`;

export const LockedHint = styled.p`
  margin: 14px 0 0;
  font-size: 12.5px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const PortalCard = styled.div<{ $archived?: boolean }>`
  background: ${({ theme }) => theme.colors.gray50};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: box-shadow 0.2s, border-color 0.2s;
  ${({ $archived }) => ($archived ? "opacity: 0.7;" : "")}

  &:hover {
    border-color: ${({ theme }) => theme.colors.gray300};
    box-shadow: ${({ theme }) => theme.shadows.md};
  }
`;

export const PortalCardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
`;

export const PortalItemName = styled.div`
  font-size: 15.5px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
`;

export const StatusBadge = styled.span<{ $variant: "ok" | "low" | "out" }>`
  font-size: 11px;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: 99px;
  white-space: nowrap;
  background: ${({ $variant }) =>
    $variant === "ok"
      ? "#dcfce7"
      : $variant === "low"
        ? "#fef9c3"
        : "#fee2e2"};
  color: ${({ $variant }) =>
    $variant === "ok"
      ? "#15803d"
      : $variant === "low"
        ? "#a16207"
        : "#b91c1c"};
`;

export const PortalDept = styled.div`
  font-size: 12.5px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const PortalLoc = styled.div<{ $unset?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: ${({ $unset, theme }) =>
    $unset ? theme.colors.gray400 : theme.colors.text};
  font-weight: ${({ $unset }) => ($unset ? 400 : 500)};
  font-style: ${({ $unset }) => ($unset ? "italic" : "normal")};

  svg {
    color: ${({ $unset, theme }) =>
      $unset ? theme.colors.gray400 : theme.colors.accent};
    flex-shrink: 0;
  }
`;

export const PortalNotes = styled.div`
  font-size: 12.5px;
  color: ${({ theme }) => theme.colors.textMuted};
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

export const PortalQty = styled.div`
  font-size: 13.5px;
  color: ${({ theme }) => theme.colors.gray600};

  span {
    font-weight: 700;
    font-size: 16px;
    color: ${({ theme }) => theme.colors.text};
  }
`;

export const PortalEditor = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textMuted};
  line-height: 1.5;

  span {
    color: ${({ theme }) => theme.colors.text};
    font-weight: 500;
  }
`;

export const PortalActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: auto;
  padding-top: 10px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};

  button {
    font-size: 12px;
    padding: 5px 11px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 6px;
    background: ${({ theme }) => theme.colors.white};
    color: ${({ theme }) => theme.colors.gray600};
    transition: all 0.15s;

    &:hover {
      border-color: ${({ theme }) => theme.colors.accent};
      color: ${({ theme }) => theme.colors.accent};
    }

    &.btn-take {
      border-color: rgba(37, 99, 235, 0.35);
      color: ${({ theme }) => theme.colors.accent};
      font-weight: 600;
      &:hover {
        background: ${({ theme }) => theme.colors.accent};
        color: #fff;
      }
    }

    &.btn-danger {
      color: #dc2626;
      &:hover {
        border-color: #dc2626;
        background: #fef2f2;
      }
    }
  }
`;

export const PortalTableWrap = styled.div`
  overflow-x: auto;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.white};
`;

export const PortalTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 13.5px;

  th {
    text-align: left;
    padding: 11px 14px;
    background: ${({ theme }) => theme.colors.gray50};
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    font-size: 11.5px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: ${({ theme }) => theme.colors.textMuted};
    white-space: nowrap;
  }

  td {
    padding: 12px 14px;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    vertical-align: middle;
  }

  tr:last-child td {
    border-bottom: none;
  }

  tr:hover td {
    background: ${({ theme }) => theme.colors.gray50};
  }
`;

export const TableSub = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textMuted};
  margin-top: 2px;
`;

export const TableMuted = styled.span`
  color: ${({ theme }) => theme.colors.gray400};
  font-style: italic;
`;

export const TableNum = styled.td`
  font-weight: 700;
  font-variant-numeric: tabular-nums;
`;

export const TableRowActions = styled.div`
  display: flex;
  gap: 6px;
  justify-content: flex-end;
  white-space: nowrap;

  button {
    font-size: 12px;
    padding: 5px 10px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 6px;
    background: ${({ theme }) => theme.colors.white};
    color: ${({ theme }) => theme.colors.gray600};

    &:hover {
      border-color: ${({ theme }) => theme.colors.accent};
      color: ${({ theme }) => theme.colors.accent};
    }

    &.btn-take {
      border-color: rgba(37, 99, 235, 0.35);
      color: ${({ theme }) => theme.colors.accent};
      font-weight: 600;
      &:hover {
        background: ${({ theme }) => theme.colors.accent};
        color: #fff;
      }
    }

    &.btn-danger {
      color: #dc2626;
      &:hover {
        border-color: #dc2626;
        background: #fef2f2;
      }
    }
  }
`;

/* ===== Modals ===== */
export const ModalBackdrop = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(10, 15, 30, 0.65);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 200;
`;

export const ModalBox = styled.div<{ $wide?: boolean; $full?: boolean }>`
  background: ${({ theme }) => theme.colors.white};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: 32px;
  width: 100%;
  max-width: ${({ $full, $wide }) =>
    $full ? "1180px" : $wide ? "680px" : "440px"};
  max-height: 92vh;
  overflow-y: auto;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.25);

  @media (max-width: 640px) {
    padding: 20px;
  }

  h3 {
    font-size: 20px;
    margin-bottom: 18px;
    color: ${({ theme }) => theme.colors.text};
  }

  label {
    display: block;
    font-size: 12.5px;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.gray600};
    margin: 14px 0 6px;
  }

  input[type="text"],
  input[type="email"],
  input[type="number"],
  select,
  textarea {
    width: 100%;
    padding: 9px 12px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radii.sm};
    font-size: 14px;
    font-family: inherit;
    color: ${({ theme }) => theme.colors.text};

    &:focus {
      outline: none;
      border-color: ${({ theme }) => theme.colors.accent};
    }
  }
`;

export const ModalRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

export const TwoColModalGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(300px, 1fr);
  gap: 24px;
  align-items: start;

  @media (max-width: 820px) {
    grid-template-columns: 1fr;
    gap: 18px;
  }
`;

export const ModalActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 22px;
`;

export const HistoryItemName = styled.div`
  font-size: 15px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.accent};
  margin-bottom: 12px;
`;

export const MoveCurrent = styled.div`
  font-size: 13.5px;
  color: ${({ theme }) => theme.colors.textMuted};
  margin-bottom: 14px;
`;

export const HistoryHeading = styled.h4`
  font-size: 13px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: ${({ theme }) => theme.colors.textMuted};
  margin: 22px 0 10px;
`;

export const HistoryList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 240px;
  overflow-y: auto;
`;

export const HistoryRow = styled.div`
  background: ${({ theme }) => theme.colors.gray50};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: 10px 12px;
  font-size: 13px;
`;

export const HistoryRowTop = styled.div`
  display: flex;
  justify-content: space-between;
  font-weight: 600;
`;

export const HistoryQty = styled.span<{ $up?: boolean }>`
  color: ${({ $up }) => ($up ? "#16a34a" : "#dc2626")};
`;

export const HistoryMeta = styled.div`
  font-size: 11.5px;
  color: ${({ theme }) => theme.colors.gray400};
  margin-top: 2px;
`;

export const HistoryNote = styled.div`
  font-size: 12.5px;
  color: ${({ theme }) => theme.colors.gray600};
  margin-top: 4px;
  font-style: italic;
`;

export const HistoryEmpty = styled.div`
  color: ${({ theme }) => theme.colors.gray400};
  font-size: 13.5px;
  text-align: center;
  padding: 20px;
`;

export const ImportGuideHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 18px;

  h3 {
    margin: 0;
  }
`;

export const ImportGuideIcon = styled.div`
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: rgba(37, 99, 235, 0.08);
  color: ${({ theme }) => theme.colors.accent};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  svg {
    width: 22px;
    height: 22px;
  }
`;

export const ImportGuideSub = styled.p`
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textMuted};
  margin-top: 2px;
`;

export const ImportGuideColumns = styled.div`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 16px;
`;

export const ImportColRow = styled.div<{ $header?: boolean }>`
  display: grid;
  grid-template-columns: 110px 70px 80px 1fr;
  gap: 8px;
  padding: 9px 14px;
  font-size: 13px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  align-items: center;

  &:last-child {
    border-bottom: none;
  }

  ${({ $header, theme }) =>
    $header
      ? `
    background: ${theme.colors.gray50};
    font-weight: 600;
    font-size: 11.5px;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: ${theme.colors.textMuted};
  `
      : ""}
`;

export const ImportTableWrap = styled.div`
  overflow-x: auto;
  max-height: 240px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
`;

export const ImportTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;

  th {
    background: ${({ theme }) => theme.colors.gray50};
    padding: 8px 12px;
    text-align: left;
    font-weight: 600;
    font-size: 12px;
    color: ${({ theme }) => theme.colors.gray600};
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  }

  td {
    padding: 8px 12px;
    border-bottom: 1px solid ${({ theme }) => theme.colors.gray100};
    color: ${({ theme }) => theme.colors.text};
  }
`;

export const ImportProblems = styled.span`
  display: inline-block;
  margin-top: 8px;
  color: #b91c1c;
  line-height: 1.5;
`;
