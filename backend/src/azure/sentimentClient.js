import { TextAnalyticsClient, AzureKeyCredential } from "@azure/ai-text-analytics";

let textClient = null;

export function isSentimentEnabled() {
    const endpoint = process.env.AZURE_LANGUAGE_ENDPOINT || "";
    const key = process.env.AZURE_LANGUAGE_KEY || "";
    const enabled = endpoint.trim().length > 0 && key.trim().length > 0;

    console.log(
        "[Sentiment] isSentimentEnabled?",
        "endpointLen=",
        endpoint.trim().length,
        "=>",
        enabled
    );

    return enabled;
}

function getTextClient() {
    if (textClient) return textClient;

    const endpoint = process.env.AZURE_LANGUAGE_ENDPOINT;
    const key = process.env.AZURE_LANGUAGE_KEY;

    if (!endpoint || !key) {
        throw new Error("Text Analytics not configured (endpoint/key missing)");
    }

    textClient = new TextAnalyticsClient(
        endpoint,
        new AzureKeyCredential(key)
    );

    console.log("[Sentiment] Text Analytics client created");
    return textClient;
}

export async function analyzeSentimentForText(text) {
    const clean = (text || "").trim();
    if (!clean || !isSentimentEnabled()) {
        return { sentiment: null, keyPhrases: [] };
    }

    try {
        const client = getTextClient();
        const docs = [clean];

        const sentimentResult = await client.analyzeSentiment(docs);
        const sentiment = sentimentResult[0]?.sentiment || null;

        let keyPhrases = [];
        try {
            const kpResult = await client.extractKeyPhrases(docs);
            keyPhrases = kpResult[0]?.keyPhrases || [];
        } catch (err) {
            console.warn("[Sentiment] Key phrase extraction failed:", err.message);
        }

        console.log("[Sentiment] Result:", sentiment, keyPhrases);
        return { sentiment, keyPhrases };
    } catch (err) {
        console.error("[Sentiment] Error analyzing text:", err.message);
        return { sentiment: null, keyPhrases: [] };
    }
}
