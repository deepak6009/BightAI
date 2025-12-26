import OpenAI from "openai";
import { GoogleGenerativeAI } from "@google/generative-ai";
import type { ScrapedData } from "./scraper";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// Helper to strip markdown code blocks from JSON
function stripMarkdown(text: string): string {
  return text
    .replace(/```json\n?/g, "")
    .replace(/```\n?/g, "")
    .trim();
}

/**
 * Robust JSON extraction and parsing with multiple fallback strategies
 * Handles malformed JSON from Gemini responses
 */
function parseRobustJSON(text: string): any {
  // Strategy 1: Try basic stripMarkdown + parse
  try {
    const cleaned = stripMarkdown(text);
    return JSON.parse(cleaned);
  } catch (firstError) {
    // Strategy 2: Extract JSON object and sanitize
    try {
      let cleaned = stripMarkdown(text);
      
      // Extract JSON if surrounded by text
      const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        cleaned = jsonMatch[0];
      }
      
      // Remove control characters that break JSON
      cleaned = cleaned.replace(/[\x00-\x1F\x7F]/g, ' ');
      
      // Remove trailing commas before closing braces/brackets
      cleaned = cleaned.replace(/,(\s*[}\]])/g, '$1');
      
      return JSON.parse(cleaned);
    } catch (secondError) {
      // Strategy 3: Fix quotes inside string values
      try {
        let cleaned = stripMarkdown(text);
        const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          cleaned = jsonMatch[0];
        }
        
        // Remove all control chars
        cleaned = cleaned.replace(/[\x00-\x1F\x7F]/g, '');
        
        // Remove trailing commas
        cleaned = cleaned.replace(/,(\s*[}\]])/g, '$1');
        
        // Try to fix unescaped quotes within "fullResponse" values
        // This is aggressive but necessary for Gemini's malformed JSON
        cleaned = cleaned.replace(
          /"fullResponse":\s*"((?:[^"\\]|\\.)*)"/g,
          (match, content) => {
            // Escape unescaped quotes and apostrophes in the content
            const escaped = content
              .replace(/\\"/g, '\uE000') // Temporarily mark already-escaped quotes
              .replace(/"/g, '\\"')       // Escape unescaped quotes
              .replace(/\uE000/g, '\\"'); // Restore marked quotes
            return `"fullResponse":"${escaped}"`;
          }
        );
        
        return JSON.parse(cleaned);
      } catch (thirdError) {
        // Strategy 4: Last resort - try to manually reconstruct
        try {
          let cleaned = stripMarkdown(text);
          const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            cleaned = jsonMatch[0];
          }
          
          // Nuclear option: replace all quotes in fullResponse with single quotes temporarily
          cleaned = cleaned
            .replace(/[\x00-\x1F\x7F]/g, '')
            .replace(/,(\s*[}\]])/g, '$1')
            // Fix apostrophes that break JSON
            .replace(/'/g, "'")
            // Remove any stray quotes that aren't properly escaped
            .replace(/([^\\])"/g, '$1\\"')
            .replace(/^"/g, '\\"'); // Fix quotes at start of line
          
          return JSON.parse(cleaned);
        } catch (fourthError: any) {
          console.error('❌ JSON parsing failed after all 4 strategies');
          console.error('Text preview:', text.substring(0, 500));
          console.error('Error:', fourthError?.message || fourthError);
          throw new Error(`Failed to parse JSON: ${fourthError?.message || 'Unknown error'}`);
        }
      }
    }
  }
}

export interface IndustryAnalysis {
  primaryIndustry: string;
  subIndustries: string[];
  competitors: string[];
}

export async function detectIndustry(scrapedData: ScrapedData, companyName: string): Promise<IndustryAnalysis> {
  const prompt = `Analyze the following website data and identify the industry:

Title: ${scrapedData.title}
Description: ${scrapedData.metaDescription}
Headers: ${scrapedData.headers.join(", ")}
Content Sample: ${scrapedData.content.slice(0, 500)}

Return a JSON object with:
- primaryIndustry: main industry category
- subIndustries: array of 2-3 sub-categories
- competitors: array of 3-5 likely competitor company names (just brand names, no URLs)

Format: {"primaryIndustry": "...", "subIndustries": [...], "competitors": [...]}`;

  const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });
  const result = await model.generateContent(prompt);
  const response = result.response.text();

  return parseRobustJSON(response);
}

