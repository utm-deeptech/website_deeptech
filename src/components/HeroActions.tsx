"use client";

import React from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import {
  HeroCtas,
  HeroOutlineCta,
  HeroPrimaryCta,
} from "@/styles/HomeStyles";

export function HeroActions() {
  const { user } = useAuth();

  return (
    <HeroCtas className="animate-up delay-3">
      <HeroPrimaryCta href="#research">
        Explore Our Work
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </HeroPrimaryCta>
      {user && (
        <Link href="/inventory">
          <HeroOutlineCta as="span">View Inventory</HeroOutlineCta>
        </Link>
      )}
      <HeroOutlineCta href="#announcements">Get Involved</HeroOutlineCta>
    </HeroCtas>
  );
}
