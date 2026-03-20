/**
 * Utility for generating deterministic "random" values based on seed
 * This ensures React purity by always returning the same value for the same input
 */

/**
 * Seeded random number generator
 * Always returns the same "random" number for the same seed
 * @param seed - A numeric seed value
 * @returns A pseudo-random number between 0 and 1
 */
export function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

/**
 * Generate deterministic price for a medicine based on its ID
 * @param medicineId - The medicine ID
 * @returns A price between 50 and 550
 */
export function generateDeterministicPrice(medicineId: number | string): number {
  const id = typeof medicineId === 'string' ? parseInt(medicineId, 10) : medicineId;
  return Math.floor(seededRandom(id * 17) * 500) + 50;
}

/**
 * Generate deterministic review count for a medicine based on its ID and rating
 * @param medicineId - The medicine ID
 * @param hasRating - Whether the medicine has a rating
 * @returns A review count between 10 and 110 (or 0 if no rating)
 */
export function generateDeterministicReviewCount(medicineId: number | string, hasRating: boolean): number {
  if (!hasRating) return 0;
  const id = typeof medicineId === 'string' ? parseInt(medicineId, 10) : medicineId;
  return Math.floor(seededRandom(id * 23) * 100) + 10;
}

/**
 * Generate deterministic stock status for a medicine based on its ID
 * @param medicineId - The medicine ID
 * @returns true/false based on deterministic calculation
 */
export function generateDeterministicStockStatus(medicineId: number | string): boolean {
  const id = typeof medicineId === 'string' ? parseInt(medicineId, 10) : medicineId;
  return seededRandom(id * 31) > 0.2; // 80% in stock
}
