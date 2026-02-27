import { XMLParser } from "fast-xml-parser";
import { Article } from "../models/Article.js";

const SITEMAP_URL = "https://www.ndtv.com/sitemap/google-news-sitemap";

const parser = new XMLParser({
   attributeNamePrefix: "@_",
   ignoreAttributes: false,
});

async function fetchSiteMap(url = SITEMAP_URL) {
    try {
        const data = await fetch(url);
        if (!data.ok) {
            throw new Error(`Failed to fetch sitemap: ${data.status}`);
        }
        const text = await data.text();
        let parsed;

        try {
            parsed = parser.parse(text);
        } catch (error) {
            console.error("Error parsing sitemap:", error);
            return;
        }

        const urlset = parsed?.urlset?.url;
        if (!urlset) {
            console.error("Invalid sitemap format");
            return;
        }

        const entries = Array.isArray(urlset) ? urlset : [urlset];

        const ops = entries.map((entry) => {
            const article = extractArticles(entry);
            if (!article) return null;

            return {
                updateOne: {
                    filter: { url: article.url },
                    update: { $setOnInsert: article },
                    upsert: true,
                }
            };
        }).filter(Boolean);

        if (ops.length > 0) {
            await Article.bulkWrite(ops, { ordered: false });
        }
    } catch (error) {
        console.error("Error fetching sitemap:", error);
    }
}

function extractArticles(entry) {
    const url = entry?.loc;
    if (!url) return null;

    const news = entry?.["news:news"] ?? {};
    const title = news?.["news:title"] ?? "";
    const publicationDate = news?.["news:publication_date"] ?? "";
    const keywords = news?.["news:keywords"] ?? "";

    let publishedDate = null;
    if (publicationDate) {
        const d = new Date(publicationDate);
        publishedDate = isNaN(d.getTime()) ? null : d;
    }

    if (!publishedDate) return null;

    const keyWordsArr = keywords ?
        keywords
            .split(",")
            .map((k) => k.trim())
            .filter(Boolean)
        : [];

    return {
        url,
        title,
        publicationDate: publishedDate,
        keywords: keyWordsArr,
        ingestedAt: new Date(),
    };
}

let intervalId;

export const startIngester = (intervalMs = 300000) => {
    fetchSiteMap();
    intervalId = setInterval(fetchSiteMap, intervalMs);
};

export const stopIngester = () => {
    if (intervalId) clearInterval(intervalId);
};