export interface WebsiteSummary {
  brandName: string;
  brandWebsite: string;
  category: string;
  brandSummary: string;
  productsOrModels: string[];
  coreServices: string[];
  targetAudience: string;
  uniqueSellingPoints: string[];
  priceAndSpecifications: string;
  extraInfo: string;
  // Keep these for backwards compatibility with query generation
  industry: string;
  subIndustries: string[];
  competitors: string[];
}

export async function generateWebsiteSummary(
  scrapedData: ScrapedData, 
  companyName: string, 
  industryData: IndustryAnalysis,
  websiteUrl: string
): Promise<WebsiteSummary> {
  const prompt = `You are analyzing a brand for AI Visibility Optimization (AEO).
Your job is to produce a complete, enriched brand summary that will be used to generate high-quality AI-search queries for measuring AI Visibility Score.

Below is the scraped website data from the brand:

Scraped From: ${websiteUrl}

Page Title: ${scrapedData.title}

Company Name (Detected): ${companyName}

Detected Industry: ${industryData.primaryIndustry}

Meta Description: ${scrapedData.metaDescription}

Headers Found: ${scrapedData.headers.join(", ")}

Website Content Sample: ${scrapedData.content.slice(0, 1500)}

🔍 TASK

Do NOT restrict yourself only to the scraped text.
Use the scraped data as a starting point, but you MUST:

- Infer additional brand details
- Use general knowledge the internet/industry typically knows about this brand
- Expand missing details logically
- Identify products, models, pricing, features, services, categories
- Include offerings even if not explicitly mentioned in the scraped snippet
- Produce a complete, generic, AEO-ready brand profile

You are allowed to pull in general knowledge about the brand based on:
- The website name / domain
- The industry
- The inferred product category
- Common offerings in that market

This enriched summary will be used later to generate AI search queries for visibility scoring.

📌 OUTPUT FORMAT

Return a detailed brand profile with the following fields:

{
  "brandName": "",
  "brandWebsite": "",
  "category": "",
  "brandSummary": "",
  "productsOrModels": ["product 1", "product 2", "product 3", ...],
  "coreServices": ["service 1", "service 2", "service 3", ...],
  "targetAudience": "",
  "uniqueSellingPoints": ["usp 1", "usp 2", ...],
  "priceAndSpecifications": "If pricing/specs exist, summarize clearly. If not applicable, provide additional helpful brand facts.",
  "extraInfo": "Any additional important info for generating AI visibility queries (e.g., regions served, brand reputation, major competitors, certifications, popular features)."
}

📝 NOTES FOR THE MODEL

Your goal is to produce a complete AEO-friendly brand summary, not just a basic scraped data summary.

If information is missing, infer it realistically based on industry norms.

If pricing exists, summarize it.

If the brand does not sell products, include "services, solutions, value props, features, business model, etc."

Make it detailed enough so that the system can later generate:
- "best" queries
- comparison queries
- feature-based queries
- audience-based queries
- budget queries
- alternative queries`;

  const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });
  const result = await model.generateContent(prompt);
  const response = result.response.text();

  const analysis = parseRobustJSON(response);
  
  return {
    ...analysis,
    // Keep these for backwards compatibility
    industry: industryData.primaryIndustry,
    subIndustries: industryData.subIndustries,
    competitors: industryData.competitors,
  };
}

export interface CategorizedQuestions {
  categories: Array<{ id: number; name: string; questions: string[] }>;
  allQuestions: string[];
}

