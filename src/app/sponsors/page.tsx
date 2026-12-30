import type { Metadata } from "next";
import React from "react";
import { SponsorsSection } from "@/components/SponsorsSection";
import { ContactSection } from "@/components/ContactSection";

export const metadata: Metadata = {
  title: "Sponsors & Contact — UTM DeepTech",
  description:
    "Industry partners backing UTM DeepTech and how to collaborate or sponsor our underwater robotics team.",
};

export default function SponsorsPage() {
  return (
    <>
      <SponsorsSection />
      <ContactSection />
    </>
  );
}
