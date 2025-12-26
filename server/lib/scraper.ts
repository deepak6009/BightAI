import axios from "axios";
import * as cheerio from "cheerio";

export interface ScrapedData {
  title: string;
  metaDescription: string;
  headers: string[];
  keywords: string[];
  content: string;
}

export async function scrapeWebsite(url: string): Promise<ScrapedData> {
  try {
    const response = await axios.get(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; AEO-Bot/1.0)",
      },
      timeout: 10000,
    });

    const $ = cheerio.load(response.data);

    // Extract title
    const title = $("title").text().trim() || "";

    // Extract meta description
    const metaDescription = $('meta[name="description"]').attr("content") || "";

    // Extract all headers (H1, H2, H3)
    const headers: string[] = [];
    $("h1, h2, h3").each((_, el) => {
      const text = $(el).text().trim();
      if (text) headers.push(text);
    });

    // Extract keywords from meta
    const metaKeywords = $('meta[name="keywords"]').attr("content") || "";
    const keywords = metaKeywords
      .split(",")
      .map((k) => k.trim())
      .filter((k) => k.length > 0);

    // Extract main content (paragraphs)
    const contentParts: string[] = [];
    $("p").each((_, el) => {
      const text = $(el).text().trim();
      if (text && text.length > 20) {
        contentParts.push(text);
      }
    });
    const content = contentParts.slice(0, 10).join(" ");

    return {
      title,
      metaDescription,
      headers: headers.slice(0, 15),
      keywords,
      content: content.slice(0, 2000),
    };
  } catch (error) {
    console.error("Scraping error:", error);
    throw new Error("Failed to scrape website. Please check the URL and try again.");
  }
}
