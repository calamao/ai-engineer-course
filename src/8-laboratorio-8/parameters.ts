export function getParameters(args: string[]): {
  ingest: boolean;
  ann: boolean;
  mmr?: boolean;
  mmrAll?: boolean;
} {
  if (args.length === 0) {
    return { ingest: false, ann: false };
  }
  if (args.length === 1 && (args[0] === "--ingest" || args[0] === "ingest")) {
    return { ingest: true, ann: false };
  }
  if (args.length === 1 && args[0] === "--ann") {
    return { ingest: false, ann: true };
  }
  if (args.length === 1 && args[0] === "--mmr") {
    return { ingest: false, ann: false, mmr: true };
  }
  if (args.length === 1 && args[0] === "--mmr-all") {
    return { ingest: false, ann: false, mmrAll: true };
  }
  throw new Error(
    "Uso: npm run practice-8 -- [--ingest | --ann | --mmr | --mmr-all]",
  );
}
