import type { Fragments } from "@/generated/prisma/client";

export type ProjectFragment = Fragments & {
  files: Record<string, string>;
};

/**
 * Safely parses Prisma's `Json` `file` field into a `Record<string, string>`.
 */
export function parseFragmentFiles(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }

  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === "string") {
      result[key] = value;
    }
  }
  return result;
}

