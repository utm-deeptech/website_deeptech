import type { Metadata } from "next";
import React from "react";
import { ReceiptsClient } from "@/components/ReceiptsClient";

export const metadata: Metadata = {
  title: "Receipts and Budget — UTM DeepTech",
  description: "Receipt uploads and budget tracking for UTM DeepTech members.",
};

export default function ReceiptsPage() {
  return <ReceiptsClient />;
}
