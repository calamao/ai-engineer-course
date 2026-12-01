import { mkdir } from "node:fs/promises";

export const REPORTS_DIR_URL = new URL("./reports/", import.meta.url);

export async function ensureReportsDir(): Promise<void> {
  await mkdir(REPORTS_DIR_URL, { recursive: true });
}
