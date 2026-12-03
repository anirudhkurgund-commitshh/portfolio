/**
 * Terminal command handlers — pure functions that return string[].
 * Each string in the array is one line of output.
 */

export type CommandResult = string[];

export const commandMap: Record<string, () => CommandResult> = {
  help() {
    return [
      "Available commands:",
      "  help       — show this list",
      "  about      — who is Anirudh",
      "  projects   — NexLedger and Sutra",
      "  skills     — skill categories",
      "  journey    — timeline milestones",
      "  contact    — email and social handles",
      "  clear      — clear terminal output",
    ];
  },

  about() {
    return [
      "Anirudha Kurgund",
      "──────────────────────────────────────────",
      "A curious mind exploring technology, product development,",
      "entrepreneurship and everything in between.",
      "",
      "Currently studying CS while building real products on the side.",
      "My work sits at the intersection of software engineering",
      "and product thinking.",
    ];
  },

  projects() {
    return [
      "Selected Projects",
      "──────────────────────────────────────────",
      "",
      "NexLedger  [Completed]",
      "  Personal finance Android app — transaction tracking,",
      "  budgets, monthly reports, offline-first architecture.",
      "  Stack: Android, Java/Kotlin, SQLite, MVVM",
      "",
      "Sutra  [In Development]",
      "  Society management platform for residential communities.",
      "  Covers maintenance requests, visitor logs, notice boards.",
      "  Stack: Next.js, TypeScript, Supabase, Tailwind CSS",
    ];
  },

  skills() {
    return [
      "Skills by Category",
      "──────────────────────────────────────────",
      "",
      "Development (Experienced):",
      "  TypeScript, React, Next.js, Node.js, Android (Java/Kotlin), SQL",
      "",
      "Development (Familiar):",
      "  Tailwind CSS, React Three Fiber, GSAP",
      "",
      "Development (Learning):",
      "  Rust, Go",
      "",
      "Product: Product Strategy, User Research, Wireframing",
      "Tools:   Git, Figma, Supabase, Vercel, Docker",
      "Business: Entrepreneurship Basics, Market Research",
      "Learning: AI/ML Fundamentals, System Design",
    ];
  },

  journey() {
    return [
      "My Journey",
      "──────────────────────────────────────────",
      "",
      "2019 — Started CS fundamentals, fell in love with building things",
      "2021 — Built first Android app",
      "2022 — Started freelance product experiments",
      "2023 — Launched NexLedger on the Play Store",
      "2024 — Started Sutra, society management platform",
      "2025 — Building V2 portfolio, exploring AI-driven products",
    ];
  },

  contact() {
    return [
      "Contact",
      "──────────────────────────────────────────",
      "Email:    anirudhurgund15@gmail.com",
      "GitHub:   github.com/anirudhkurgund-commitshh",
      "Instagram: instagram.com/anirudh_kurgund_1298",
      "",
      "Or scroll down and use the contact form.",
    ];
  },

  clear() {
    // The Terminal component handles 'clear' specially — it clears history.
    // This fallback is never reached.
    return [];
  },
};

export function runCommand(input: string): { lines: CommandResult; shouldClear: boolean } {
  const cmd = input.trim().toLowerCase();
  if (cmd === "clear") return { lines: [], shouldClear: true };
  const handler = commandMap[cmd];
  if (handler) return { lines: handler(), shouldClear: false };
  return {
    lines: [`command not found: ${cmd}`, "Type 'help' to see available commands."],
    shouldClear: false,
  };
}