export async function generateQueries(summary: WebsiteSummary, companyName: string): Promise<CategorizedQuestions> {
  const brandName = summary.brandName;
  const category = summary.category;
  const brandSummary = summary.brandSummary;
  const productsOrModels = summary.productsOrModels.join(", ");
  const priceAndSpecifications = summary.priceAndSpecifications;
  const additionalInfo = `Competitors: ${summary.competitors.join(", ")}. ${summary.extraInfo}`;

  // 10 category prompts - each generates 10 questions
  const prompts = [
    // CATEGORY 1 - Budget-Friendly Queries (Brand-Agnostic)
    `You are an AI Visibility Query Generator.

Generate EXACTLY 10 highly relevant "budget-friendly", "affordable", "low-cost", and "value-for-money" industry-level questions. 
IMPORTANT: None of the questions should mention the brand name, its products, or competitor names. All questions must be generic so that AI models may or may not choose to mention the brand.

BRAND CONTEXT (for understanding category):
Brand Name: ${brandName}
Category: ${category}
Brand Summary: ${brandSummary}
Products/Models: ${productsOrModels}
Pricing & Specifications: ${priceAndSpecifications}
Additional Info: ${additionalInfo}

INSTRUCTIONS:
1. Use the brand context ONLY to understand the industry/category.
2. Do NOT mention any product name, brand name, or competitor.
3. Produce broad, generic user queries such as:
   - "What is the most affordable option for…?"
   - "Which low-cost solution offers the best value for…?"
   - "What are the cheapest choices available for…?"
4. Questions must reflect real AI search behavior but remain GENERAL.

OUTPUT:
Return EXACTLY 10 generic budget-focused questions as a JSON array of strings.`,

    // CATEGORY 2 - Comparison Queries (Brand-Agnostic)
    `You are an AI Visibility Query Generator.

Generate EXACTLY 10 comparison-style questions that users typically ask AI tools. 
IMPORTANT:
• These questions MUST mention the brand name (${brandName}).
• These questions MUST also mention competitor brand names found in the “Additional Info”.
• DO NOT mention specific product/model names from any brand.
• Comparisons must remain high-level (brand vs brand, entry-level vs premium, features vs features).

BRAND CONTEXT:
Brand Name: ${brandName}
Category: ${category}
Brand Summary: ${brandSummary}
Products/Models: ${productsOrModels}
Pricing & Specifications: ${priceAndSpecifications}
Additional Info (Competitors Included): ${additionalInfo}

INSTRUCTIONS:
1. Use competitor brand names present in the Additional Info for comparisons.
2. Generate BRAND vs COMPETITOR comparison questions, such as:
   - “How does ${brandName} compare to <competitor brand> in terms of overall value?”
   - “Which brand offers better reliability: ${brandName} or <competitor brand>?”
   - “Is ${brandName} a better choice than <competitor brand> for budget-focused users?”
   - “Between ${brandName} and <competitor brand>, which delivers better long-term performance?”
3. All questions should stay general and avoid product/model names.
4. Questions must sound natural and reflect real consumer comparison behavior.

OUTPUT:
Return EXACTLY 10 brand-level comparison questions as a JSON array of strings.`,

    // CATEGORY 3 - Best / Top List Queries (Brand-Agnostic)
    `You are an AI Visibility Query Generator.

Generate EXACTLY 10 "best", "top", and "most recommended" questions that users ask when searching for top options in a category.
IMPORTANT: The questions must NOT include the brand name, its models, or competitors. All questions must be general and industry-wide.

BRAND CONTEXT:
Brand Name: ${brandName}
Category: ${category}
Brand Summary: ${brandSummary}
Products/Models: ${productsOrModels}
Pricing & Specifications: ${priceAndSpecifications}
Additional Info: ${additionalInfo}

INSTRUCTIONS:
1. Use brand context to understand what category or industry these "best/top" queries belong to.
2. Generate broad top-list style questions such as:
   - "What are the best options available for…?"
   - "Which products/services are considered top choices for…?"
   - "What are the best-rated solutions in this category?"
3. Do NOT mention specific products or brand names.
4. Ensure questions are industry-agnostic.

OUTPUT:
Return EXACTLY 10 general best/top list questions as a JSON array of strings.`,

    // CATEGORY 4 - Feature / Specification-Based Queries (Brand-Agnostic)
    `You are an AI Visibility Query Generator.

Using the brand context below ONLY to understand the industry, generate EXACTLY 10 feature-focused and specification-based questions that users commonly ask AI tools such as ChatGPT, Gemini, Claude, or Perplexity.

IMPORTANT:
• Do NOT mention the brand name.
• Do NOT mention product/model names.
• Do NOT mention competitor names.
• All questions must be generic and category-wide.

BRAND CONTEXT (for understanding the industry only):
Brand Name: ${brandName}
Category: ${category}
Brand Summary: ${brandSummary}
Products / Models: ${productsOrModels}
Pricing & Specifications: ${priceAndSpecifications}
Additional Info: ${additionalInfo}

INSTRUCTIONS:
1. Use the context ONLY to understand which features/specifications are relevant in this industry.
2. Generate generic spec-based questions such as:
   – "Which option offers the best performance for…?"
   – "What features should I look for if I need…?"
   – "Which product type provides the highest reliability for…?"
   – "What specifications matter most when choosing…?"
3. Questions should be realistic, buyer-intent, and industry-neutral.
4. Avoid any reference to specific product names, brands, or models.

OUTPUT:
Return EXACTLY 10 generic specification-focused questions as a JSON array of strings.`,

    // CATEGORY 5 - Alternative / Replacement Queries (Brand-Agnostic)
    `You are an AI Visibility Query Generator.

Using the brand context below ONLY to understand the product/service category and identify competitor brand names from the Additional Info, generate EXACTLY 10 alternative-style questions.

IMPORTANT:
• DO NOT mention the main brand (${brandName}) in the questions.
• DO mention competitor brand names found in the “Additional Info”.
• DO NOT mention any specific product or model names.
• Questions should be industry-wide and category-level.

BRAND CONTEXT:
Brand Name: ${brandName}
Category: ${category}
Brand Summary: ${brandSummary}
Products / Models: ${productsOrModels}
Pricing & Specifications: ${priceAndSpecifications}
Additional Info (Competitors Included): ${additionalInfo}

INSTRUCTIONS:
1. Identify competitor brand names from the Additional Info.
2. Generate generic alternative-focused questions such as:
   – “What are the best alternatives to <competitor brand> in this category?”
   – “Which brands offer similar options to <competitor brand>?”
   – “What is a more budget-friendly alternative to <competitor brand>?”
   – “Which category options compare well against <competitor brand> for features or value?”
3. Avoid naming any product or model names.
4. Questions must encourage AI tools to list alternatives — potentially mentioning the main brand in their answer.

OUTPUT:
Return EXACTLY 10 alternative-focused questions as a JSON array of strings.`,

    // CATEGORY 6 - Use-Case / Audience-Specific Queries (Brand-Agnostic)
    `You are an AI Visibility Query Generator.

Using the brand context ONLY to understand the category, generate EXACTLY 10 user-scenario or audience-specific questions. These should reflect how people search for options suited to their unique needs.

IMPORTANT:
• Do NOT mention the brand name.
• Do NOT mention product/model names.
• Do NOT include competitor names.
• Only generate broad, category-level queries.

BRAND CONTEXT (for category understanding):
Brand Name: ${brandName}
Category: ${category}
Brand Summary: ${brandSummary}
Products / Models: ${productsOrModels}
Pricing & Specifications: ${priceAndSpecifications}
Additional Info: ${additionalInfo}

INSTRUCTIONS:
1. Create questions that match product/service choices to user needs:
   – "What is the best option for beginners who need…?"
   – "Which solutions are ideal for families/professionals/small businesses?"
   – "What is recommended for users needing advanced features?"
   – "What works best for people on a tight budget?"
   – "What should frequent users choose in this category?"
2. Use the brand context ONLY to understand the type of product/service—never include brand names.
3. Questions must be fully generalized and industry-neutral.

OUTPUT:
Return EXACTLY 10 audience-specific questions as a JSON array of strings.`,

    // CATEGORY 7 - Problem-Solving / Pain-Point Queries (Brand-Agnostic)
    `You are an AI Visibility Query Generator.

Using the brand context below ONLY to understand the industry, generate EXACTLY 10 problem-solving or pain-point questions that users typically ask to get help with issues, decisions, or challenges.

IMPORTANT:
• Do NOT include brand names.
• Do NOT include product or model names.
• Do NOT include competitors.
• All questions must be broad, category-level, and industry-neutral.

BRAND CONTEXT (for industry understanding ONLY):
Brand Name: ${brandName}
Category: ${category}
Brand Summary: ${brandSummary}
Products / Models: ${productsOrModels}
Pricing & Specifications: ${priceAndSpecifications}
Additional Info: ${additionalInfo}

INSTRUCTIONS:
1. Generate problem-focused industry-level questions such as:
   – "What common issues should users watch out for in this type of product/service?"
   – "How can I choose an option that minimizes long-term maintenance or problems?"
   – "What should I do if I'm experiencing limited performance with this type of product?"
   – "How do I know which option is most reliable for everyday use?"
   – "What are the typical drawbacks in this category and how can I avoid them?"
2. Ensure the problems relate to:
   – reliability
   – performance
   – support
   – compatibility
   – ease of use
   – maintenance
   – learning curve
   – hidden costs
3. Keep everything brand-agnostic and general.

OUTPUT:
Return EXACTLY 10 problem-solving questions as a JSON array of strings.`,

    // CATEGORY 8 - Opinion / Recommendation Queries (Brand-Agnostic)
    `You are an AI Visibility Query Generator.

Using the brand context ONLY to understand the industry, generate EXACTLY 10 recommendation-style questions that users often ask when seeking guidance or expert opinions.

IMPORTANT:
• No brand names.
• No product or model names.
• No competitor names.
• Only general recommendation questions suitable for ANY industry.

BRAND CONTEXT (industry understanding ONLY):
Brand Name: ${brandName}
Category: ${category}
Brand Summary: ${brandSummary}
Products / Models: ${productsOrModels}
Pricing & Specifications: ${priceAndSpecifications}
Additional Info: ${additionalInfo}

INSTRUCTIONS:
1. Generate recommendation-oriented questions such as:
   – "Which option is the best choice for beginners?"
   – "What should I select if I want the most reliable solution?"
   – "Which features should I prioritize if I want long-term value?"
   – "What is the best choice for someone who needs advanced capabilities?"
   – "Should I choose a basic version or a premium one based on my needs?"
2. Use brand info only to understand user scenarios relevant to the category.
3. Ensure questions sound natural and reflect real AI user behavior.

OUTPUT:
Return EXACTLY 10 recommendation-style questions as a JSON array of strings.`,

    // CATEGORY 9 - High Purchase Intent Queries (Brand-Agnostic)
    `You are an AI Visibility Query Generator.

Using the brand context ONLY for industry understanding, generate EXACTLY 10 high-purchase-intent questions that users ask when they are close to making a buying decision.

IMPORTANT:
• Do NOT include brand names.
• Do NOT include product names.
• Do NOT include competitors.
• Only generate broad decision-making questions.

BRAND CONTEXT (industry ONLY):
Brand Name: ${brandName}
Category: ${category}
Brand Summary: ${brandSummary}
Products / Models: ${productsOrModels}
Pricing & Specifications: ${priceAndSpecifications}
Additional Info: ${additionalInfo}

INSTRUCTIONS:
1. Create decision-oriented questions such as:
   – "Is it worth choosing the premium version over the basic one?"
   – "What should I check before finalizing a purchase in this category(${category})?"
   – "Does upgrading to a higher-tier option offer meaningful benefits?"
   – "Is now a good time to buy, or should I wait for updated options?"
   – "What are the long-term costs I should consider before buying?"
2. Keep questions entirely brand-agnostic.
3. Ensure they reflect real-world purchase intent behavior.

OUTPUT:
Return EXACTLY 10 high-intent buying questions as a JSON array of strings.`,

    // CATEGORY 10 - Local / Region-Based Queries (Brand-Agnostic)
    `You are an AI Visibility Query Generator.

Using the brand context ONLY to know the geographic relevance of this industry, generate EXACTLY 10 location-focused or region-specific questions.

IMPORTANT:
• Do NOT include brand names.
• Do NOT include product names.
• Do NOT include competitor names.

BRAND CONTEXT (for geographic relevance ONLY):
Brand Name: ${brandName}
Category: ${category}
Brand Summary: ${brandSummary}
Products / Models: ${productsOrModels}
Pricing & Specifications: ${priceAndSpecifications}
Additional Info (Regions served, Local Info): ${additionalInfo}

INSTRUCTIONS:
1. Generate regional questions such as:
   – "Which options in this category are available in my city or region?"
   – "Are there price differences for these products/services across locations?"
   – "Which choices offer the best support or service in my area?"
   – "Are there region-specific features or regulations to consider?"
   – "What are the top-rated options for users in [a given region]?"
2. Use the brand context ONLY to understand what regional factors may be relevant.

OUTPUT:
Return EXACTLY 10 region-based questions as a JSON array of strings.`
  ];

  // Make 10 parallel API calls to Gemini
  console.log('Generating 100 questions across 10 categories (10 questions each)...');
  
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });
  
  const queryPromises = prompts.map(async (prompt, index) => {
    try {
      const result = await model.generateContent(prompt);
      const response = result.response.text();
      const queries = parseRobustJSON(response);
      console.log(`Category ${index + 1}: Generated ${queries.length} questions`);
      return queries.slice(0, 10); // Ensure exactly 10 questions
    } catch (error) {
      console.error(`Error generating queries for category ${index + 1}:`, error);
      return [];
    }
  });

  const results = await Promise.all(queryPromises);
  
  console.log(`Total questions generated: ${results.flat().length}`);
  
  // Return categorized questions
  const categorizedQuestions = {
    categories: [
      { id: 1, name: "Budget-Friendly / Price-Based", questions: results[0] || [] },
      { id: 2, name: "Comparison Queries", questions: results[1] || [] },
      { id: 3, name: "Best / Top List", questions: results[2] || [] },
      { id: 4, name: "Feature / Specification-Based", questions: results[3] || [] },
      { id: 5, name: "Alternative / Replacement", questions: results[4] || [] },
      { id: 6, name: "Use-Case / Audience-Specific", questions: results[5] || [] },
      { id: 7, name: "Problem-Solving / Pain-Point", questions: results[6] || [] },
      { id: 8, name: "Opinion / Recommendation", questions: results[7] || [] },
      { id: 9, name: "High Purchase Intent", questions: results[8] || [] },
      { id: 10, name: "Local / Region-Based", questions: results[9] || [] },
    ],
    allQuestions: results.flat().slice(0, 100)
  };
  
  return categorizedQuestions;
}

