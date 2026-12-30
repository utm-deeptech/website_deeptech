"use client";

import React from "react";
import {
  ContactCard,
  ContactCardBody,
  ContactCardHeader,
  ContactLayout,
  ContactOption,
  ContactOptionIcon,
  ContactOptionLabel,
  ContactOptions,
  ContactOptionVal,
  ContactPrimaryFull,
  ContactReqList,
  ContactSection as StyledContactSection,
} from "@/styles/AboutStyles";
import {
  SectionHeading,
  SectionLabel,
  SectionLead,
} from "@/styles/SharedStyles";

export function ContactSection() {
  return (
    <StyledContactSection id="contact">
      <div className="container">
        <ContactLayout>
          <div className="reveal">
            <SectionLabel $light>Get in Touch</SectionLabel>
            <SectionHeading $light>
              Work with us.
              <br />
              Partner with us.
            </SectionHeading>
            <SectionLead $light>
              Whether you&apos;re an industry partner looking to collaborate, an
              organization interested in sponsoring, or just want to follow what
              we&apos;re building — reach out.
            </SectionLead>

            <ContactOptions>
              <ContactOption href="mailto:utmdeeptech@gmail.com">
                <ContactOptionIcon>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    width="18"
                    height="18"
                  >
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </ContactOptionIcon>
                <div>
                  <ContactOptionLabel>Email us directly</ContactOptionLabel>
                  <ContactOptionVal>utmdeeptech@gmail.com</ContactOptionVal>
                </div>
              </ContactOption>
              <ContactOption
                href="https://www.linkedin.com/company/utm-deeptech/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <ContactOptionIcon>
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    width="18"
                    height="18"
                  >
                    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.64-1.85 3.37-1.85 3.61 0 4.27 2.38 4.27 5.47v6.27zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0z" />
                  </svg>
                </ContactOptionIcon>
                <div>
                  <ContactOptionLabel>Connect on LinkedIn</ContactOptionLabel>
                  <ContactOptionVal>utm-deeptech</ContactOptionVal>
                </div>
              </ContactOption>
              <ContactOption
                href="https://www.instagram.com/__deeptech__"
                target="_blank"
                rel="noopener noreferrer"
              >
                <ContactOptionIcon>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    width="18"
                    height="18"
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
                </ContactOptionIcon>
                <div>
                  <ContactOptionLabel>Follow on Instagram</ContactOptionLabel>
                  <ContactOptionVal>@__deeptech__</ContactOptionVal>
                </div>
              </ContactOption>
            </ContactOptions>
          </div>

          <ContactCard className="reveal delay-1">
            <ContactCardHeader>How We Recruit</ContactCardHeader>
            <ContactCardBody>
              Recruitment is closed for now. Each academic year we run an open
              workshop, and participants earn a spot on the team. Media and
              Secretary applications are closed.
            </ContactCardBody>
            <ContactReqList>
              <li>
                Our Submarine Workshop has closed registration. Follow us for
                future workshops
              </li>
              <li>Take on the challenge. No prior experience needed</li>
              <li>Show us your thinking, curiosity, and drive</li>
            </ContactReqList>
            <ContactPrimaryFull
              href="https://www.instagram.com/__deeptech__"
              target="_blank"
              rel="noopener noreferrer"
            >
              Follow us for announcements
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                width="16"
                height="16"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </ContactPrimaryFull>
          </ContactCard>
        </ContactLayout>
      </div>
    </StyledContactSection>
  );
}
