import type { Metadata } from "next";
import React from "react";
import { InventoryClient } from "@/components/InventoryClient";

export const metadata: Metadata = {
  title: "Club Inventory — UTM DeepTech",
  description:
    "Department-tracked hardware and robotics inventory for UTM DeepTech members.",
};

export default function InventoryPage() {
  return <InventoryClient />;
}
