"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import {
  FooterBottom,
  FooterCol,
  FooterCopy,
  FooterLinks,
  FooterLogo,
  FooterSocial,
  FooterStats,
  FooterTagline,
  FooterTop,
  FooterWrapper,
  SocialLink,
  StatCellMini,
} from "@/styles/NavFooterStyles";

const DEFAULT_MIN_QTY = 2;

export function Footer() {
  const { user } = useAuth();
  const [totalItems, setTotalItems] = useState<number | null>(null);
  const [lowItems, setLowItems] = useState<number | null>(null);

  useEffect(() => {
    if (!user) {
      setTotalItems(null);
      setLowItems(null);
      return;
    }
    const unsubscribe = onSnapshot(
      collection(db, "items"),
      (snapshot) => {
        const active = snapshot.docs
          .map((d) => d.data())
          .filter((i) => !i.archived);
        setTotalItems(active.length);
        setLowItems(
          active.filter((i) => {
            const minQty = Number.isFinite(i.minQty) ? i.minQty : DEFAULT_MIN_QTY;
            return (i.quantity || 0) <= minQty;
          }).length
        );
      },
      () => {
        setTotalItems(null);
        setLowItems(null);
      }
    );
    return () => unsubscribe();
  }, [user]);

  return (
    <FooterWrapper>
      <div className="container">
        <FooterTop>
          <div>
            <FooterLogo src="/images/main_logo.png" alt="UTM DeepTech" />
            <FooterTagline>
              Pioneering autonomous underwater technology at Universiti Teknologi
              Malaysia.
            </FooterTagline>
            <FooterSocial>
              <SocialLink
                href="https://www.linkedin.com/company/utm-deeptech/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
              >
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.64-1.85 3.37-1.85 3.61 0 4.27 2.38 4.27 5.47v6.27zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0z" />
                </svg>
              </SocialLink>
              <SocialLink
                href="https://www.instagram.com/__deeptech__"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle
                    cx="17.5"
                    cy="6.5"
                    r="1"
                    fill="currentColor"
                    stroke="none"
                  />
                </svg>
              </SocialLink>
              <SocialLink
                href="https://github.com/utm-deeptech"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
              >
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.09 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2.18c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.18A11.05 11.05 0 0 1 12 6c.98 0 1.95.13 2.87.39 2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.8 1.19 1.82 1.19 3.08 0 4.41-2.69 5.38-5.25 5.67.42.36.78 1.06.78 2.14v3.21c0 .31.21.67.79.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
                </svg>
              </SocialLink>
            </FooterSocial>
          </div>

          <FooterLinks>
            <FooterCol>
              <h4>Explore</h4>
              <ul>
                <li>
                  <Link href="/about">About Us</Link>
                </li>
                <li>
                  <Link href="/research">Research</Link>
                </li>
                <li>
                  <Link href="/programs">Programs</Link>
                </li>
                <li>
                  <Link href="/#competition">Competition</Link>
                </li>
              </ul>
            </FooterCol>
            <FooterCol>
              <h4>Get Involved</h4>
              <ul>
                <li>
                  <Link href="/sponsors#contact">How to Join</Link>
                </li>
                <li>
                  <a href="mailto:utmdeeptech@gmail.com">Become a Partner</a>
                </li>
                <li>
                  <a href="mailto:utmdeeptech@gmail.com">Sponsor Us</a>
                </li>
                <li>
                  <Link href="/programs">Attend Workshops</Link>
                </li>
              </ul>
            </FooterCol>
            <FooterCol>
              <h4>Contact</h4>
              <ul>
                <li>
                  <a href="mailto:utmdeeptech@gmail.com">
                    utmdeeptech@gmail.com
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=V01%20UTM%2C%20Skudai%2C%2081300%20Johor%20Bahru%2C%20Johor"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    V01, UTM Skudai,
                    <br />
                    81300 Johor Bahru, Johor, Malaysia
                  </a>
                </li>
                <li>
                  <a
                    href="https://sauvc.org/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    SAUVC ↗
                  </a>
                </li>
              </ul>
            </FooterCol>
          </FooterLinks>
        </FooterTop>

        <FooterBottom>
          <FooterCopy>
            © 2026 UTM DeepTech. Built by club members. Universiti Teknologi
            Malaysia.
          </FooterCopy>
          {user && (
            <FooterStats>
              <StatCellMini>
                <span>{totalItems ?? "—"}</span> items tracked
              </StatCellMini>
              <StatCellMini>
                <span>{lowItems ?? "—"}</span> low stock
              </StatCellMini>
            </FooterStats>
          )}
        </FooterBottom>
      </div>
    </FooterWrapper>
  );
}
