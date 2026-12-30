"use client";

import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { CommunityItem, DEFAULT_COMMUNITY } from "@/lib/cms";
import {
  OutreachGrid,
  OutreachHero,
  OutreachSection as StyledOutreachSection,
} from "@/styles/AboutStyles";
import {
  SectionHeading,
  SectionLabel,
  SectionLead,
} from "@/styles/SharedStyles";

export function OutreachSection() {
  const [posts, setPosts] = useState<CommunityItem[]>(DEFAULT_COMMUNITY);

  useEffect(() => {
    let active = true;
    getDocs(collection(db, "community"))
      .then((snap) => {
        if (!active || snap.empty) return;
        const rows = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CommunityItem, "id">),
        }));
        setPosts(rows);
      })
      .catch(() => {
        // Keep defaults on error
      });
    return () => {
      active = false;
    };
  }, []);

  const activePosts = posts.filter((p) => p.status === "active");
  if (activePosts.length === 0) return null;

  return (
    <StyledOutreachSection id="outreach">
      <div className="container">
        {activePosts.map((post, postIdx) => (
          <div
            key={post.id}
            style={postIdx > 0 ? { marginTop: "72px" } : undefined}
          >
            <SectionLabel $light className="reveal">
              {post.label || "Community"}
            </SectionLabel>
            <SectionHeading $light className="reveal">
              {post.title}
            </SectionHeading>
            <SectionLead $light className="reveal">
              {post.description}
            </SectionLead>

            {post.heroImage && (
              <OutreachHero className="reveal">
                <img
                  src={post.heroImage}
                  alt={post.heroAlt || post.title}
                  loading="lazy"
                />
              </OutreachHero>
            )}

            {(post.images || []).length > 0 && (
              <OutreachGrid>
                {post.images.map((img, idx) => {
                  const delayClass =
                    idx % 3 === 1
                      ? " delay-1"
                      : idx % 3 === 2
                        ? " delay-2"
                        : "";
                  const wideClass = img.wide ? " outreach-wide" : "";
                  return (
                    <a
                      key={idx}
                      className={`reveal${delayClass}${wideClass}`}
                      href={img.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img
                        src={img.url}
                        alt={img.alt || post.title}
                        loading="lazy"
                      />
                    </a>
                  );
                })}
              </OutreachGrid>
            )}
          </div>
        ))}
      </div>
    </StyledOutreachSection>
  );
}
