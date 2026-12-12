// Cosine similarity -> friendly 0..100. gte-small puts even unrelated short sentences around 0.75-0.82, so we stretch
// [LOW, HIGH] across 0..100. These two numbers MUST be calibrated on real data (the dry run returns a score histogram).
export const SIM_LOW = 0.8;
export const SIM_HIGH = 0.96;
export const WEAK_BELOW = 70; // under this => "Close enough", never presented as a perfect match

export const toScore = (sim: number) => Math.round(Math.min(1, Math.max(0, (sim - SIM_LOW) / (SIM_HIGH - SIM_LOW))) * 100);
export const kindFor = (score: number) => (score >= WEAK_BELOW ? "strong" : "weak") as "strong" | "weak";
/** Raw similarity of a ~40% match: used to count "people with a similar resolution". */
export const similarFloor = SIM_LOW + 0.4 * (SIM_HIGH - SIM_LOW);

/** A twin is only upgraded when the newcomer is this many points better, so people aren't shuffled for tiny gains. */
export const UPGRADE_MARGIN = 8;
