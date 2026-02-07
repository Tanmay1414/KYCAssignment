// src/utils/normalizer.js

/**
 * Normalizes a name string:
 * 1. Lowercase
 * 2. Remove punctuation (keep only letters and spaces)
 * 3. Trim extra whitespace
 * 4. Sort tokens to handle reordering (e.g., "Smith Alex" -> "alex smith")
 */
function normalizeName(name) {
    if (!name) return "";

    // 1. Lowercase & 2. Remove punctuation (Keep a-z and spaces)
    let clean = name.toLowerCase().replace(/[^a-z\s]/g, '');

    // 3. Trim & Split into tokens
    const tokens = clean.split(/\s+/).filter(token => token.length > 0);

    // 4. Sort tokens alphabetically to handle reordering
    tokens.sort();

    // Join back into a single string
    return tokens.join(' ');
}

module.exports = { normalizeName };
