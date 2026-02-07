// src/services/screener.js
const { normalizeName } = require('../utils/normalizer');
const { getSimilarity } = require('../utils/similarity');

function screenName(inputName, watchlist) {
    // 1. Normalize Input
    const normInput = normalizeName(inputName);
    
    let matches = [];

    // 2. Compare against every watchlist entry
    watchlist.forEach(entry => {
        const normWatch = normalizeName(entry.name);
        const score = getSimilarity(normInput, normWatch);

        // Classify Match [cite: 15-17]
        let matchType = "NO_MATCH";
        if (score >= 0.90) matchType = "EXACT_MATCH";
        else if (score >= 0.75) matchType = "POSSIBLE_MATCH";

        // Only keep relevant matches (optimization)
        if (score > 0) { 
             matches.push({
                watchlistId: entry.id,
                watchlistName: entry.name,
                normalizedInput: normInput,
                normalizedWatchlist: normWatch,
                score: parseFloat(score.toFixed(4)), // Clean decimals
                matchType: matchType
            });
        }
    });

    // 3. Sort by Score (Desc) and take Top 3 [cite: 23]
    matches.sort((a, b) => b.score - a.score);
    return matches.slice(0, 3);
}

module.exports = { screenName };
