import type { Metadata } from "next";
import React from "react";
import { ProgramsSection } from "@/components/ProgramsSection";
import { OutreachSection } from "@/components/OutreachSection";

export const metadata: Metadata = {
  title: "Training Programs & Outreach — UTM DeepTech",
  description:
    "Hands-on workshops and RoboCup Malaysia Open outreach highlights from UTM DeepTech.",
};

export default function ProgramsPage() {
  return (
    <>
      <ProgramsSection />
      <OutreachSection />
    </>
  );
}
