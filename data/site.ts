export const site = {
  url: "https://muhammadtaha.app",
  name: "Muhammad Taha",
  handle: "BoltTaha",
  role: "Computer Vision & Video Intelligence Engineer",
  description:
    "Muhammad Taha (BoltTaha) builds video intelligence, computer vision, object tracking, event detection, industrial inspection, and edge AI systems.",
  email: "bolt.taha.work@gmail.com",
  image: "/profile.jpeg",
  github: "https://github.com/BoltTaha",
  linkedin: "https://www.linkedin.com/in/bolttaha/",
  upwork: "https://www.upwork.com/freelancers/~01841c07c5ecaeebaf",
  threads: "https://www.threads.com/@bolttaha",
  updated: "2026-12-12T03:36:00+05:00",
} as const;

export const professionalProfiles = [
  { name: "GitHub", url: site.github },
  { name: "LinkedIn", url: site.linkedin },
  { name: "Upwork", url: site.upwork },
  { name: "Threads", url: site.threads },
] as const;
