export function getParameters(args: string[]): { filterByDate?: string } {
  if (args.length === 0) {
    return {};
  }
  if (
    args.length === 2 &&
    args[0] === "--filterByDate" &&
    args[1] !== undefined
  ) {
    return { filterByDate: args[1] };
  }
  throw new Error(
    "Usage: npm run practice-10:rag -- [--filterByDate YYYY-MM-DD]",
  );
}
