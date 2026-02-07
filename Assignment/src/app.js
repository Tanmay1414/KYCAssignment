// src/app.js
const express = require('express');
const path = require('path');
const { screenName } = require('./services/screener');
const { readJson, writeJson, fileExists } = require('./services/fileHandler');

const app = express();
const PORT = 3000;

// Middleware to parse JSON (optional for this, but good practice)
app.use(express.json());

// Main Processing Endpoint [cite: 30]
app.post('/process/:userId/:requestId', async (req, res) => {
    const { userId, requestId } = req.params;
    console.log(`[${requestId}] Processing started for User: ${userId}`);

    // 1. Define Paths
    const projectRoot = path.resolve(__dirname, '..');
    const inputPath = path.join(projectRoot, 'data', userId, requestId, 'input', 'input.json');
    const watchlistPath = path.join(projectRoot, 'watchlist.json');
    const outputDir = path.join(projectRoot, 'output');
    const detailedPath = path.join(outputDir, 'detailed.json');
    const consolidatedPath = path.join(outputDir, 'consolidated.json');

    try {
        // 2. Check: Skip if output exists 
        if (await fileExists(detailedPath) && await fileExists(consolidatedPath)) {
            console.log(`[${requestId}] Output already exists. Skipping.`);
            return res.status(200).json({ message: "Already processed", outputPath: outputDir });
        }

        // 3. Validation: Check Input & Watchlist [cite: 26]
        const inputData = await readJson(inputPath);
        const watchlistData = await readJson(watchlistPath);

        if (!inputData || !watchlistData) {
            const errorMsg = "Missing input.json or watchlist.json";
            console.error(`[${requestId}] Error: ${errorMsg}`);
            return res.status(400).json({ error: errorMsg });
        }

        // 4. Prepare Names to Screen (Handle Aliases) 
        // We look at fullName AND any aliases provided
        const namesToCheck = [inputData.fullName];
        if (Array.isArray(inputData.aliases)) {
            namesToCheck.push(...inputData.aliases);
        }

        // 5. Run Screening for ALL names
        let allMatches = [];
        namesToCheck.forEach(name => {
            const matches = screenName(name, watchlistData);
            allMatches.push(...matches);
        });

        // Sort all results by score (descending) to find the single best match
        allMatches.sort((a, b) => b.score - a.score);
        
        // The "Best Match" is the top one after sorting everything
        const bestMatch = allMatches.length > 0 ? allMatches[0] : null;
        
        // 6. Generate Output Data
        
        // Output A: Detailed JSON [cite: 19]
        // We take the top 3 from our combined list
        const detailedOutput = {
            userId,
            requestId,
            inputName: inputData.fullName,
            normalizationUsed: "lowercase, remove punctuation, sort tokens",
            top3Matches: allMatches.slice(0, 3) 
        };

        // Output B: Consolidated JSON [cite: 20]
        const consolidatedOutput = {
            requestId,
            outcome: bestMatch ? bestMatch.matchType : "NO_MATCH",
            bestMatchId: bestMatch ? bestMatch.watchlistId : null,
            score: bestMatch ? bestMatch.score : 0,
            timestamp: new Date().toISOString()
        };

        // 7. Write Files
        await writeJson(detailedPath, detailedOutput);
        await writeJson(consolidatedPath, consolidatedOutput);

        console.log(`[${requestId}] Success. Output written to: ${outputDir}`);
        
        // 8. Return Response [cite: 31]
        res.status(200).json({ 
            status: "success", 
            outputPath: outputDir 
        });

    } catch (error) {
        console.error(`[${requestId}] Server Error:`, error);
        res.status(500).json({ error: "Internal Processing Error" });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`🚀 Screening Service running on port ${PORT}`);
});
