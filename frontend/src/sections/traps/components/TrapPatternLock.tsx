import { useState } from 'react';
import { Trap } from '../../../types';

interface TrapPatternLockProps {
    data: Trap;
}

// Map of position index to unique letters at that position
type PositionVariations = Map<number, Set<string>>;

export function TrapPatternLock({ data }: TrapPatternLockProps) {
    const [hoveredLetter, setHoveredLetter] = useState<string | null>(null);
    const [selectedPosition, setSelectedPosition] = useState<number | null>(null);

    const word = data.word;
    const neighbors = data.deadly_neighbors || [];

    // Find ALL positions where variations occur across all neighbors
    const positionVariations: PositionVariations = new Map();

    for (const neighbor of neighbors) {
        for (let i = 0; i < 5; i++) {
            if (word[i] !== neighbor[i]) {
                if (!positionVariations.has(i)) {
                    positionVariations.set(i, new Set([word[i]]));
                }
                positionVariations.get(i)!.add(neighbor[i]);
            }
        }
    }

    // Convert to sorted array of positions
    const variablePositions = Array.from(positionVariations.keys()).sort((a, b) => a - b);

    // Default to first variable position if none selected
    const activePosition = selectedPosition ?? variablePositions[0] ?? 0;

    // Get unique letters for the active position
    const uniqueLettersAtPosition = positionVariations.get(activePosition);
    const uniqueLetters = uniqueLettersAtPosition
        ? Array.from(uniqueLettersAtPosition).sort()
        : [word[activePosition]];

    // Count total variations
    const totalVariations = neighbors.length;

    // Handle tile click - select position if it has variations
    const handleTileClick = (index: number) => {
        if (positionVariations.has(index)) {
            setSelectedPosition(index);
            setHoveredLetter(null);
        }
    };

    return (
        <div className="trap-lock-visual">
            {/* Hint for clickable tiles - only show if multiple positions vary */}
            {variablePositions.length > 1 && (
                <div className="trap-lock-hint">
                    Click a highlighted letter to see its variants
                </div>
            )}

            {/* The Word Lock (5 Tiles) - tiles with variations are clickable */}
            <div className="trap-lock-row">
                {Array.from({ length: 5 }).map((_, i) => {
                    const isActive = i === activePosition;
                    const hasVariations = positionVariations.has(i);
                    const isClickable = hasVariations;
                    const letter = word[i];

                    return (
                        <button
                            key={i}
                            type="button"
                            className={`trap-lock-tile ${isActive ? 'is-variable' : ''} ${hasVariations && !isActive ? 'has-variations' : ''} ${isActive && hoveredLetter ? 'active' : ''} ${isClickable ? 'clickable' : ''}`}
                            onClick={() => handleTileClick(i)}
                            disabled={!isClickable}
                        >
                            {isActive && hoveredLetter ? hoveredLetter : letter}
                        </button>
                    );
                })}
            </div>

            {/* The Keys (Neighbors) */}
            <div className="trap-keys-label">
                Pattern Variations ({totalVariations} total{variablePositions.length > 1 ? `, ${uniqueLetters.length - 1} incorrect at position ${activePosition + 1}` : ''})
            </div>
            <div className="trap-keys-grid">
                {uniqueLetters.map((char) => {
                    const isTrapChar = char === word[activePosition];
                    const isActive = hoveredLetter === char;

                    return (
                        <button
                            key={char}
                            className={`trap-key ${isTrapChar ? 'is-trap-word' : ''} ${isActive ? 'active' : ''}`}
                            onMouseEnter={() => setHoveredLetter(char)}
                            onMouseLeave={() => setHoveredLetter(null)}
                        >
                            {char}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
