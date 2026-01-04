/**
 * Finds the common pattern mask based on the position with the most variations.
 * E.g., LIVER -> _IVER (position 1 has most variations)
 *       PARER -> PA_ER (position 3 has most variations)
 * If tied, uses the first position.
 */
export function getPatternMask(word: string, neighbors: string[]): string {
    if (!word || !neighbors.length) return word;

    // Count variations at each position
    const variationCounts: Map<number, Set<string>> = new Map();

    for (const neighbor of neighbors) {
        for (let i = 0; i < 5; i++) {
            if (word[i] !== neighbor[i]) {
                if (!variationCounts.has(i)) {
                    variationCounts.set(i, new Set());
                }
                variationCounts.get(i)!.add(neighbor[i]);
            }
        }
    }

    // Find position with most variations (first one wins on tie)
    let maxPosition = 0;
    let maxCount = 0;

    for (const [position, letters] of variationCounts) {
        if (letters.size > maxCount) {
            maxCount = letters.size;
            maxPosition = position;
        }
    }

    // Build mask with underscore at the position with most variations
    let mask = '';
    for (let i = 0; i < 5; i++) {
        if (i === maxPosition) {
            mask += '_';
        } else {
            mask += word[i];
        }
    }

    return mask;
}

