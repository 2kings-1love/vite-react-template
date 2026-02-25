import type { AgeTier, AgePolicy } from "../types.ts";

/** Classify an age (in years) into the appropriate AgeTier. */
export function classifyAge(ageYears: number): AgeTier {
  if (ageYears < 13) return "CHILD";
  if (ageYears < 18) return "TEEN";
  return "ADULT";
}

/** Returns true if the tier is a minor (CHILD or TEEN). */
export function isMinor(tier: AgeTier): boolean {
  return tier === "CHILD" || tier === "TEEN";
}

/** Build a default AgePolicy for a given tier with all restrictions applied. */
export function buildAgePolicy(tier: AgeTier, guardianOverride = false): AgePolicy {
  if (tier === "ADULT") {
    return { tier, guardianOverride: false, allowOutboundA2A: true, allowWebSearch: true, allowMultimodal: true };
  }
  return {
    tier,
    guardianOverride,
    // Minor defaults: all restricted; guardian override can unlock outbound A2A
    allowOutboundA2A: guardianOverride,
    allowWebSearch: false,
    allowMultimodal: false,
  };
}