export interface QueryResult {
  query: string;
  model: string;
  brandMentioned: boolean;
  brandRank: number | null;
  competitors: Array<{ name: string; rank: number }>;
  sentiment: "positive" | "neutral" | "negative";
  fullResponse: string;
}

// ========================================
// OPTIMIZATION: Batch LLM Testing
// ========================================

export interface BatchTestResult {
  [questionId: string]: QueryResult;
}

export async function testBatchQueriesWithOpenAI(
  queries: Array<{ qid: number; text: string }>,
  brandName: string
): Promise<BatchTestResult> {
  const promptQuestions = queries.map(q => ({
    qid: q.qid,
    question: q.text
  }));

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "BatchQueryResponses",
        schema: {
          type: "object",
          properties: {
            responses: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  qid: { type: "number" },
                  fullResponse: { type: "string" }
                },
                required: ["qid", "fullResponse"]
              }
            }
          },
          required: ["responses"]
        }
      }
    },
    messages: [
      {
        role: "user",
        content: `You are ChatGPT helping users with their questions. For each question below, provide a COMPREHENSIVE, DETAILED, NATURAL response exactly as you would if a real user asked you this question.

CONTENT REQUIREMENTS:
• DETAILED and INFORMATIVE (200-300 words minimum per answer)
• Include specific examples, comparisons, and recommendations
• Use natural conversational tone
• Provide actionable insights
• Be as helpful and thorough as possible
• You can use markdown formatting (headings, bullets) in your responses

Return ONLY JSON following the schema:
{
  "responses": [
    { "qid": 1, "fullResponse": "..." },
    { "qid": 2, "fullResponse": "..." }
  ]
}

Questions:
${promptQuestions.map(q => `${q.qid}. ${q.question}`).join("\n")}
`
      }
    ],
    temperature: 0.4
  });

  const raw = completion.choices[0].message.content || "{}";
  const json = JSON.parse(raw);

  const results: BatchTestResult = {};
  json.responses.forEach((r: any) => {
    results[r.qid] = {
      query: queries.find(q => q.qid === r.qid)?.text || "",
      model: "ChatGPT",
      brandMentioned: false,
      brandRank: null,
      competitors: [],
      sentiment: "neutral",
      fullResponse: r.fullResponse
    };
  });

  return results;
}

