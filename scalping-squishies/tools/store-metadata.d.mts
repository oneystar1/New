export interface ParsedListing { fields: Record<string, string>; urls: Record<string, string> }
export const FIELDS: Record<string, { file: string; limit: number }>;
export function parseListing(md: string): ParsedListing;
export function listingProblems(parsed: ParsedListing): string[];
