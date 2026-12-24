// RULE.md: at least five people, 80 percent right, and clearly more than the text alone gives away
export const byLuck = (right, of, chance) => { let sum = 0, ways = 1; for (let k = 0; k <= of; k++) { if (k >= right) sum += ways * chance ** k * (1 - chance) ** (of - k); ways = ways * (of - k) / (k + 1); } return sum; };
export const passes = (right, of, text) => of >= 5 && right / of >= 0.8 && byLuck(right, of, Math.max(text, 1 / 3)) < 0.05;