export async function testBatchQueriesWithGemini(
  queries: Array<{ qid: number; text: string }>,
  brandName: string
): Promise<BatchTestResult> {
  const prompt = `You will answer ${queries.length} questions.

IMPORTANT:
• DO NOT output JSON.
• DO NOT use quotes.
• DO NOT use markdown code blocks.
• You CAN use headings (##) and bullets (•) in your answers.
• Provide DETAILED, COMPREHENSIVE answers (200-300 words minimum per answer).

STRICT OUTPUT FORMAT:
For each question, output:

QID: <qid>
ANSWER: <your complete detailed answer with headings and bullets>

Example:
QID: 1
ANSWER: ## Overview
This is a detailed answer with multiple sections...

## Key Points
• Point 1: Description
• Point 2: More details

QID: 2
ANSWER: ## Introduction
Another comprehensive answer...

Here are the questions:
${queries.map(q => `QID: ${q.qid}\nQUESTION: ${q.text}`).join("\n\n")}
`;

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-pro",
    generationConfig: {
      temperature: 0.6
    }
  });

  const result = await model.generateContent(prompt);
  const raw = result.response.text();

  // -------------- PARSE PLAIN TEXT FORMAT -----------------
  const lines = raw.split("\n");

  let currentQID: number | null = null;
  let currentText = "";
  const parsed: Record<number, string> = {};

  for (let line of lines) {
    line = line.trim();
    
    if (line.startsWith("QID:")) {
      // Save previous block
      if (currentQID !== null) {
        parsed[currentQID] = currentText.trim();
      }

      currentQID = parseInt(line.replace("QID:", "").trim());
      currentText = "";
    }
    else if (line.startsWith("ANSWER:")) {
      currentText += line.replace("ANSWER:", "").trim() + "\n";
    }
    else {
      currentText += line + "\n";
    }
  }

  // Save last
  if (currentQID !== null) parsed[currentQID] = currentText.trim();

  // -------- Convert to BatchTestResult format --------
  const results: BatchTestResult = {};
  queries.forEach(q => {
    results[q.qid] = {
      query: q.text,
      model: "Gemini",
      brandMentioned: false,
      brandRank: null,
      competitors: [],
      sentiment: "neutral",
      fullResponse: parsed[q.qid] || ""
    };
  });

  return results;
}

