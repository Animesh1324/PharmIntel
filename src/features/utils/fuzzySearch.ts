/**
 * Fuzzy Search Utility
 * Provides fuzzy matching, partial search, and multi-field search
 */

export interface SearchResult<T> {
  item: T;
  score: number; // 0-1, higher is better match
  matchedFields: string[]; // fields that matched
}

/**
 * Calculate Levenshtein distance (edit distance) for fuzzy matching
 * Used for typo tolerance
 */
export function levenshteinDistance(a: string, b: string): number {
  const aLen = a.length;
  const bLen = b.length;

  if (aLen === 0) return bLen;
  if (bLen === 0) return aLen;

  const matrix: number[][] = Array.from({ length: bLen + 1 }, () =>
    Array(aLen + 1).fill(0)
  );

  // Initialize first row
  for (let i = 0; i <= aLen; i++) {
    const row = matrix[0];
    if (row) row[i] = i;
  }
  
  // Initialize first column
  for (let j = 0; j <= bLen; j++) {
    const row = matrix[j];
    if (row) row[0] = j;
  }

  // Fill matrix
  for (let j = 1; j <= bLen; j++) {
    const row = matrix[j];
    const prevRow = matrix[j - 1];
    
    if (!row || !prevRow) continue;
    
    for (let i = 1; i <= aLen; i++) {
      const indicator = a[i - 1] === b[j - 1] ? 0 : 1;
      const currentLeft = row[i - 1];
      const prevUp = prevRow[i];
      const prevDiag = prevRow[i - 1];
      
      if (
        currentLeft !== undefined &&
        prevUp !== undefined &&
        prevDiag !== undefined
      ) {
        row[i] = Math.min(
          currentLeft + 1, // insertion
          prevUp + 1, // deletion
          prevDiag + indicator // substitution
        );
      }
    }
  }

  return matrix[bLen]?.[aLen] ?? 0;
}

/**
 * Calculate fuzzy match score (0-1)
 * Based on Levenshtein distance
 */
export function fuzzyMatchScore(query: string, target: string): number {
  const normalizedQuery = query.toLowerCase();
  const normalizedTarget = target.toLowerCase();

  // Exact match
  if (normalizedTarget === normalizedQuery) return 1.0;

  // Contains match (partial search)
  if (normalizedTarget.includes(normalizedQuery)) {
    return 0.85 + (normalizedQuery.length / normalizedTarget.length) * 0.15;
  }

  // Starts with match
  if (normalizedTarget.startsWith(normalizedQuery)) {
    return 0.8;
  }

  // Calculate fuzzy score using Levenshtein distance
  const maxLen = Math.max(normalizedQuery.length, normalizedTarget.length);
  const distance = levenshteinDistance(normalizedQuery, normalizedTarget);

  // Tolerate up to 2 character differences for reasonable length strings
  if (maxLen > 3 && distance <= 2) {
    return 0.7;
  }

  return 1 - distance / maxLen;
}

/**
 * Search items across multiple fields
 */
export function fuzzySearchMultiField<T extends Record<string, unknown>>(
  query: string,
  items: T[],
  searchFields: (keyof T)[],
  minScore: number = 0.5
): SearchResult<T>[] {
  if (!query.trim()) return [];

  const results: SearchResult<T>[] = [];

  for (const item of items) {
    let maxScore = 0;
    const matchedFields: string[] = [];

    for (const field of searchFields) {
      const value = item[field];
      if (value === null || value === undefined) continue;

      const stringValue = String(value).toLowerCase();
      const score = fuzzyMatchScore(query.toLowerCase(), stringValue);

      if (score > minScore && score > maxScore) {
        maxScore = score;
        matchedFields.push(String(field));
      }
    }

    if (maxScore > minScore) {
      results.push({
        item,
        score: maxScore,
        matchedFields,
      });
    }
  }

  // Sort by score descending
  return results.sort((a, b) => b.score - a.score);
}

/**
 * Generate search suggestions based on partial matches
 */
export function generateSuggestions<T extends Record<string, unknown>>(
  query: string,
  items: T[],
  field: keyof T,
  limit: number = 5
): string[] {
  if (!query.trim()) return [];

  const normalizedQuery = query.toLowerCase();
  const suggestions = new Set<string>();

  for (const item of items) {
    const value = item[field];
    if (value === null || value === undefined) continue;

    const stringValue = String(value);

    // Exact match
    if (stringValue.toLowerCase() === normalizedQuery) {
      suggestions.add(stringValue);
    }
    // Starts with query
    else if (stringValue.toLowerCase().startsWith(normalizedQuery)) {
      suggestions.add(stringValue);
    }
    // Contains query  
    else if (stringValue.toLowerCase().includes(normalizedQuery)) {
      suggestions.add(stringValue);
    }
  }

  return Array.from(suggestions).slice(0, limit);
}

/**
 * Highlight matching text in a string
 */
export function highlightMatches(text: string, query: string): string {
  if (!query.trim()) return text;

  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');

  return text.replace(regex, '<mark>$1</mark>');
}
