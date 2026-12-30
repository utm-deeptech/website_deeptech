import type { Metadata } from "next";
import React from "react";
import { AboutView } from "@/components/AboutView";

export const metadata: Metadata = {
  title: "About Us — UTM DeepTech",
  description:
    "The story, founding batch, leadership, vision, and mission behind UTM DeepTech, established in 2025 at Universiti Teknologi Malaysia.",
};

export default function AboutPage() {
  return <AboutView />;
}
