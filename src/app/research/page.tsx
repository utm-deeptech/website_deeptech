import type { Metadata } from "next";
import React from "react";
import { PapersSection } from "@/components/PapersSection";

export const metadata: Metadata = {
  title: "Research Papers — UTM DeepTech",
  description:
    "Published papers and technical reports from UTM DeepTech's underwater robotics research.",
};

export default function ResearchPage() {
  return <PapersSection />;
}
