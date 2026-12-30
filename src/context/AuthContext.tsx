"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db, googleProvider } from "@/lib/firebase";

export type UserRole = "member" | "lead" | "admin" | null;

const ALLOWED_EMAIL_DOMAINS = ["@utm.my", "@graduate.utm.my"];
const ADMIN_EMAILS = ["ihanas2002@graduate.utm.my"];

function isAllowedEmail(email: string | null | undefined) {
  if (!email) return false;
  const lower = email.toLowerCase();
  return ALLOWED_EMAIL_DOMAINS.some((domain) => lower.endsWith(domain));
}

function isAdminEmail(email: string | null | undefined) {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.toLowerCase());
}

interface AuthContextValue {
  user: User | null;
  role: UserRole;
  department: string | null;
  authLoading: boolean;
  signIn: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  role: null,
  department: null,
  authLoading: true,
  signIn: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole>(null);
  const [department, setDepartment] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        if (!isAllowedEmail(firebaseUser.email)) {
          await signOut(auth);
          alert("Access restricted to UTM emails only. You were signed out.");
          setUser(null);
          setRole(null);
          setDepartment(null);
          document.body.classList.remove("signed-in");
          setAuthLoading(false);
          return;
        }

        setUser(firebaseUser);
        document.body.classList.add("signed-in");

        try {
          const isAllowlistedAdmin = isAdminEmail(firebaseUser.email);
          const userRef = doc(db, "users", firebaseUser.uid);
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            const data = snap.data();
            if (isAllowlistedAdmin && data.role !== "admin") {
              await setDoc(
                userRef,
                { role: "admin" },
                { merge: true }
              );
              setRole("admin");
            } else {
              setRole(
                isAllowlistedAdmin
                  ? "admin"
                  : ((data.role as UserRole) || "member")
              );
            }
            setDepartment(data.department || null);
          } else {
            let initialRole: UserRole = isAllowlistedAdmin
              ? "admin"
              : "member";
            let initialDept: string | null = null;

            if (!isAllowlistedAdmin && firebaseUser.email) {
              const inviteRef = doc(
                db,
                "users",
                firebaseUser.email.toLowerCase()
              );
              const inviteSnap = await getDoc(inviteRef);
              if (inviteSnap.exists()) {
                const inviteData = inviteSnap.data();
                initialRole = (inviteData.role as UserRole) || "member";
                initialDept = inviteData.department || null;
              }
            }

            await setDoc(userRef, {
              email: firebaseUser.email,
              displayName: firebaseUser.displayName,
              role: initialRole,
              department: initialDept,
              createdAt: serverTimestamp(),
            });
            setRole(initialRole);
            setDepartment(initialDept);
          }
        } catch (err) {
          console.error("Could not load your role, continuing as a member:", err);
          setRole(isAdminEmail(firebaseUser.email) ? "admin" : "member");
          setDepartment(null);
        }
      } else {
        setUser(null);
        setRole(null);
        setDepartment(null);
        document.body.classList.remove("signed-in");
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const email = result.user?.email || "";
      if (!isAllowedEmail(email)) {
        await signOut(auth);
        alert(
          `Only UTM emails are allowed (${ALLOWED_EMAIL_DOMAINS.join(" or ")}).\n\n` +
            `You signed in with: ${email}`
        );
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      alert("Login failed: " + message);
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider
      value={{ user, role, department, authLoading, signIn, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
