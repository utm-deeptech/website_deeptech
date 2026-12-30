import type { Metadata } from "next";
import React from "react";
import { AdminClient } from "@/components/AdminClient";

export const metadata: Metadata = {
  title: "Admin Content Manager — UTM DeepTech",
  description:
    "Manage events, recruitment announcements, research papers, and sponsors for UTM DeepTech.",
};

export default function AdminPage() {
  return <AdminClient />;
}
