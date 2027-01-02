"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  NavActions,
  NavBar,
  NavBrand,
  NavCtaLink,
  NavInner,
  NavLinks,
  NavLoginBtn,
  NavLogo,
  NavMenu,
  NavToggle,
  UserInfoBadge,
} from "@/styles/NavFooterStyles";

function getFirstName(displayName: string | null, email: string | null) {
  const name = displayName || email?.split("@")[0] || "";
  return name.trim().split(/\s+/)[0];
}

export function Navbar() {
  const pathname = usePathname();
  const { user, role, signIn, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isHome = pathname === "/";
  const navScrolled = !isHome || scrolled;
  const closeMenu = () => setMobileOpen(false);

  return (
    <NavBar $scrolled={navScrolled} id="main-nav">
      <NavInner>
        <NavBrand href="/" onClick={closeMenu}>
          <NavLogo src="/images/main_logo.png" alt="UTM DeepTech" />
        </NavBrand>

        <NavToggle
          id="nav-toggle"
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </NavToggle>

        <NavMenu $open={mobileOpen} id="nav-menu">
          <NavLinks>
            <Link
              href="/about"
              className={pathname?.startsWith("/about") ? "active" : ""}
              onClick={closeMenu}
            >
              About
            </Link>
            <Link
              href="/programs"
              className={pathname?.startsWith("/programs") ? "active" : ""}
              onClick={closeMenu}
            >
              Programs
            </Link>
            <Link href="/#competition" onClick={closeMenu}>
              Competitions
            </Link>
            <Link
              href="/research"
              className={pathname?.startsWith("/research") ? "active" : ""}
              onClick={closeMenu}
            >
              Research
            </Link>
            <Link
              href="/sponsors"
              className={pathname?.startsWith("/sponsors") ? "active" : ""}
              onClick={closeMenu}
            >
              Sponsors
            </Link>
            {user && (
              <Link
                href="/inventory"
                className={pathname?.startsWith("/inventory") ? "active" : ""}
                onClick={closeMenu}
              >
                Inventory
              </Link>
            )}
            {user && (
              <Link
                href="/receipts"
                className={pathname?.startsWith("/receipts") ? "active" : ""}
                onClick={closeMenu}
              >
                Receipts
              </Link>
            )}
            {(role === "admin" || role === "lead") && (
              <Link
                href="/admin"
                className={pathname?.startsWith("/admin") ? "active" : ""}
                onClick={closeMenu}
              >
                Admin
              </Link>
            )}
          </NavLinks>

          <NavActions>
            {user && (
              <UserInfoBadge>
                {getFirstName(user.displayName, user.email)}
              </UserInfoBadge>
            )}
            {user ? (
              <NavLoginBtn onClick={logout}>Sign out</NavLoginBtn>
            ) : (
              <NavLoginBtn onClick={signIn}>Sign in</NavLoginBtn>
            )}
            <NavCtaLink href="/#announcements" onClick={closeMenu}>
              Get Involved
            </NavCtaLink>
          </NavActions>
        </NavMenu>
      </NavInner>
    </NavBar>
  );
}
