import type { Metadata } from "next";
import { AuthProvider } from "@/context/AuthContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ScrollEffects } from "@/components/ScrollEffects";
import { PageShell } from "@/components/PageShell";
import { ThemeProviderWrapper } from "@/styles/ThemeProviderWrapper";

export const metadata: Metadata = {
  title: "UTM DeepTech — Autonomous Underwater Robotics",
  description:
    "UTM DeepTech is an elite student-led deep-tech innovation hub at Universiti Teknologi Malaysia, pioneering autonomous underwater vehicle technology for international competition.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "256x256" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Space+Grotesk:wght@300;400;500;600;700&family=Inter:ital,wght@0,300;0,400;0,500;0,600;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <ThemeProviderWrapper>
          <AuthProvider>
            <ScrollEffects />
            <PageShell>
              <Navbar />
              {children}
              <Footer />
            </PageShell>
          </AuthProvider>
        </ThemeProviderWrapper>
      </body>
    </html>
  );
}
