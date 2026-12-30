"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { PageMain, SiteShell } from "@/styles/SharedStyles";

export function PageShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const childArray = React.Children.toArray(children);
  const navbar = childArray[0];
  const content = childArray[1];
  const footer = childArray[2];

  return (
    <SiteShell>
      {navbar}
      <PageMain $subpage={!isHome}>{content}</PageMain>
      {footer}
    </SiteShell>
  );
}