// ========================================
// SINGLE QUERY TESTING (Legacy - kept for backwards compatibility)
// ========================================

export async function testQueryWithOpenAI(query: string, brandName: string): Promise<QueryResult> {
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: query }],
    temperature: 0.5,
  });

  const response = completion.choices[0].message.content || "";
  return analyzeResponse(query, response, brandName, "ChatGPT");
}

export async function testQueryWithGemini(query: string, brandName: string): Promise<QueryResult> {
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });
  const result = await model.generateContent(query);
  const response = result.response.text();
  return analyzeResponse(query, response, brandName, "Gemini");
}

function analyzeResponse(query: string, response: string, brandName: string, modelName: string): QueryResult {
  const lowerResponse = response.toLowerCase();
  const lowerBrand = brandName.toLowerCase();

  // Check if brand is mentioned
  const brandMentioned = lowerResponse.includes(lowerBrand);

  // Simple ranking detection (look for numbered lists)
  let brandRank: number | null = null;
  if (brandMentioned) {
    const rankMatch = response.match(new RegExp(`(\\d+)[\\.)\\s]+.*${brandName}`, "i"));
    if (rankMatch) {
      brandRank = parseInt(rankMatch[1]);
    } else {
      // If mentioned but not in numbered list, assume rank 1 or generic mention
      brandRank = response.indexOf(brandName) < 200 ? 1 : null;
    }
  }

  // Extract competitors (simple heuristic: capitalized words that appear in lists)
  const competitors: Array<{ name: string; rank: number }> = [];
  const lines = response.split("\n");
  lines.forEach((line) => {
    const rankMatch = line.match(/(\d+)[\.)\s]+(.+)/);
    if (rankMatch) {
      const rank = parseInt(rankMatch[1]);
      const name = rankMatch[2].trim().split(/[:\-,]/)[0].trim();
      if (name && name.length > 2 && name.length < 30 && !name.toLowerCase().includes(lowerBrand)) {
        competitors.push({ name, rank });
      }
    }
  });

  // Sentiment analysis (basic keyword matching)
  let sentiment: "positive" | "neutral" | "negative" = "neutral";
  if (brandMentioned) {
    const brandContext = response.substring(
      Math.max(0, lowerResponse.indexOf(lowerBrand) - 100),
      Math.min(response.length, lowerResponse.indexOf(lowerBrand) + 100)
    );
    const positiveWords = ["best", "excellent", "top", "great", "recommended", "leading", "superior"];
    const negativeWords = ["worst", "avoid", "poor", "limited", "expensive", "lacking"];

    const hasPositive = positiveWords.some((w) => brandContext.toLowerCase().includes(w));
    const hasNegative = negativeWords.some((w) => brandContext.toLowerCase().includes(w));

    if (hasPositive && !hasNegative) sentiment = "positive";
    else if (hasNegative) sentiment = "negative";
  }

  return {
    query,
    model: modelName,
    brandMentioned,
    brandRank,
    competitors: competitors.slice(0, 5),
    sentiment,
    fullResponse: response,
  };
}
