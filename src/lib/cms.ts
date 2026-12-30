export type ContentStatus = "active" | "hidden" | "archived";

export interface AnnouncementItem {
  id: string;
  title: string;
  tag: string;
  tagVariant: "open" | "closed";
  description: string;
  bullets: string[];
  meta: string[];
  note?: string;
  contact?: string;
  posterUrl?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  status: ContentStatus;
}

export interface ProgramItem {
  id: string;
  title: string;
  badge: string;
  description: string;
  date: string;
  location: string;
  ctaLabel?: string;
  ctaUrl?: string;
  icon?: "cad" | "pcb" | "cv";
  posterUrl?: string;
  status: ContentStatus;
}

export interface PaperItem {
  id: string;
  title: string;
  authors: string;
  venue: string;
  year: string;
  abstract: string;
  pdfUrl?: string;
  status: ContentStatus;
}

export interface SponsorItem {
  id: string;
  name: string;
  logoUrl: string;
  darkLogoBg?: boolean;
  imageUrl: string;
  description: string;
  websiteUrl?: string;
  status: ContentStatus;
}

export interface BatchPin {
  name: string;
  role?: string;
  x: number;
  y: number;
}

export interface BatchItem {
  id: string;
  title: string;
  year: string;
  imageUrl: string;
  pins: BatchPin[];
  status: ContentStatus;
}

export interface CommunityImage {
  url: string;
  alt: string;
  wide?: boolean;
}

export interface CommunityItem {
  id: string;
  label?: string;
  title: string;
  description: string;
  heroImage: string;
  heroAlt?: string;
  images: CommunityImage[];
  status: ContentStatus;
}

export const DEFAULT_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: "default-workshop",
    title: "Submarine Workshop: Build Your Own Underwater Robot",
    tag: "Workshop · Registration closed",
    tagVariant: "closed",
    description:
      "A 3-week hands-on workshop covering the full pipeline of a submarine: structure design, electronics and coding, with guidance from experienced mentors.",
    bullets: [
      "3D design in Onshape",
      "Program an STM32 with STM32CubeIDE",
      "Connect and control motors and sensors",
      "Make your submarine dive and move underwater",
    ],
    meta: ["Hybrid: online and in-person", "3 weeks", "Starts mid-semester break"],
    note: "Choose the Entry Plan (lectures) or the All Inclusive Plan (lectures plus your own submarine kit). Participants in both are eligible for recruitment into DeepTech Club. Registration for this workshop has now closed.",
    contact: "Questions? Anas +60 18-236 0513 · Omar +60 11-3777 1612",
    posterUrl: "/images/announcements/workshop-register.jpg",
    status: "active",
  },
  {
    id: "default-recruitment",
    title: "Recruitment: Media & Secretary members",
    tag: "Recruitment · Applications closed",
    tagVariant: "closed",
    description:
      "Help run the team behind the robots. No robotics background needed. Applications for both roles are now closed.",
    bullets: [
      "Media Member: Design posters, edit videos, plan social media posts",
      "Secretary Member: Prepare documents, write documentation, help organize events",
    ],
    meta: ["Open to all UTM students"],
    posterUrl: "/images/announcements/recruiting.jpg",
    status: "active",
  },
];

export const DEFAULT_PROGRAMS: ProgramItem[] = [
  {
    id: "default-onshape",
    title: "Mechanical Design with Onshape",
    badge: "Upcoming",
    description:
      "Hands-on 3D modeling for underwater components — from hull geometry to thruster mounting systems and waterproof enclosures.",
    date: "TBA",
    location: "UTM, Skudai",
    ctaLabel: "Register Interest →",
    ctaUrl: "/sponsors#contact",
    icon: "cad",
    status: "active",
  },
  {
    id: "default-kicad",
    title: "PCB Design with KiCAD",
    badge: "Upcoming",
    description:
      "From schematic capture to board layout — design production-ready circuit boards for robotics and embedded systems applications.",
    date: "TBA",
    location: "UTM, Skudai",
    ctaLabel: "Register Interest →",
    ctaUrl: "/sponsors#contact",
    icon: "pcb",
    status: "active",
  },
  {
    id: "default-yolo",
    title: "Computer Vision with YOLO",
    badge: "Upcoming",
    description:
      "Train and deploy real-time object detection models for robotics — from dataset preparation to underwater inference optimization.",
    date: "TBA",
    location: "UTM, Skudai",
    ctaLabel: "Register Interest →",
    ctaUrl: "/sponsors#contact",
    icon: "cv",
    status: "active",
  },
];

export const DEFAULT_SPONSORS: SponsorItem[] = [
  {
    id: "default-onshape",
    name: "Onshape",
    logoUrl: "/images/onshape.png",
    darkLogoBg: false,
    imageUrl: "/images/sponsors/onshape-cad.png",
    description:
      "Onshape is a browser-based, cloud-native 3D CAD platform that enables engineering teams to collaborate in real time on product design without installing software.",
    websiteUrl: "https://www.onshape.com",
    status: "active",
  },
  {
    id: "default-a2tech",
    name: "A2Tech",
    logoUrl: "/images/a2tech.png",
    darkLogoBg: true,
    imageUrl: "/images/sponsors/a2tech-robot.webp",
    description:
      "A2Tech builds AI and IoT integrated robotic platforms designed to automate hazardous inspection, surveillance, and agricultural operations using embedded sensors and computer vision.",
    websiteUrl: "https://www.a2tech.my",
    status: "active",
  },
];

export const DEFAULT_BATCHES: BatchItem[] = [
  {
    id: "default-founding-batch",
    title: "Founding Batch · Est. 2025",
    year: "2025",
    imageUrl: "/images/team.jpeg",
    pins: [
      { name: "Aley", x: 16, y: 62 },
      { name: "Anas Aburaya", role: "President & Founder", x: 70, y: 78 },
      { name: "Anas Alanqar", role: "Programming HOD", x: 84, y: 58 },
    ],
    status: "active",
  },
];

export const DEFAULT_COMMUNITY: CommunityItem[] = [
  {
    id: "default-robocup-outreach",
    label: "Community",
    title: "RoboCup Malaysia Open Outreach Program.",
    description:
      "Highlights from our outreach session at UTM: humanoid robots, football, and conversations with the next generation of engineers.",
    heroImage: "/images/outreach/hero.jpg",
    heroAlt:
      "DeepTech team and guests pointing at the Booster humanoid robot. Innovation Starts Here.",
    images: [
      {
        url: "/images/outreach/09128.jpg",
        alt: "Humanoid robot about to kick a football",
      },
      {
        url: "/images/outreach/09142.jpg",
        alt: "Humanoid robot kicking a football",
      },
      {
        url: "/images/outreach/09236.jpg",
        alt: "Close-up of the humanoid robot",
      },
      {
        url: "/images/outreach/09226.jpg",
        alt: "A guest shaking the humanoid robot's hand",
      },
      {
        url: "/images/outreach/09035.jpg",
        alt: "Opening speech at the outreach session",
      },
      {
        url: "/images/outreach/09186.jpg",
        alt: "Question and answer session",
      },
      {
        url: "/images/outreach/09289.jpg",
        alt: "Students gathered around a speaker",
      },
      {
        url: "/images/outreach/09281.jpg",
        alt: "Group photo of everyone who joined the outreach session",
        wide: true,
      },
    ],
    status: "active",
  },
];
