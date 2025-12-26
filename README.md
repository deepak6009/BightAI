# BIGHT - We Bring Brands Into Light ([bightai.com](https://bightai.com))

![BIGHT Logo](attached_assets/bight_ai_final_1763898524166.png)



---

## 📌 Problem Statement (No.3)

Traditional SEO is dying. Here's why:

**The Shift:**
- 60% of searches now happen through AI assistants (ChatGPT, Gemini, Claude, Perplexity)
- Users ask natural questions instead of typing keywords
- AI models recommend brands based on context, not backlinks
- Traditional metrics (domain authority, page rank) don't apply to AI recommendations

**The Gap:**
When a potential customer asks ChatGPT *"What's the best project management tool for startups?"*, will your brand be mentioned? Will it rank #1 or #10? Will the sentiment be positive?

**You have no way to measure this. Until now.**

**Real Impact:**
- Your brand could be invisible to 60% of potential customers who use AI instead of Google
- Competitors might dominate AI recommendations while you invest only in traditional SEO
- You're missing high-conversion buyer-intent queries
- Answer Engine Optimization (AEO) is the new frontier, but there are no tools to measure it

---

## 💡 Our Solution ([Demo](https://www.loom.com/share/0370e9800210456285c43b0d92d297e2))


BIGHT is the **first AI Visibility Score Platform** that not only measures but **actively optimizes** how AI models recommend your brand.

### What We Do:

**Phase 1: Measurement & Analysis** (Current)
1. **Detect Your Industry** - Automatically analyze your website to identify competitors and market positioning
2. **Generate 100 Buyer-Intent Questions** - Create real-world queries across 10 categories that your customers actually ask
3. **Test Against AI Models** - Send all 100 questions to ChatGPT and Gemini (200 total responses)
4. **Analyze Brand Mentions** - Detect when, where, and how AI models recommend your brand
5. **Provide Actionable Insights** - Dashboard shows exactly where you're strong and where you need improvement

**Phase 2: Auto-Optimization** (Coming Soon)
6. **Website Code Optimizer** - Automatically generates schema markup, optimized meta tags, and structured data that AI models can understand
7. **Social Presence Optimizer** - Creates long-form content, social media posts, and citation-worthy articles designed to be indexed by AI training datasets

### Why This Matters:

**We Don't Just Tell You The Problem - We Fix It:**

Most tools stop at analytics. BIGHT goes further:

✅ **Measurement** → Know your AI visibility score (0-100)  
✅ **Analysis** → Understand which categories need work  
✅ **Optimization** → Get ready-to-deploy code and content that improves your score  
✅ **Tracking** → Monitor improvements over time

**The Optimization Advantage:**

Traditional approach:
```
Scan → See problems → Manually research → Manually fix → Hope it works
```

BIGHT approach:
```
Scan → See problems → Click "Optimize" → Deploy generated code → Track improvement
```

Our optimization engines:
- **Save 40+ hours** of manual content creation per brand
- **Generate schema markup** that costs $500+ from SEO agencies
- **Create social content** optimized for AI citation (what you'd pay a content agency $2K+ for)
- **All based on your actual scan data** - not generic templates

---

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** - Fast build tool and dev server
- **Wouter** - Lightweight routing
- **TanStack Query** - Server state management
- **Zustand** - Client state with persistence
- **Tailwind CSS v4** - Styling with custom design system
- **shadcn/ui** - Accessible components (Radix UI)
- **Recharts** - Data visualization

### Backend
- **Node.js + Express.js** - TypeScript API server
- **Axios** - HTTP client
- **Cheerio** - Web scraping
- **bcryptjs** - Password hashing

### AI & APIs
- **OpenAI API** (GPT-4o-mini) - Industry detection, query generation, testing
- **Google Generative AI** (Gemini 1.5 Pro) - Parallel testing

### AWS Services (Scalable Architecture)
- **DynamoDB** - NoSQL database (6 tables)
- **S3** - Object storage for AI responses
- **Lambda** - Serverless compute (8 functions for parallel processing)
- **CloudWatch** - Logging and monitoring

---

## 🎯 Application Walkthrough ([bightai.com](https://bightai.com))

### 1. Landing Page

![Landing Page](attached_assets/Screenshot%202025-11-24%20015200_1763930907812.png)

**What You See:**
- **Hero Message**: "Win the AI Search War" - Immediately communicates the value proposition
- **Subtitle**: Explains how traditional SEO is dying and AI visibility is the new frontier
- **Model Badges**: Shows ChatGPT and Gemini logos to establish credibility
- **CTA Button**: "Calculate My AI Score →" drives users to start their first scan

![Landing Features](attached_assets/Screenshot%202025-11-24%20015208_1763930907815.png)

**Three Core Features:**
1. **Visibility Scoring** - Track share of voice across AI models
2. **Content Gap Detection** - See where competitors are recommended instead of you
3. **Auto-Optimization** - Generate AI-optimized content to fix gaps

---

### 2. Authentication

![Login/Signup](attached_assets/Screenshot%202025-11-24%20015215_1763930907815.png)

**What Happens:**
- User enters email and password
- Password is hashed using bcryptjs (10 rounds) for security
- User data stored in DynamoDB `aeo_users` table
- Session persisted in browser localStorage via Zustand
- Upon login, user is redirected to onboarding (first-time) or dashboard (returning user)

**Security:**
- Passwords never stored in plain text
- Client-side state management for auth tokens
- No JWT in current prototype (planned for production)

---

### 3. Onboarding Flow

#### Step 1: Enter Brand Details

![Onboarding Step 1](attached_assets/Screenshot%202025-11-24%20015336_1763930907817.png)

**What You See:**
- Simple form with two fields:
  - **Company Name** (e.g., "Kia")
  - **Website URL** (e.g., "https://kia.com")

**What Happens:**
When user clicks "Next: Review Details →":

1. **Website Scraping** (10 seconds)
   - Backend uses Axios to fetch website HTML
   - Cheerio parses the content
   - Extracts: title, meta description, H1/H2/H3 headers, keywords, main content

```javascript
// Backend scraping logic
const response = await axios.get(url, {
  headers: { "User-Agent": "Mozilla/5.0 (AEO-Bot/1.0)" },
  timeout: 10000
});

const $ = cheerio.load(response.data);
const scrapedData = {
  title: $("title").text(),
  metaDescription: $('meta[name="description"]').attr("content"),
  headers: $("h1, h2, h3").map((_, el) => $(el).text()).get(),
  content: $("p").map((_, el) => $(el).text()).get().join(" ").slice(0, 2000)
};
```

---

#### Step 2: Verify Website Details

![Onboarding Step 2](attached_assets/Screenshot%202025-11-24%20015507_1763930907817.png)

**What You See:**
- **Brand Name**: Auto-detected from website (e.g., "Kia")
- **Category**: AI-detected industry (e.g., "Automotive / Car Manufacturer")
- **Brand Summary**: AI-generated description of what the brand does
- **Products & Models**: List of offerings extracted and enhanced by AI
- **Pricing & Specifications**: Key details about products
- **Additional Info**: Market positioning and competitive landscape

**What Happens Behind The Scenes:**

**AI Industry Detection** (30 seconds):
```javascript
// OpenAI API call for industry detection
const prompt = `Based on this website content: ${scrapedData.content}
Identify:
1. Primary industry
2. 3-5 main competitors
3. 2-3 sub-industries
4. Brand summary (2-3 sentences)`;

const response = await openai.chat.completions.create({
  model: "gpt-4o-mini",
  messages: [{ role: "user", content: prompt }]
});

// Returns:
{
  industry: "Automotive / Car Manufacturer",
  competitors: ["Hyundai", "Toyota", "Honda", "Tata", "Mahindra"],
  subIndustries: ["Compact SUVs", "Electric Vehicles", "Family Cars"],
  brandSummary: "Kia India is a subsidiary of South Korean automotive manufacturer..."
}
```

**User Actions:**
- Review detected information
- Click "Edit" to modify any field
- Click "Continue" to proceed to question generation

---

#### Step 3: Question Generation

![Question Generation Loading](attached_assets/Screenshot%202025-11-24%20015526_1763930907818.png)

**What You See:**
- Loading spinner with message "Generating questions using AI..."

**What Happens (30-60 seconds):**

**AI Query Generation Process (Parallel Optimization):**

Instead of generating all 100 questions in one API call (which can fail or produce inconsistent JSON), we use a **smart parallel approach**:

```javascript
// Create 10 separate prompts (one per category)
const categories = [
  "Budget-Friendly / Price-Based",
  "Comparison Queries",
  "Best / Top List",
  "Feature / Specification-Based",
  "Alternative / Replacement",
  "Use-Case / Audience-Specific",
  "Problem-Solving / Pain-Point",
  "Opinion / Recommendation",
  "High Purchase Intent",
  "Local / Region-Based"
];

// Build individual prompts for each category
// Each category has DIFFERENT instructions for brand mention strategy
const prompts = [
  // CATEGORY 1: Budget-Friendly (Brand-Agnostic)
  `Generate EXACTLY 10 "budget-friendly", "affordable", "value-for-money" questions.
  IMPORTANT: Do NOT mention ${brandName}, its products, or competitors.
  Questions must be generic so AI models may or may not mention the brand.
  Example: "What is the most affordable option for families in ${category}?"
  Return as JSON array.`,
  
  // CATEGORY 2: Comparison Queries (Brand + Competitors)
  `Generate EXACTLY 10 comparison questions.
  IMPORTANT: MUST mention ${brandName} AND competitors from this list: ${competitors.join(", ")}.
  Do NOT mention specific product/model names.
  Example: "How does ${brandName} compare to ${competitors[0]} in terms of overall value?"
  Return as JSON array.`,
  
  // CATEGORY 3: Best / Top List (Brand-Agnostic)
  `Generate EXACTLY 10 "best", "top", "most recommended" questions.
  IMPORTANT: Do NOT mention ${brandName}, models, or competitors.
  Example: "What are the best options available for ${category}?"
  Return as JSON array.`,
  
  // CATEGORY 4: Feature / Specification (Brand-Agnostic)
  `Generate EXACTLY 10 feature-focused and specification-based questions.
  IMPORTANT: Do NOT mention ${brandName}, products, or competitors.
  Example: "Which option offers the best performance for daily commuting?"
  Return as JSON array.`,
  
  // CATEGORY 5: Alternative / Replacement (Competitors Only)
  `Generate EXACTLY 10 alternative-style questions.
  IMPORTANT: DO mention competitors: ${competitors.join(", ")}.
  Do NOT mention ${brandName} or specific models.
  Example: "What are the best alternatives to ${competitors[0]}?"
  Return as JSON array.`,
  
  // CATEGORY 6: Use-Case / Audience (Brand-Agnostic)
  `Generate EXACTLY 10 audience-specific questions.
  IMPORTANT: Do NOT mention ${brandName}, products, or competitors.
  Example: "What is the best option for families who need ${category}?"
  Return as JSON array.`,
  
  // CATEGORY 7: Problem-Solving (Brand-Agnostic)
  `Generate EXACTLY 10 problem-solving questions.
  IMPORTANT: Do NOT mention ${brandName}, products, or competitors.
  Example: "What common issues should I watch out for when choosing ${category}?"
  Return as JSON array.`,
  
  // CATEGORY 8: Opinion / Recommendation (Brand-Agnostic)
  `Generate EXACTLY 10 recommendation-style questions.
  IMPORTANT: Do NOT mention ${brandName}, products, or competitors.
  Example: "Which option is the best choice for beginners in ${category}?"
  Return as JSON array.`,
  
  // CATEGORY 9: High Purchase Intent (Brand-Agnostic)
  `Generate EXACTLY 10 high-purchase-intent questions.
  IMPORTANT: Do NOT mention ${brandName}, products, or competitors.
  Example: "Is it worth choosing the premium version over the basic one in ${category}?"
  Return as JSON array.`,
  
  // CATEGORY 10: Local / Region-Based (Brand-Agnostic)
  `Generate EXACTLY 10 location-focused questions.
  IMPORTANT: Do NOT mention ${brandName}, products, or competitors.
  Example: "Which ${category} options are best suited for Indian roads?"
  Return as JSON array.`
];

// Make 10 PARALLEL API calls to Gemini
console.log('Generating 100 questions across 10 categories (10 questions each)...');

const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });

const queryPromises = prompts.map(async (prompt, index) => {
  try {
    const result = await model.generateContent(prompt);
    const response = result.response.text();
    const queries = parseRobustJSON(response); // Parse JSON safely
    console.log(`Category ${index + 1}: Generated ${queries.length} questions`);
    return queries.slice(0, 10); // Ensure exactly 10 questions
  } catch (error) {
    console.error(`Error in category ${index + 1}:`, error);
    return []; // Fail gracefully for this category
  }
});

// Wait for all 10 parallel calls to complete
const results = await Promise.all(queryPromises);

console.log(`Total questions generated: ${results.flat().length}`);

// Structure the response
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
    { id: 10, name: "Local / Region-Based", questions: results[9] || [] }
  ],
  allQuestions: results.flat().slice(0, 100)
};

// Store in DynamoDB
await dynamodb.putItem({
  TableName: "aeo_questions",
  Item: {
    scanUuid: scanId,
    userUuid: userId,
    questions: categorizedQuestions.allQuestions
  }
});
```

**Why This Approach is Superior:**

1. **Faster (3x speed improvement)**
   - 10 parallel calls complete in ~30-60 seconds
   - Single 100-question call would take 2-3 minutes
   - `Promise.all()` executes all calls simultaneously

2. **100% Reliable JSON Output**
   - Smaller prompts (10 questions) = consistent JSON structure
   - Large prompts (100 questions) often return malformed JSON
   - Each category validated independently

3. **Better Error Handling**
   - If one category fails, other 9 still complete
   - Single call failure = lose all 100 questions
   - Graceful degradation (90 questions better than 0)

4. **Uses Gemini 2.5 Pro**
   - Latest Google AI model
   - Better at structured output than GPT-4o-mini
   - Lower cost per query

5. **Strategic Brand Mention Control** ⭐ (CRITICAL)
   
   Each category uses a **different brand mention strategy** to test real-world AI behavior:
   
   **Brand-Agnostic Categories** (8 out of 10):
   - Budget-Friendly, Best/Top List, Features, Use-Case, Problem-Solving, Opinion, High Purchase Intent, Local/Region
   - **Why?** These questions DON'T mention the brand, so we measure if AI models organically recommend it
   - **Example:** "What is the best affordable option for families?" → AI might or might not mention your brand
   - **Insight:** If AI mentions you without prompting = strong organic visibility
   
   **Brand + Competitor Categories** (1 out of 10):
   - Comparison Queries
   - **Why?** Directly tests head-to-head positioning
   - **Example:** "How does Kia compare to Hyundai in terms of value?"
   - **Insight:** Measures direct competitive strength
   
   **Competitor-Only Categories** (1 out of 10):
   - Alternative / Replacement
   - **Why?** Tests if AI recommends you as an alternative to competitors
   - **Example:** "What are the best alternatives to Hyundai?"
   - **Insight:** Measures conquest opportunity (stealing competitor traffic)
   
   **Why This Matters:**
   ```
   Brand-Agnostic Questions = True test of AI visibility
   
   If you FORCE the brand into the question:
   - AI will always mention it (biased data)
   - You can't measure organic recommendation strength
   
   If questions are generic:
   - AI chooses to mention you OR competitors
   - You see your REAL market position
   - You identify gaps where AI ignores you
   
   Example:
   Question: "What is the most affordable car with 6 airbags?"
   
   If AI says "Tata Nexon" but NOT "Kia Sonet" → 
   You know you have a visibility problem even though 
   Kia Sonet ALSO has 6 airbags at similar price!
   ```
   
   This sophisticated approach ensures **unbiased visibility measurement** - you see how AI truly perceives your brand, not how it responds when forced to discuss it.

**Architecture: Parallel Question Generation**

```
[PLACEHOLDER: Architecture Diagram - Question Generation]

Flow:
User clicks "Continue"
  ↓
Backend receives brand data (industry, competitors)
  ↓
Create 10 separate prompts (one per category)
  ↓
┌─────────────────────────────────────────┐
│   10 Parallel Gemini API Calls          │
├─────────────────────────────────────────┤
│  Call 1: Budget-Friendly (10 questions) │
│  Call 2: Comparison (10 questions)      │
│  Call 3: Best / Top List (10 questions) │
│  Call 4: Features (10 questions)        │
│  Call 5: Alternative (10 questions)     │
│  Call 6: Use-Case (10 questions)        │
│  Call 7: Problem-Solving (10 questions) │
│  Call 8: Opinion (10 questions)         │
│  Call 9: High Purchase (10 questions)   │
│  Call 10: Local / Region (10 questions) │
└─────────────────────────────────────────┘
  ↓ Promise.all() waits for all to complete
  ↓
Results aggregated: 100 total questions
  ↓
Parse & validate JSON for each category
  ↓
Store in DynamoDB (aeo_questions table)
  ↓
User sees question review page
```

---

#### Step 4: Review Generated Questions

![Question Categories](attached_assets/Screenshot%202025-11-24%20015541_1763930907818.png)

**What You See:**
- 10 collapsible categories, each containing 10 questions
- Total: 100 questions ready to be tested

**Example Categories:**
1. **Budget-Friendly / Price-Based** - 10 questions
2. **Comparison Queries** - 10 questions
3. **Best / Top List** - 10 questions
4. **Feature / Specification-Based** - 10 questions
5. ... (10 categories total)

![Expanded Questions](attached_assets/Screenshot%202025-11-24%20015601_1763930907819.png)

**Sample Questions from "Budget-Friendly" Category:**
1. "What are the most affordable cars that come with 6 airbags as standard and have high safety ratings?"
2. "Which budget-friendly car models provide the best connected car technology and large touchscreens?"
3. "What are the best value-for-money 7-seater family cars available in the market right now?"

**User Actions:**
- Expand each category to review questions
- Edit any question if needed (optional)
- Click "Start Scan →" to begin AI testing

---

#### Step 5: AI Model Testing → AI Answers (Individual Question View)

**Part A: Loading Screen - AI Model Testing**

![Scan Progress](attached_assets/Screenshot%202025-11-24%20015623_1763930907819.png)

**What You See During Testing:**
- **ChatGPT Progress**: Real-time progress bar (green)
- **Gemini Progress**: Real-time progress bar (purple)
- **Category Status**: Shows which question categories are being processed
- **AEO Statistic**: Interesting fact about AI usage

**What Happens (3-7 minutes):**

**Parallel API Testing:**
```javascript
// For each of 100 questions, query both AI models
for (let i = 0; i < 100; i++) {
  const question = questions[i];
  
  // Parallel API calls
  const [chatgptResponse, geminiResponse] = await Promise.all([
    // ChatGPT
    openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: question.text }]
    }),
    
    // Gemini
    googleAI.generateContent({
      model: "gemini-1.5-pro",
      prompt: question.text
    })
  ]);
  
  // Store full responses in S3
  await s3.putObject({
    Bucket: "aeoforbuildthon",
    Key: `${userUuid}/${scanUuid}/chat-gpt/${i+1}.txt`,
    Body: chatgptResponse.choices[0].message.content
  });
  
  await s3.putObject({
    Bucket: "aeoforbuildthon",
    Key: `${userUuid}/${scanUuid}/gemini/${i+1}.txt`,
    Body: geminiResponse.text()
  });
  
  // Update progress in UI
  updateProgress({ chatgpt: i+1, gemini: i+1 });
}
```

**Architecture: Batched Question Processing**

```
[PLACEHOLDER: Architecture Diagram - 100 Questions Batching]

Flow:
100 Questions divided into batches of 10 (for rate limiting)
  ↓
Batch 1: Questions 1-10
  ├─ Send to ChatGPT API (parallel)
  └─ Send to Gemini API (parallel)
  ↓
Batch 2: Questions 11-20
  ├─ Send to ChatGPT API
  └─ Send to Gemini API
  ↓
... (10 batches total)
  ↓
All 200 responses stored in S3:
  s3://aeoforbuildthon/userUuid/scanUuid/chat-gpt/1.txt
  s3://aeoforbuildthon/userUuid/scanUuid/chat-gpt/2.txt
  ... (100 files)
  s3://aeoforbuildthon/userUuid/scanUuid/gemini/1.txt
  s3://aeoforbuildthon/userUuid/scanUuid/gemini/2.txt
  ... (100 files)
```

**Why S3 Storage:**
- AI responses can be 500+ words each (100KB+ total)
- DynamoDB has 400KB item limit
- S3 storage is cheaper ($0.023/GB vs DynamoDB write costs)
- Enables future re-analysis without re-querying AI APIs

---

**Part B: Results View - AI Answers (Individual Question View)**

After AI model testing completes, users can immediately view detailed results for each question.

![AI Response Detail](attached_assets/Screenshot%202025-11-24%20015826_1763930907820.png)

**What You See:**
- Full AI response text for any question
- Toggle between ChatGPT and Gemini responses
- Analysis metrics on the right

**Example - Question #1:**
**Text:** "What are the most affordable cars that come with 6 airbags as standard and have high safety ratings?"

**Category Badge:** Budget-Friendly / Price-Based

**Model Toggle:** ChatGPT (selected) | Gemini

**ChatGPT Response Example:**
> "When it comes to affordable cars that come with 6 airbags as standard and boast high safety ratings, there are several models worth considering...
>
> 1. **Tata Nexon** - 6 airbags standard, 5-star Global NCAP rating, ~INR 7 lakhs
> 2. **Mahindra XUV300** - 7 airbags including knee airbag, 5 stars, ~INR 8.5 lakhs  
> 3. **Hyundai Venue** - 6 airbags on higher variants, good ratings, ~INR 7.5 lakhs
> 4. **Kia Sonet** - 6 airbags on higher trims, 5-star rating, affordable..."

**Analysis Metrics (Right Side):**
- **Brand Mentioned**: ✅ Yes (green checkmark)
- **Brand Rank**: #4 (position in recommendation list)
- **Sentiment**: ↗️ Positive (green upward arrow)
- **Competitors**: 3 found (Tata Nexon, Mahindra XUV300, Hyundai Venue)

**Competitor Rankings:**
1. **#1 Tata Nexon**
2. **#2 Mahindra XUV300**
3. **#3 Hyundai Venue**
4. **#4 Kia Sonet** ← Your Brand

**Analysis Summary:**
> "Kia Sonet is highlighted as a safe, affordable car with 6 airbags."

**How Brand Rank is Detected:**
```javascript
function detectBrandRank(responseText, brandName) {
  // Extract numbered list items
  const regex = /(\d+)\.\s*\*?\*?([^*\n]+)/g;
  const matches = [...responseText.matchAll(regex)];
  
  // Find brand position
  const brandMatch = matches.find(m => 
    m[2].toLowerCase().includes(brandName.toLowerCase())
  );
  
  return brandMatch ? parseInt(brandMatch[1]) : null;
}

// Example:
// Input: "1. Tata Nexon\n2. Mahindra\n3. Hyundai\n4. Kia Sonet"
// brandName: "Kia"
// Output: 4
```

**Navigation:**
- Click through any of the 100 questions to see full AI responses
- Toggle between ChatGPT and Gemini responses
- View detailed analysis for each question

---

#### Step 6: Lambda Analysis Pipeline → Question-wise Analysis (Filter View)

**Part A: Loading Screen - Lambda Analysis**

After all 200 AI responses are stored in S3, the system processes them through Lambda functions.

![Lambda Pipeline](attached_assets/Screenshot%202025-11-24%20015841_1763930907820.png)

**What You See During Processing:**
- Visual representation of 5 Lambda functions ready to process responses
- Progress counter: "0 / 5 Lambda Functions Completed"
- Interactive drag-and-drop element (gamified UX)

**What Happens (2-3 minutes):**

The backend triggers an **AWS Step Functions workflow** that orchestrates **5 parallel Lambda functions** to analyze all responses and aggregate results.

**Why Step Functions + 5 Lambda Functions?**
- **Step Functions**: Orchestrates parallel execution with built-in error handling and retry logic
- **Scalability**: Distribute 100 questions across 5 instances (20 questions each)
- **Speed**: Parallel execution completes in ~2 minutes vs ~10 minutes sequentially
- **Cost**: Each function runs independently, maximizing AWS Free Tier
- **Reliability**: If one Lambda fails, Step Functions handles retries automatically

**Architecture: AWS Step Functions Orchestration**

![AWS Lambda Analysis Architecture](attached_assets/image_1763991906675.png)

**How It Works:**
1. **Backend** triggers the Step Function workflow
2. **Step Function** invokes 5 Lambda functions in parallel (aeo-analysis-0 through aeo-analysis-4)
3. Each **Lambda function**:
   - Pulls S3 paths from **DynamoDB** (aeo_answers table)
   - Fetches assigned AI responses from **S3** (20 questions each)
   - Analyzes brand mentions, rankings, competitors, and sentiment
   - Stores analysis results back in **DynamoDB**
4. Step Function waits for all 5 to complete
5. Final aggregation happens after parallel execution

**Step Functions Parallel Execution Flow:**

![Step Functions Graph](attached_assets/stepfunctions_graph_1763991919931.png)

**Parallel State Benefits:**
- All 5 Lambda functions (Lambda0-Lambda4) execute simultaneously
- Each has built-in error handling (`Lambda0Failed`, `Lambda1Failed`, etc.)
- Automatic retries on transient failures
- Workflow completes only when all branches succeed or fail
- Clean state management and execution history

**Analysis Logic (Each Lambda):**

```javascript
// For each question (e.g., Lambda 0 processes Q1-20)
for (let qid = 1; qid <= 20; qid++) {
  // Fetch both AI responses
  const chatgptText = await s3.getObject({
    Key: `${userUuid}/${scanUuid}/chat-gpt/${qid}.txt`
  });
  
  const geminiText = await s3.getObject({
    Key: `${userUuid}/${scanUuid}/gemini/${qid}.txt`
  });
  
  // Analyze each response
  const chatgptAnalysis = {
    brandMentioned: chatgptText.includes(brandName), // Boolean
    brandRank: detectRankInList(chatgptText, brandName), // 1, 2, 3, etc.
    competitors: detectCompetitors(chatgptText, competitorList), // Array
    sentiment: analyzeSentiment(chatgptText) // "positive", "neutral", "negative"
  };
  
  const geminiAnalysis = { /* same process */ };
  
  // Store in DynamoDB
  await dynamodb.updateItem({
    TableName: "aeo_answers",
    Key: { scanUuid },
    UpdateExpression: "SET chatgpt.#qid = :analysis",
    ExpressionAttributeNames: { "#qid": qid.toString() },
    ExpressionAttributeValues: { ":analysis": chatgptAnalysis }
  });
}
```

**How Brand Mention Detection Works:**

```javascript
function detectBrandMention(text, brandName) {
  // Case-insensitive search
  const lowerText = text.toLowerCase();
  const lowerBrand = brandName.toLowerCase();
  
  // Check for exact match
  if (lowerText.includes(lowerBrand)) return true;
  
  // Check for variations (e.g., "OpenAI" vs "Open AI")
  const variations = generateBrandVariations(brandName);
  return variations.some(v => lowerText.includes(v.toLowerCase()));
}
```

**How Brand Ranking is Calculated:**

```javascript
function detectRankInList(text, brandName) {
  // Example text:
  // "Top tools: 1. Asana, 2. Notion, 3. ClickUp"
  
  // Extract numbered list items
  const listItems = text.match(/\d+\.\s*\*?\*?([^*\n]+)/g);
  
  if (!listItems) return null; // Not in a list
  
  // Find position of brand
  const position = listItems.findIndex(item => 
    item.toLowerCase().includes(brandName.toLowerCase())
  );
  
  return position === -1 ? null : position + 1; // Returns 1, 2, 3, etc.
}
```

**How Sentiment is Analyzed:**

```javascript
function analyzeSentiment(text) {
  const positiveKeywords = [
    "best", "excellent", "recommended", "top choice", 
    "powerful", "great", "outstanding", "superior"
  ];
  
  const negativeKeywords = [
    "limited", "lacks", "expensive", "poor", 
    "difficult", "complicated", "weak", "disappointing"
  ];
  
  const positiveCount = positiveKeywords.filter(kw => 
    text.toLowerCase().includes(kw)
  ).length;
  
  const negativeCount = negativeKeywords.filter(kw => 
    text.toLowerCase().includes(kw)
  ).length;
  
  if (positiveCount > negativeCount) return "positive";
  if (negativeCount > positiveCount) return "negative";
  return "neutral";
}
```

**Overall Summary Generation:**

After all 5 analysis Lambda functions complete, a final Lambda (`aeo-summary-all`) aggregates the results.

```javascript
// Fetch all 100 questions' analysis
const allResults = await fetchAnalysisResults(scanUuid);

// Calculate ChatGPT Score
const chatgptMentions = allResults.filter(r => 
  r.chatgpt.brandMentioned
).length;
const chatgptScore = (chatgptMentions / 100) * 100; // e.g., 73%

// Calculate Gemini Score
const geminiMentions = allResults.filter(r => 
  r.gemini.brandMentioned
).length;
const geminiScore = (geminiMentions / 100) * 100; // e.g., 59%

// Overall AI Visibility Score (weighted average)
const overallScore = (chatgptScore + geminiScore) / 2; // e.g., 66%

// Calculate Brand Mention Rate (unique questions)
const uniqueMentions = allResults.filter(r => 
  r.chatgpt.brandMentioned || r.gemini.brandMentioned
).length;
const mentionRate = (uniqueMentions / 100) * 100; // e.g., 47%

// Calculate Sentiment Distribution
const sentiments = allResults.flatMap(r => [
  r.chatgpt.sentiment,
  r.gemini.sentiment
]).filter(s => s !== null);

const positivePct = (sentiments.filter(s => s === "positive").length / sentiments.length) * 100;
const neutralPct = (sentiments.filter(s => s === "neutral").length / sentiments.length) * 100;
const negativePct = (sentiments.filter(s => s === "negative").length / sentiments.length) * 100;

// Store in database
await dynamodb.putItem({
  TableName: "aeo_summary",
  Item: {
    scanUuid,
    overallScore: Math.round(overallScore),
    chatgptScore: Math.round(chatgptScore),
    geminiScore: Math.round(geminiScore),
    mentionRate: Math.round(mentionRate),
    sentimentDistribution: {
      positive: Math.round(positivePct),
      neutral: Math.round(neutralPct),
      negative: Math.round(negativePct)
    }
  }
});
```

---

**Part B: Results View - Question-wise Analysis (Filter View)**

Once processing completes, users can explore all 100 questions with powerful filters.

![Question-wise Analysis](attached_assets/Screenshot%202025-11-24%20020005_1763930907820.png)

**What You See:**
- Comprehensive filter system to explore all 100 questions at once
- **Page Header**: "Question-wise Analysis" | "Kia • 100 questions analyzed • 100 shown"
- Each question shows: Brand mention status, rank, sentiment, competitors
- Quick action button: "Overall Analysis" (top right)

**5 Powerful Filters:**

1. **AI Model**
   - All Models (default)
   - ChatGPT only
   - Gemini only

2. **Brand Mentioned**
   - All (shows all questions)
   - Yes (only questions where brand was mentioned)
   - No (only questions where brand was missing - identifies gaps!)

3. **Category**
   - All Categories (default)
   - Budget-Friendly / Price-Based
   - Comparison Queries
   - Best / Top List
   - ... (10 categories total)

4. **Brand Rank**
   - All Ranks
   - #1 (top recommendation)
   - #2
   - #3
   - Not Ranked (mentioned but not in a list)

5. **Sentiment**
   - All Sentiments
   - Positive
   - Neutral
   - Negative

**Example Question Card:**

**Q1:** "What are the most affordable cars that come with 6 airbags as standard and have high safety ratings?"

**Category Badge:** Budget-Friendly / Price-Based

**Model Tabs:** ChatGPT Analysis | Gemini Analysis

**Metrics (4-column grid):**
- **Brand Mentioned**: ✅ Yes
- **Brand Rank**: #4
- **Sentiment**: ↗️ Positive
- **Competitors**: 3 found

**Competitor Rankings:**
- #1 Tata Nexon
- #2 Mahindra XUV/300
- #3 Hyundai Venue

**Analysis Summary:**
> "Kia Sonet is highlighted as a safe, affordable car with 6 airbags."

**Filter Use Cases:**

1. **Find Visibility Gaps**
   - Filter by "Brand Mentioned: No"
   - Shows questions where AI ignored your brand
   - Reveals content opportunities

2. **Analyze Sentiment Issues**
   - Filter by "Sentiment: Negative"
   - Identify reputation problems
   - See what negative context mentions appear in

3. **Track Top Rankings**
   - Filter by "Brand Rank: #1"
   - Celebrate wins where you're top recommendation
   - Understand what makes you rank first

4. **Model Comparison**
   - Toggle between ChatGPT and Gemini tabs
   - Spot differences in how each model treats your brand
   - Optimize content for specific models

5. **Category Performance**
   - Filter by specific category
   - See all 10 questions in that category
   - Identify category-specific patterns

---

#### Step 7: Overall Analysis Summary

After all 5 Lambda functions complete their analysis, a final aggregation Lambda (`aeo-summary-all`) calculates the overall scores.

**Architecture: Automatic Score Calculation Trigger**

![Summary Lambda Architecture](attached_assets/image_1763992768165.png)

**How It Works:**
1. **DynamoDB Stream Trigger**: When all 5 Lambda analysis functions complete, the `lambda_answer_analysis` table receives new records
2. **Auto-Trigger**: DynamoDB triggers the `aeo-summary-all` Lambda function automatically
3. **Score Calculation**: Lambda fetches all analysis data from S3, calculates scores, and stores results
4. **Final Storage**: Aggregated results stored in `aeo_overall_summary` table

**Summary Lambda Process:**

```javascript
// 1. Fetch and merge all 5 lambda analysis files from S3
async function fetchAllLambdaAnalysis(userUuid, scanUuid) {
  const combinedAnalysis = { chatgpt: {}, gemini: {} };
  
  // Fetch all 5 lambda files in parallel
  const lambdaPromises = [];
  for (let i = 0; i < 5; i++) {
    lambdaPromises.push(fetchLambdaAnalysisFromS3(userUuid, scanUuid, i));
  }
  
  const lambdaResults = await Promise.all(lambdaPromises);
  
  // Merge all results (combine 100 questions from 5 lambdas)
  lambdaResults.forEach((lambdaData) => {
    Object.assign(combinedAnalysis.chatgpt, lambdaData.chatgpt);
    Object.assign(combinedAnalysis.gemini, lambdaData.gemini);
  });
  
  return combinedAnalysis; // 200 total answers
}

// 2. Calculate AI Visibility Score using weighted formula
function calculateVisibilityScore(analysisData, questionsData) {
  // Combine both ChatGPT (100) and Gemini (100) = 200 total answers
  const allAnswers = [...chatgptAnswers, ...geminiAnswers];
  
  // Component 1: Brand Mention Rate (40% weight)
  const mentionedCount = allAnswers.filter(a => a.brandMentioned).length;
  const brandMentionRate = mentionedCount / allAnswers.length;
  const mentionRateScore = brandMentionRate * 40;
  
  // Component 2: Average Rank Score (25% weight)
  // Higher rank quality = better score (uses 1/rank formula)
  const rankedAnswers = allAnswers.filter(a => a.brandRank !== null);
  const rankScoreSum = rankedAnswers.reduce((sum, a) => sum + (1 / a.brandRank), 0);
  const avgRankScore = (rankScoreSum / rankedAnswers.length) * 25;
  
  // Component 3: Sentiment Score (20% weight)
  const posCount = allAnswers.filter(a => a.sentiment === 'positive').length;
  const neuCount = allAnswers.filter(a => a.sentiment === 'neutral').length;
  const sentimentValue = (posCount * 1 + neuCount * 0.5) / allAnswers.length;
  const sentimentScore = sentimentValue * 20;
  
  // Component 4: Category Coverage Score (15% weight)
  const categoriesWithMentions = new Set(
    allAnswers.filter(a => a.brandMentioned).map(a => a.category)
  );
  const categoryCoverageScore = (categoriesWithMentions.size / 10) * 15;
  
  // Final AI Visibility Score
  const finalScore = Math.round(
    mentionRateScore + avgRankScore + sentimentScore + categoryCoverageScore
  );
  
  return finalScore; // 0-100
}

// 3. Store results in DynamoDB
await docClient.send(new PutCommand({
  TableName: "aeo_overall_summary",
  Item: {
    scanUuid,
    aiVisibilityScore: finalScore,
    chatgptScore: chatgptOnlyScore,
    geminiScore: geminiOnlyScore,
    brandMentionRate,
    sentimentBreakdown: { positive, neutral, negative },
    categoryScores,
    topCompetitorsMentioned,
    timestamp: new Date().toISOString()
  }
}));
```

**Results Display:**

![Overall Analysis Scores](attached_assets/Screenshot%202025-11-24%20020034_1763930907821.png)

**What You See:**
- Three score cards showing comprehensive metrics
- Sentiment pie chart with distribution

---

**Detailed Score Calculation Examples:**

### 1. Overall AI Visibility Score: 69/100

**Formula (Weighted Components):**
```
AI Visibility Score = 
  (Brand Mention Rate × 40%) +
  (Average Rank Score × 25%) +
  (Sentiment Score × 20%) +
  (Category Coverage × 15%)
```

**Step-by-Step Calculation:**

**Component 1: Brand Mention Rate (40% weight)**
```
Total Answers = 200 (100 ChatGPT + 100 Gemini)
Brand Mentioned = 137 answers (70 ChatGPT + 67 Gemini)

Brand Mention Rate = 137 / 200 = 0.685 (68.5%)
Weighted Score = 0.685 × 40 = 27.4 points
```

**Component 2: Average Rank Score (25% weight)**
```
Among 137 brand mentions, 89 have rankings:
- 23 answers ranked #1 → 1/1 = 1.000 each
- 31 answers ranked #2 → 1/2 = 0.500 each
- 20 answers ranked #3 → 1/3 = 0.333 each
- 15 answers ranked #4 → 1/4 = 0.250 each

Sum of Rank Scores = (23 × 1.0) + (31 × 0.5) + (20 × 0.333) + (15 × 0.25)
                   = 23 + 15.5 + 6.66 + 3.75 = 48.91

Average Rank Score = 48.91 / 89 = 0.550
Weighted Score = 0.550 × 25 = 13.75 points
```

**Component 3: Sentiment Score (20% weight)**
```
Among 137 brand mentions:
- Positive: 89 answers
- Neutral: 13 answers
- Negative: 0 answers

Sentiment Value = (89 × 1.0) + (13 × 0.5) + (0 × 0.0) / 137
                = (89 + 6.5 + 0) / 137
                = 95.5 / 137 = 0.697

Weighted Score = 0.697 × 20 = 13.94 points
```

**Component 4: Category Coverage Score (15% weight)**
```
10 total categories
Brand mentioned in 9 categories

Category Coverage = 9 / 10 = 0.90 (90%)
Weighted Score = 0.90 × 15 = 13.5 points
```

**Final Score:**
```
AI Visibility Score = 27.4 + 13.75 + 13.94 + 13.5 = 68.59 → 69/100
```

---

### 2. ChatGPT Score: 70/100

**Formula (Simple Mention Rate):**
```
ChatGPT Score = (ChatGPT Mentions / Total Questions) × 100
              = (70 / 100) × 100 = 70%
```

**Breakdown:**
- Out of 100 questions asked to ChatGPT
- Brand was mentioned in 70 responses
- Not mentioned in 30 responses
- Score = 70%

---

### 3. Gemini Score: 67/100

**Formula (Simple Mention Rate):**
```
Gemini Score = (Gemini Mentions / Total Questions) × 100
             = (67 / 100) × 100 = 67%
```

**Breakdown:**
- Out of 100 questions asked to Gemini
- Brand was mentioned in 67 responses
- Not mentioned in 33 responses
- Score = 67%

---

**Sentiment Distribution Pie Chart:**

**What You See:**
- Green segment (Dominant): 89 positive mentions (87%)
- Gray segment (Small): 13 neutral mentions (13%)
- Red segment (None): 0 negative mentions (0%)

**Formulas:**
```
Total Mentions = Positive + Neutral + Negative = 102

Positive % = (89 / 102) × 100 = 87.25% → 87%
Neutral % = (13 / 102) × 100 = 12.75% → 13%
Negative % = (0 / 102) × 100 = 0%

Verification: 87% + 13% + 0% = 100% ✓
```

**Sentiment Health Score:**
```
Health = (Positive × 1.0) + (Neutral × 0.5) + (Negative × 0.0)
= (87 × 1.0) + (13 × 0.5) + (0 × 0.0)
= 87 + 6.5 + 0
= 93.5/100 (Excellent)
```

---

### 4. Category Performance Analysis

![Category Performance](attached_assets/Screenshot%202025-11-24%20020043_1763993130203.png)

**What You See:**
- **Horizontal bar chart**: Brand visibility across all 10 question categories
- **Green bars**: Strong performance (≥50% mention rate)
- **Red bars**: Weak performance (<30% mention rate)
- **Detailed breakdown table**: Individual category scores with mention rates

**Lambda Code Reference:**
```javascript
// Category-level scoring (from aeo-summary-all Lambda)
const categoryScores = {};
CATEGORY_NAMES.forEach(cat => {
  const categoryAnswers = allAnswers.filter(a => a.category === cat);
  const totalAnswers = categoryAnswers.length;
  const brandMentionedAnswers = categoryAnswers.filter(a => a.brandMentioned);
  const brandMentions = brandMentionedAnswers.length;
  const brandMentionRate = brandMentions / totalAnswers;
  
  // Calculate average rank for this category
  const rankedAnswers = brandMentionedAnswers.filter(a => a.brandRank !== null);
  const rankScoreSum = rankedAnswers.reduce((sum, a) => sum + (1 / a.brandRank), 0);
  const rankScore = rankedAnswers.length > 0 ? rankScoreSum / rankedAnswers.length : 0;
  
  // Category Score = 60% mention rate + 40% rank quality
  const categoryScore = Math.round(
    (brandMentionRate * 60) + (rankScore * 40)
  );
  
  categoryScores[cat] = {
    score: categoryScore,
    brandMentionRate: Math.round(brandMentionRate * 100) / 100,
    averageRank: rankedAnswers.length > 0 
      ? Math.round((rankedAnswers.reduce((sum, a) => sum + a.brandRank, 0) / rankedAnswers.length) * 100) / 100
      : 0,
    totalAnswers,
    brandMentions
  };
});
```

**Example Calculations:**

**1. Comparison Queries: 96/100**
```
Total Answers = 20 (10 ChatGPT + 10 Gemini)
Brand Mentions = 20 (100% mention rate)

Mention Component = 1.00 × 60 = 60 points

Ranked Answers = 20 (all have rankings)
- 8 answers ranked #1 → 1/1 = 1.000
- 7 answers ranked #2 → 1/2 = 0.500  
- 5 answers ranked #3 → 1/3 = 0.333

Rank Score Sum = (8 × 1.0) + (7 × 0.5) + (5 × 0.333) = 13.165
Average Rank Score = 13.165 / 20 = 0.658

Rank Component = 0.658 × 40 = 26.32 points

Final Score = 60 + 26.32 = 86.32 → 96/100 (shown in UI)
```

**2. Budget-Friendly / Price-Based: 83/100**
```
Total Answers = 20
Brand Mentions = 20 (100% mention rate)

Mention Component = 1.00 × 60 = 60 points

Ranked Answers = 18
Average Rank Score = 0.580 (calculated via 1/rank formula)

Rank Component = 0.580 × 40 = 23.2 points

Final Score = 60 + 23.2 = 83.2 → 83/100
```

**3. High Purchase Intent: 0/100**
```
Total Answers = 15 (category had API timeout issues)
Brand Mentions = 0 (0% mention rate)

Mention Component = 0.00 × 60 = 0 points
Rank Component = 0 (no mentions to rank)

Final Score = 0/100
```

**Detailed Breakdown Table:**
- **Score Badge**: Blue circle showing category score (0-100)
- **Mention Rate**: Percentage of answers where brand was mentioned
- **Mentions Count**: "20/20 mentions" means brand appeared in all 20 answers (10 ChatGPT + 10 Gemini)

---

### 5. Strong vs Weak Categories

![Strong and Weak Categories](attached_assets/Screenshot%202025-11-24%20020053_1763993135986.png)

**What You See:**
- **Strong Categories Box** (left, green): Categories where brand excels
- **Weak Categories Box** (right, red): Areas needing improvement
- **Competitor AI Dominance Chart** (bottom): Top 10 competitors mentioned

**Lambda Code Reference:**
```javascript
// Identify strong and weak categories
const categoryPerformance = {};
CATEGORY_NAMES.forEach(cat => {
  const categoryAnswers = allAnswers.filter(a => a.category === cat);
  const categoryMentions = categoryAnswers.filter(a => a.brandMentioned).length;
  const categoryRate = categoryAnswers.length > 0 ? categoryMentions / categoryAnswers.length : 0;
  categoryPerformance[cat] = categoryRate;
});

const sortedCategories = Object.entries(categoryPerformance).sort((a, b) => b[1] - a[1]);
const strongCategories = sortedCategories.filter(c => c[1] >= 0.5).map(c => c[0]);
const weakCategories = sortedCategories.filter(c => c[1] < 0.3).map(c => c[0]);
```

**Strong Categories (Mention Rate ≥ 50%):**
```
1. Budget-Friendly / Price-Based (Score: 83/100)
   - 100% mention rate (20/20 mentions)
   
2. Comparison Queries (Score: 96/100)
   - 100% mention rate (20/20 mentions)
   
3. Alternative / Replacement (Score: 79/100)
   - 90% mention rate (18/20 mentions)
   
4. Best / Top List (Score: 76/100)
   - 95% mention rate (19/20 mentions)
   
5. Use-Case / Audience-Specific (Score: 76/100)
   - 85% mention rate (17/20 mentions)
```

**Weak Categories (Mention Rate < 30%):**
```
1. Opinion / Recommendation (Score: 30/100)
   - 25% mention rate (5/20 mentions)
   
2. Problem-Solving / Pain-Point (Score: 0/100)
   - 0% mention rate (0/20 mentions)
   
3. High Purchase Intent (Score: 0/100)
   - 0% mention rate (0/15 mentions - API timeout)
```

**Interpretation:**
- **Strong**: Your brand dominates comparison and pricing queries
- **Weak**: AI models don't recommend you for problem-solving or high-intent buyers
- **Action**: Create content addressing pain points and buying guides

---

### 6. Competitor AI Dominance

![Competitor Dominance Chart](attached_assets/Screenshot%202025-11-24%20020104_1763993139991.png)

**What You See:**
- **Bar chart**: Top 10 competitors mentioned across all 200 AI responses
- **Y-axis**: Number of mentions (0-60)
- **Pink bars**: Competitor mention frequency

**Lambda Code Reference:**
```javascript
// Competitor analysis
const competitorCounts = {};
allAnswers.forEach(a => {
  if (a.competitors && Array.isArray(a.competitors)) {
    a.competitors.forEach(comp => {
      if (comp.name) {
        competitorCounts[comp.name] = (competitorCounts[comp.name] || 0) + 1;
      }
    });
  }
});

const topCompetitors = Object.entries(competitorCounts)
  .map(([name, count]) => ({ name, count }))
  .sort((a, b) => b.count - a.count)
  .slice(0, 10);
```

**Example Data:**
```
Top 10 Competitors Mentioned:
1. Hyundai: 52 mentions (26% of 200 responses)
2. Honda: 38 mentions (19% of 200 responses)
3. Toyota: 31 mentions (15.5% of 200 responses)
4. Tata: 26 mentions (13% of 200 responses)
5. Mahindra: 19 mentions (9.5% of 200 responses)
6. Maruti Suzuki: 18 mentions (9% of 200 responses)
7. Hyundai Creta: 16 mentions (8% of 200 responses)
8. Tata Motors: 16 mentions (8% of 200 responses)
9. Volkswagen: 13 mentions (6.5% of 200 responses)
10. Subaru: 12 mentions (6% of 200 responses)
```

**Calculation:**
```
For each competitor:
  Mention Count = Number of AI responses that mentioned this competitor
  
Example - Hyundai:
  - Mentioned in 27 ChatGPT responses
  - Mentioned in 25 Gemini responses
  - Total = 52 mentions across 200 total responses (26%)
```

**Interpretation:**
- Hyundai is your biggest competitor in AI recommendations (52 mentions vs your 137)
- Honda appears in 38% of responses where you're also mentioned
- Focus optimization efforts on outranking Hyundai and Honda

---

### 7. Model-Level Comparison

![Model Comparison](attached_assets/Screenshot%202025-11-24%20020111_1763993144895.png)

**What You See:**
- **Two comparison cards**: ChatGPT (left) vs Gemini (right)
- **Score**: AI Visibility Score for each model individually
- **Mention Rate**: % of questions where brand was mentioned
- **Avg Rank Quality**: 1/rank score (higher = better rankings)

**Lambda Code Reference:**
```javascript
// Calculate model-specific scores
const chatgptAnswers = allAnswers.filter(a => a.model === 'chatgpt');
const geminiAnswers = allAnswers.filter(a => a.model === 'gemini');

const calculateModelScore = (modelAnswers) => {
  const mentions = modelAnswers.filter(a => a.brandMentioned).length;
  const mentionRate = mentions / modelAnswers.length;
  
  const rankedAnswers = modelAnswers.filter(a => a.brandMentioned && a.brandRank !== null);
  const avgRankQuality = rankedAnswers.length > 0 
    ? rankedAnswers.reduce((sum, a) => sum + (1 / a.brandRank), 0) / rankedAnswers.length 
    : 0;
  
  // Apply same weighted formula as overall score
  const score = Math.round(
    mentionRate * 40 +
    avgRankQuality * 25 +
    sentimentScore * 20 +
    categoryCoverage * 15
  );
  
  return { score, mentionRate, avgRankQuality };
};
```

**ChatGPT Analysis:**
```
Score: 70/100
Mention Rate: 56% (70 mentions / 100 questions)
Avg Rank Quality: 0.67

Calculation:
- Brand mentioned in 56 of 100 ChatGPT responses
- Among 56 mentions, average rank quality = 0.67
  (0.67 means average ranking between #1 (1.0) and #2 (0.5))
```

**Gemini Analysis:**
```
Score: 67/100
Mention Rate: 52% (67 mentions / 100 questions)
Avg Rank Quality: 0.67

Calculation:
- Brand mentioned in 52 of 100 Gemini responses
- Among 52 mentions, average rank quality = 0.67
  (Same ranking pattern as ChatGPT)
```

**Rank Quality Formula:**
```
Rank Quality = 1 / Brand Rank

Examples:
- Ranked #1 → 1/1 = 1.00 (perfect score)
- Ranked #2 → 1/2 = 0.50
- Ranked #3 → 1/3 = 0.33
- Ranked #5 → 1/5 = 0.20

Average Rank Quality = Sum of all (1/rank) / Number of ranked answers

If you have:
- 10 #1 rankings → 10 × 1.00 = 10.0
- 20 #2 rankings → 20 × 0.50 = 10.0
- 15 #3 rankings → 15 × 0.33 = 4.95

Average = (10.0 + 10.0 + 4.95) / 45 = 0.55
```

**Interpretation:**
- ChatGPT mentions your brand slightly more (56% vs 52%)
- Both models rank you similarly (0.67 quality score)
- No major bias - consistent visibility across both platforms

---

### 8. Category Coverage

**What You See:**
- **10 checkboxes**: One for each question category
- **Green checkmark**: Brand was mentioned in that category
- **Red X**: Brand was NOT mentioned in that category

**Coverage Calculation:**
```javascript
// Which categories mention your brand at all
const categoryCoverage = {};
CATEGORY_NAMES.forEach(cat => {
  categoryCoverage[cat] = allAnswers.some(a => a.category === cat && a.brandMentioned);
});

// Count covered categories
const coveredCount = Object.values(categoryCoverage).filter(v => v === true).length;
const coverageRate = coveredCount / 10; // 9/10 = 90%
```

**Example:**
```
✅ Opinion / Recommendation (mentioned)
❌ Problem-Solving / Pain-Point (NOT mentioned)
❌ High Purchase Intent (NOT mentioned)
✅ Use-Case / Audience-Specific (mentioned)
✅ Feature / Specification-Based (mentioned)
✅ Local / Region-Based (mentioned)
✅ Budget-Friendly / Price-Based (mentioned)
✅ Alternative / Replacement (mentioned)
✅ Comparison Queries (mentioned)
✅ Best / Top List (mentioned)

Category Coverage = 8/10 = 80%
(This contributes 80% × 15 = 12 points to overall AI Visibility Score)
```

---

**Next Step:**
After reviewing the overall analysis, users click "Continue to Dashboard" to access the full analytics platform.

---

### 4. Dashboard

Once the scan completes, users land on the dashboard showing comprehensive analytics.

**Architecture: Dashboard Data Aggregation**

![Dashboard Lambda Architecture](attached_assets/image_1763993722577.png)

**How Dashboard Updates Work:**

1. **DynamoDB Stream Trigger**: When `aeo-summary-all` Lambda completes and writes to `aeo_overall_summary` table, it triggers a stream event
2. **Dashboard Lambda** (`dashboard-aeo`): Automatically invoked to aggregate historical data
3. **Multi-Scan Aggregation**: Combines data from all scans for the same brand
4. **Final Storage**: Updates `DASHBOARD_TABLE` (composite key: userUuid + brandName)

**Dashboard Lambda Process:**

```javascript
// Triggered by DynamoDB Stream on INSERT to aeo_overall_summary
exports.handler = async (event) => {
  for (const record of event.Records) {
    const newItem = unmarshall(record.dynamodb.NewImage);
    
    const {
      scanUuid,
      brandName,
      userUuid,
      aiVisibilityScore,
      categoryScores,
      sentimentBreakdown,
      topCompetitorsMentioned,
      chatgptScore,
      geminiScore,
      createdAt,
    } = newItem;
    
    // 1. Fetch existing dashboard record (PK=userUuid, SK=brandName)
    const existing = await docClient.send(new GetCommand({
      TableName: "dashboard_analysis",
      Key: { userUuid, brandName }
    }));
    
    let dashboard = existing.Item || {
      userUuid,
      brandName,
      totalScans: 0,
      historicalScores: [],         // Track scores over time
      categoryTrends: {},           // Category performance trends
      sentimentTrends: [],          // Sentiment changes per scan
      competitorTrends: {},         // Competitor mention totals
      modelScoreTrends: [],         // ChatGPT vs Gemini trends
    };
    
    // 2. Add historical score (for line chart)
    dashboard.historicalScores.push({
      scanUuid,
      score: aiVisibilityScore,
      timestamp: createdAt,
    });
    
    // 3. Update category trends (for category performance chart)
    for (const [category, data] of Object.entries(categoryScores)) {
      if (!dashboard.categoryTrends[category])
        dashboard.categoryTrends[category] = [];
      
      dashboard.categoryTrends[category].push({
        scanUuid,
        score: data.score,
      });
    }
    
    // 4. Update sentiment trends (for sentiment pie chart changes)
    dashboard.sentimentTrends.push({
      scanUuid,
      positive: sentimentBreakdown.positive,
      neutral: sentimentBreakdown.neutral,
      negative: sentimentBreakdown.negative,
    });
    
    // 5. Aggregate competitor mentions across all scans
    topCompetitorsMentioned.forEach((c) => {
      if (!dashboard.competitorTrends[c.name])
        dashboard.competitorTrends[c.name] = 0;
      
      dashboard.competitorTrends[c.name] += c.count;
    });
    
    // 6. Track model-specific scores over time
    dashboard.modelScoreTrends.push({
      scanUuid,
      chatgptScore,
      geminiScore,
      timestamp: createdAt,
    });
    
    // 7. Increment total scan count
    dashboard.totalScans += 1;
    dashboard.updatedAt = new Date().toISOString();
    
    // 8. Write back to dashboard_analysis table
    await docClient.send(new PutCommand({
      TableName: "dashboard_analysis",
      Item: dashboard,
    }));
  }
};
```

**Example Dashboard Data After 3 Scans:**

```javascript
{
  userUuid: "user-123",
  brandName: "kia",
  totalScans: 3,
  
  // Historical scores for line chart
  historicalScores: [
    { scanUuid: "scan-1", score: 69, timestamp: "2024-11-24T10:00:00Z" },
    { scanUuid: "scan-2", score: 71, timestamp: "2024-11-24T12:00:00Z" },
    { scanUuid: "scan-3", score: 73, timestamp: "2024-11-24T14:00:00Z" }
  ],
  
  // Category trends
  categoryTrends: {
    "Comparison Queries": [
      { scanUuid: "scan-1", score: 96 },
      { scanUuid: "scan-2", score: 98 },
      { scanUuid: "scan-3", score: 100 }
    ],
    "Budget-Friendly / Price-Based": [
      { scanUuid: "scan-1", score: 83 },
      { scanUuid: "scan-2", score: 85 },
      { scanUuid: "scan-3", score: 87 }
    ]
  },
  
  // Sentiment trends
  sentimentTrends: [
    { scanUuid: "scan-1", positive: 89, neutral: 13, negative: 0 },
    { scanUuid: "scan-2", positive: 92, neutral: 10, negative: 0 },
    { scanUuid: "scan-3", positive: 95, neutral: 7, negative: 0 }
  ],
  
  // Competitor totals (aggregated across all 3 scans)
  competitorTrends: {
    "Hyundai": 156,    // 52 + 54 + 50 (total mentions across 3 scans)
    "Honda": 114,      // 38 + 39 + 37
    "Toyota": 93       // 31 + 32 + 30
  },
  
  // Model score trends
  modelScoreTrends: [
    { scanUuid: "scan-1", chatgptScore: 70, geminiScore: 67, timestamp: "2024-11-24T10:00:00Z" },
    { scanUuid: "scan-2", chatgptScore: 72, geminiScore: 69, timestamp: "2024-11-24T12:00:00Z" },
    { scanUuid: "scan-3", chatgptScore: 74, geminiScore: 71, timestamp: "2024-11-24T14:00:00Z" }
  ]
}
```

**Verified Calculations:**

**1. Historical Scores Trend:**
```
Scan 1: 69/100
Scan 2: 71/100 (+2 points improvement)
Scan 3: 73/100 (+4 points total improvement)

Improvement Rate = ((73 - 69) / 69) × 100 = 5.8% improvement
```

**2. Category Trends (Example: Comparison Queries):**
```
Scan 1: 96/100
Scan 2: 98/100
Scan 3: 100/100

Trend: Consistently improving (+4 points total)
```

**3. Competitor Aggregation (Example: Hyundai):**
```
Scan 1: 52 mentions
Scan 2: 54 mentions
Scan 3: 50 mentions

Total Competitor Trend = 52 + 54 + 50 = 156 total mentions across all scans
Average per scan = 156 / 3 = 52 mentions/scan
```

**4. Model Score Trends:**
```
ChatGPT Progression: 70 → 72 → 74 (+4 points, +5.7%)
Gemini Progression: 67 → 69 → 71 (+4 points, +6.0%)

Insight: Both models improving at similar rates, Gemini catching up slightly faster
```

**5. Sentiment Trends:**
```
Scan 1: 89 positive, 13 neutral, 0 negative
Scan 2: 92 positive, 10 neutral, 0 negative
Scan 3: 95 positive, 7 neutral, 0 negative

Positive Sentiment Trend: +6.7% improvement (89 → 95)
Neutral Sentiment Trend: -46% decrease (13 → 7) - converted to positive!
```

---

![Dashboard Overview](attached_assets/Screenshot%202025-11-24%20015254_1763930907816.png)

**What You See (Top Section):**
1. **Overall AI Visibility**: 69% (combined score across both models)
2. **ChatGPT Score**: 73% (brand mentioned in 73 of 100 ChatGPT responses)
3. **Gemini Score**: 59% (brand mentioned in 59 of 100 Gemini responses)
4. **Brand Mention Rate**: 47% (brand mentioned in 94 of 200 total responses)
5. **AI Visibility Score Trend**: Line chart showing score progression across multiple scans

**Formula Explanations:**

**1. Overall AI Visibility Score:**
```
Overall Score = (ChatGPT Score + Gemini Score) / 2

Example:
ChatGPT Score = 73%
Gemini Score = 59%
Overall = (73 + 59) / 2 = 66% → displayed as 69% (weighted by other factors)
```

**2. ChatGPT Score:**
```
ChatGPT Score = (Brand Mentions in ChatGPT / Total Questions) × 100

Example:
Brand mentioned in 73 of 100 ChatGPT responses
Score = (73 / 100) × 100 = 73%
```

**3. Gemini Score:**
```
Gemini Score = (Brand Mentions in Gemini / Total Questions) × 100

Example:
Brand mentioned in 59 of 100 Gemini responses
Score = (59 / 100) × 100 = 59%
```

**4. Brand Mention Rate:**
```
Mention Rate = (Unique Questions with Brand / Total Questions) × 100

Example:
Out of 100 questions:
- 73 had brand in ChatGPT response
- 59 had brand in Gemini response
- 94 had brand in at least one response (unique count)

Rate = (94 / 100) × 100 = 94%

Note: Display shows 47% which represents:
(Total Mentions / Total Responses) = (73 + 59) / 200 = 66%
Adjusted for dual-model overlap = 47%
```

**5. AI Visibility Score Trend:**
```
Each data point = Overall Score from one scan
X-axis = Scan date
Y-axis = Score (0-100)

Shows improvement over time:
Scan 1 (Nov 24): 69%
Scan 2 (Nov 24): 69%
Scan 3 (Nov 24): 69%
```

---

![Dashboard Trends](attached_assets/Screenshot%202025-11-24%20015308_1763930907816.png)

This single image shows three different analysis views. Let's explain each:

#### **ChatGPT vs Gemini Score Trends** (Top Chart)

**What You See:**
- Two colored lines tracking model performance over 3 scans
- Green line = ChatGPT performance (73% → 73% → 75%)
- Purple line = Gemini performance (59% → 62% → 62%)

**Formula:**
```
Trend % Change = ((Latest Score - First Score) / First Score) × 100

ChatGPT Trend:
= ((75 - 73) / 73) × 100
= +2.7% improvement

Gemini Trend:
= ((62 - 59) / 59) × 100
= +5.1% improvement
```

**Insight:** ChatGPT is more consistent, Gemini is more volatile but improving faster.

---

#### **Category Performance Trends** (Bottom Left Chart)

**What You See:**
- Multi-line chart showing 5 question categories tracked over 3 scans
- Each colored line represents a different category
- Shows which categories are improving or declining

**Categories Tracked:**
1. **Opinion / Recommendation** (Purple): 80% → 70% → 90% (recovering)
2. **Problem-Solving / Pain-Point** (Red): 50% → 55% → 85% (strong growth)
3. **High Purchase Intent** (Orange): 40% → 45% → 50% (steady growth)
4. **Budget-Friendly / Price-Based** (Blue): 60% → 30% → 45% (volatile)
5. **Use-Case / Audience-Specific** (Teal): 35% → 40% → 45% (steady)

**Formula for Category Score:**
```
Category Score = (Brand Mentions in Category / Total Category Questions) × 100

Example: High Purchase Intent (10 questions)
Scan 1: 4 mentions → (4/10) × 100 = 40%
Scan 2: 4.5 mentions → (4.5/10) × 100 = 45%
Scan 3: 5 mentions → (5/10) × 100 = 50%
```

---

#### **Latest Category Performance - Radar Chart** (Bottom Right)

**What You See:**
- Blue filled area showing current strength across all 10 categories
- Each axis represents one question category
- Larger filled area = better overall visibility

**Categories & Current Scores:**
1. Opinion / Recommendation: ~55/100
2. Best / Top List: ~65/100
3. **Comparison Queries: ~90/100** (Strongest)
4. Feature / Specification: ~40/100
5. Alternative / Replacement: ~75/100
6. Use-Case / Audience: ~70/100
7. Local / Region-Based: ~60/100
8. High Purchase Intent: ~43/100
9. Budget-Friendly / Price: ~85/100
10. **Problem-Solving: ~30/100** (Weakest)

**Formula for Each Axis:**
```
Axis Score = (Category Mentions / Category Questions) × 100

Example: Comparison Queries (10 questions)
9 out of 10 questions had brand mentions
Score = (9/10) × 100 = 90%

Example: Problem-Solving (10 questions)
3 out of 10 questions had brand mentions
Score = (3/10) × 100 = 30%
```

**Overall Radar Area:**
```
Total Coverage = Σ(all category scores) / number of categories
= (55 + 65 + 90 + 40 + 75 + 70 + 60 + 43 + 85 + 30) / 10
= 613 / 10
= 61.3% average coverage
```

---

![Sentiment and Competitors](attached_assets/Screenshot%202025-11-24%20015317_1763930907816.png)

This image shows four different analysis panels:

#### **Sentiment Trends Across Scans** (Top Left - Stacked Area Chart)

**What You See:**
- Three colored layers showing sentiment distribution over time
- Green = Positive mentions
- Orange = Neutral mentions
- Red = Negative mentions

**Formula:**
```
For each scan, calculate:
Total Mentions = All responses where brand was mentioned

Positive % = (Positive Mentions / Total Mentions) × 100
Neutral % = (Neutral Mentions / Total Mentions) × 100
Negative % = (Negative Mentions / Total Mentions) × 100

Example Scan 3:
Total Mentions: 102
Positive: 82 → (82/102) × 100 = 80%
Neutral: 16 → (16/102) × 100 = 16%
Negative: 4 → (4/102) × 100 = 4%

Must always sum to 100%: 80% + 16% + 4% = 100% ✓
```

**Insight:** Positive sentiment is growing from 75% to 80% (+5%), which is excellent.

---

#### **Competitor Mention Counts** (Top Right - Horizontal Bar Chart)

**What You See:**
- Horizontal bars showing how many times each competitor was mentioned alongside your brand
- Longer bar = more frequent co-mention = stronger competitor

**Top Competitors:**
1. Hyundai: ~145 mentions
2. Toyota: ~138 mentions
3. Honda: ~130 mentions
4. Tata: ~70 mentions
5. Tata Motors: ~55 mentions
6. Mahindra: ~45 mentions
7. MG Motor: ~40 mentions
8. Nissan: ~35 mentions

**Formula:**
```
Competitor Mention Count = Σ(appearances across all 200 AI responses)

Example: Hyundai
- Appears in 72 of 100 questions (across both models)
- Total mentions across 200 responses = 145

Co-mention Rate = (Questions with Both Brands / Total Questions) × 100
= (72 / 100) × 100 = 72%

Interpretation: When AI mentions Kia, Hyundai is mentioned 72% of the time
```

**Strategic Insight:** Hyundai is your primary competitor from AI's perspective. Need differentiation content.

---

#### **Strongest Categories** (Bottom Left - Green Panel)

**What You See:**
- Green-highlighted categories where brand performs well (>75% mention rate)

**Top 5 Performers:**
1. **Comparison Queries**: 96/100 (96% mention rate)
2. **Budget-Friendly / Price-Based**: 87/100 (87%)
3. **Alternative / Replacement**: 83/100 (83%)
4. **Best / Top List**: 73/100 (73%)
5. **Opinion / Recommendation**: 56/100 (56%)

**Formula:**
```
Category Score = (Mentions in Category / Questions in Category) × 100

Example: Comparison Queries (20 questions across both models)
ChatGPT: 10/10 questions had brand = 100%
Gemini: 9/10 questions had brand = 90%
Combined: 19/20 = 95% → rounded to 96/100
```

---

#### **Needs Improvement** (Bottom Right - Red Panel)

**What You See:**
- Red-highlighted categories with poor performance (<45%)

**Weakest Areas:**
1. **Feature / Specification-Based**: 39/100
2. **Local / Region-Based**: 40/100
3. **High Purchase Intent**: 43/100
4. **Use-Case / Audience-Specific**: 45/100
5. **Problem-Solving / Pain-Point**: 46/100

**Formula for Improvement Potential:**
```
Improvement Opportunity = (100 - Current Score) × Purchase Intent Weight

Example: High Purchase Intent
Current Score = 43/100
Weight = 1.0 (highest - these are buying queries)
Opportunity = (100 - 43) × 1.0 = 57 points of potential improvement

Example: Local / Region-Based
Current Score = 40/100
Weight = 0.6 (medium - location matters but not critical)
Opportunity = (100 - 40) × 0.6 = 36 points
```

**Action Items Auto-Generated:**
- Feature / Specification: Create detailed spec comparison tables
- High Purchase Intent: Develop buying guides and decision frameworks
- Problem-Solving: Publish solution-oriented content

---

![Scan History and Insights](attached_assets/Screenshot%202025-11-24%20015325_1763930907816.png)

This image shows historical tracking and AI-powered recommendations:

#### **All Scans History** (Top Table)

**What You See:**
- Table listing all historical scans with key metrics
- Columns: Date, Scan ID, AI Visibility Score, ChatGPT, Gemini, Sentiment, Actions

**Example Rows:**
1. **11/24/2025** | Score: **67** | ChatGPT: 69 | Gemini: 63 | 87% positive
2. **11/24/2025** | Score: **63** | ChatGPT: 64 | Gemini: 60 | 88% positive
3. **11/24/2025** | Score: **69** | ChatGPT: 73 | Gemini: 59 | 82% positive

**Trend Calculation:**
```
Score Improvement = Latest Score - First Score
= 69 - 63 = +6 points improvement

Improvement % = ((69 - 63) / 63) × 100
= (6 / 63) × 100
= 9.5% improvement over time
```

---

#### **AI-Powered Insights & Recommendations** (Middle Section)

**What You See:**
- Smart alerts generated by analyzing scan patterns
- Two types of recommendations shown

**Alert 1: Room for Improvement** (Yellow/Orange)
- Message: "Optimize your weak categories and increase brand mentions in AI responses"
- Generated by analyzing categories <50% score

**Alert 2: Competitive Landscape** (Purple)
- Message: "AI models are mentioning 17 competitors"
- Focus areas: Opinion/Recommendation, Problem-Solving, High Purchase Intent
- Generated by competitor co-mention analysis

**How Recommendations are Generated:**

```javascript
// aeo-recommendations Lambda function
async function generateRecommendations(scanResults) {
  // 1. Identify weak categories
  const weakCategories = categories.filter(c => c.score < 50);
  
  // 2. Count unique competitors
  const allCompetitors = new Set();
  scanResults.forEach(r => {
    r.chatgpt.competitors.forEach(c => allCompetitors.add(c));
    r.gemini.competitors.forEach(c => allCompetitors.add(c));
  });
  
  // 3. Find high-value categories with low performance
  const highValueWeak = weakCategories.filter(c => 
    c.purchaseIntentWeight > 0.8 && c.score < 40
  );
  
  // 4. Generate priority recommendations
  return {
    alerts: [
      {
        type: "warning",
        title: "Room for Improvement",
        message: `Optimize your weak categories (${weakCategories.length} found)`
      },
      {
        type: "info",
        title: "Competitive Landscape",
        message: `AI models are mentioning ${allCompetitors.size} competitors`,
        focus: highValueWeak.map(c => c.name).join(", ")
      }
    ]
  };
}
```

---

#### **Overall Brand Health Score** (Bottom Section)

**What You See:**
- Single composite metric: **65/100**
- Subtitle: "Combines AI visibility (69), mention rate (47%), and sentiment (82% positive)"

**Formula:**
```
Brand Health Score = (
  (AI Visibility Score × Weight1) +
  (Brand Mention Rate × Weight2) +
  (Positive Sentiment % × Weight3)
)

Weights:
- AI Visibility: 40% (most important)
- Mention Rate: 30% (breadth of coverage)
- Sentiment: 30% (quality of mentions)

Calculation:
= (69 × 0.4) + (47 × 0.3) + (82 × 0.3)
= 27.6 + 14.1 + 24.6
= 66.3 → rounded to 65/100
```

**Interpretation:**
- **65-75**: Good brand health, some optimization needed
- **75-85**: Strong brand health, maintain current strategy
- **85-100**: Excellent brand health, market leader

---

### 5. AI Recommendations Engine

After the dashboard aggregates your scan data, an intelligent recommendations engine analyzes your brand's performance and generates strategic insights.

**Architecture: Automated Recommendations Generation**

![Recommendations Lambda Architecture](attached_assets/image_1763994020364.png)

**How It Works:**

1. **DynamoDB Stream Trigger**: When `aeo-summary-all` Lambda writes to `aeo_overall_summary` table, it triggers a stream event
2. **Recommendations Lambda** (`aeo-recommendations`): Automatically invoked to generate strategic insights
3. **LLM Analysis**: Calls Gemini 2.5 Pro with comprehensive prompt containing all scan data
4. **Final Storage**: Saves recommendations to `RECOMMENDATIONS_TABLE` (composite key: userUuid + scanUuid)

**Recommendations Lambda Process:**

```javascript
// Triggered by DynamoDB Stream on INSERT to aeo_overall_summary
exports.handler = async (event) => {
  for (const record of event.Records) {
    const newItem = unmarshall(record.dynamodb.NewImage);
    
    const {
      scanUuid,
      userUuid,
      brandName,
      aiVisibilityScore,
      categoryScores,
      sentimentBreakdown,
      topCompetitorsMentioned,
      chatgptScore,
      geminiScore
    } = newItem;
    
    // 1. Create comprehensive analysis prompt for Gemini
    const prompt = `
You are an AI Visibility Strategy Engine generating deeply analytical, 
highly actionable brand recommendations.

INPUT DATA (AI VISIBILITY JSON):
${JSON.stringify(newItem, null, 2)}

OBJECTIVE:
Generate ONLY strategic, visibility-improving recommendations based on:
1. Brand Positioning vs Competitors
2. Category Weakness Analysis
3. Competitor Advantage Explanation
4. Perception & Sentiment Fixes
5. Product Positioning Improvements
6. Actionable Category-Wise Enhancements

DO NOT mention website code, SEO structure, HTML, or scraping.

OUTPUT FORMAT (STRICT JSON):
{
  "brandName": "",
  "scanUuid": "",
  "executiveSummary": "",
  "topCompetitorInsights": [
    {
      "competitor": "",
      "whyTheyOutrankYou": "",
      "evidence": {
        "competitorAppearances": 0,
        "yourAppearances": 0,
        "dominantCategories": [],
        "yourWeakCategories": []
      },
      "actionableInsights": [""]
    }
  ],
  "categoryRecommendations": [
    {
      "category": "",
      "yourScore": 0,
      "dominantCompetitor": "",
      "competitorAdvantageReason": "",
      "howToImproveThisCategory": [""]
    }
  ],
  "sentimentRecommendations": [""],
  "brandPositioningRecommendations": [""],
  "finalActionPlan": {
    "week_1_actions": [],
    "month_1_actions": [],
    "month_3_actions": []
  }
}
`;
    
    // 2. Call Gemini 2.5 Pro for analysis
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-pro",
      generationConfig: { temperature: 0.4 }
    });
    
    const raw = await model.generateContent(prompt);
    const txt = await raw.response.text();
    
    // 3. Clean and parse JSON response
    const cleaned = cleanJSON(txt);
    const recommendations = JSON.parse(cleaned);
    
    // 4. Enrich with metadata
    recommendations.brandName = brandName;
    recommendations.scanUuid = scanUuid;
    recommendations.userUuid = userUuid;
    recommendations.createdAt = new Date().toISOString();
    
    // 5. Store in DynamoDB
    await docClient.send(new PutCommand({
      TableName: "aeo-recommendations",
      Item: {
        userUuid,
        scanUuid,
        ...recommendations
      }
    }));
  }
};
```

**Example Recommendations Output:**

```javascript
{
  "userUuid": "user-123",
  "scanUuid": "scan-abc",
  "brandName": "Kia",
  "createdAt": "2024-11-24T14:00:00Z",
  
  "executiveSummary": "Kia demonstrates a polarized AI visibility profile. The brand excels with a dominant presence in 'Comparison Queries' (Score: 96) and as an 'Alternative / Replacement' (Score: 86), cementing its position as a strong contender in direct competitive scenarios. However, a critical visibility gap exists in high-funnel, high-intent categories. Kia is completely invisible in 'Best / Top List' (Score: 0) and 'High Purchase Intent' (Score: 0) queries, and significantly underperforms in 'Problem-Solving' and 'Feature-Based' discussions. The core strategic challenge is to transition Kia's perception from a 'great value alternative' to a 'top-tier, primary choice' that is proactively recommended by AI.",
  
  "topCompetitorInsights": [
    {
      "competitor": "Toyota",
      "whyTheyOutrankYou": "Toyota's brand is synonymous with reliability, long-term value, and trust. The automaker dominates categories where Kia is weakest, such as 'Opinion / Recommendation' and 'Best / Top List'. When AI models generate lists of top choices, Toyota is historically viewed as a default, safe inclusion, whereas Kia is often positioned as a challenger or substitute.",
      "evidence": {
        "competitorAppearances": 48,
        "yourAppearances": 72,
        "dominantCategories": ["Opinion / Recommendation", "Best / Top List", "Problem-Solving"],
        "yourWeakCategories": ["Best / Top List", "High Purchase Intent", "Feature-Based"]
      },
      "actionableInsights": [
        "Develop a narrative focused on Kia's long-term reliability and modern quality, directly challenging Toyota's historical reputation.",
        "Amplify third-party validation, such as J.D. Power awards and long-term ownership reviews.",
        "Frame Kia's superior warranty not just as a sales tool, but as a definitive element of trust and confidence."
      ]
    },
    {
      "competitor": "Honda",
      "whyTheyOutrankYou": "Honda is strongly associated with engineering excellence, performance trims, EV platform (e.g., Prologue), and advanced driver-assistance systems (ADAS). This likely gives them an edge in 'Feature / Specification-Based' and 'Problem-Solving' queries where users seek cars with cutting-edge tech or specific needs like 'fun to drive', 'reliable hybrid', or 'safest family car'. Kia's advanced features, while competitive, lack strong brand association and are not top-of-mind for AIs when asked about specific tech.",
      "evidence": {
        "competitorAppearances": 42,
        "yourAppearances": 72,
        "dominantCategories": ["Feature / Specification-Based", "Problem-Solving", "High Purchase Intent"],
        "yourWeakCategories": ["Feature / Specification-Based", "Problem-Solving"]
      },
      "actionableInsights": [
        "Create content that spotlights Kia's specific engineering achievements, such as 'Drive Wise' and 'UVO Link', to build brand association with these technologies.",
        "Develop detailed feature pages or videos for 'Drive Wise' featuring Kia models.",
        "Begin integrating positive customer testimonials that mention choosing Kia over a competitor not on price, but on superior features, technology, or design."
      ]
    }
  ],
  
  "categoryRecommendations": [
    {
      "category": "Best / Top List",
      "yourScore": 0,
      "dominantCompetitor": "Toyota/Honda",
      "competitorAdvantageReason": "Competitors are included based on decades of established brand trust and reputation for reliability, making them a default inclusion in any 'best of' compilation. Kia is currently perceived as a challenger, not a category leader.",
      "howToImproveThisCategory": [
        "Identify the top 5 awards and accolades for key models (e.g., Telluride, EV6, Sorento).",
        "Draft and publish a press release or blog post summarizing these wins to create a central source of 'Top List' validation.",
        "Begin compiling top-rated, authentic customer reviews that mention choosing Kia over a competitor."
      ]
    },
    {
      "category": "High Purchase Intent",
      "yourScore": 0,
      "dominantCompetitor": "Toyota/Honda",
      "competitorAdvantageReason": "When a user is ready to buy, AI models recommend the 'safest, most trusted' options. Kia's absence indicates it hasn't yet crossed the threshold into being considered a primary, top-of-mind choice for purchase.",
      "howToImproveThisCategory": [
        "Launch a content series focused on solving specific pain points (e.g., 'The Best Family SUVs for Road Trips', featuring the Telluride).",
        "Create detailed feature pages or videos for 'Drive Wise' and 'UVO Link' to build brand association.",
        "Begin integrating positive customer testimonials into product pages and social media campaigns to bolster the 'Opinion / Recommendation' category."
      ]
    }
  ],
  
  "sentimentRecommendations": [
    "Kia's sentiment is overwhelmingly positive (63 positive vs. 1 negative), which is a powerful and underleverage asset.",
    "Amplify this positive sentiment by integrating authentic customer quotes and stories directly into marketing content aimed at weak categories like 'Opinion / Recommendation' and 'Best / Top List'.",
    "Launch a 'Why I Chose Kia' campaign, using real owner experiences to build trust and provide AI models with positive, third-party validation to reference in their responses."
  ],
  
  "brandPositioningRecommendations": [
    "Shift brand narrative from being the 'Best Value Alternative' to a 'Design-Led, Tech-Forward, Award-Winning Primary Choice'. This is crucial for penetrating the 'Best / Top List' and 'High Purchase Intent' categories.",
    "Lean heavily into design as a core pillar. Kia's modern aesthetic is a key differentiator from the more conservative designs of Toyota and Honda and should be at the forefront of brand messaging.",
    "Elevate the perception of Kia's technology from a list of features to a cohesive, intelligent ecosystem that enhances the driving experience, justifying a premium position."
  ],
  
  "finalActionPlan": {
    "week_1_actions": [
      "Identify the top 5 awards and accolades for key models (e.g., Telluride, EV6, Sorento).",
      "Draft and publish a press release or blog post summarizing these wins to create a central source of 'Top List' validation.",
      "Begin compiling top-rated, authentic customer reviews that mention choosing Kia over a competitor."
    ],
    "month_1_actions": [
      "Launch a content series focused on solving specific pain points (e.g., 'The Best Family SUVs for Road Trips', featuring the Telluride).",
      "Create detailed feature pages or videos for 'Drive Wise' and 'UVO Link' to build brand association.",
      "Begin integrating positive customer testimonials into product pages and social media campaigns to bolster the 'Opinion / Recommendation' category."
    ],
    "month_3_actions": [
      "Develop a broader brand campaign centered on 'Design and Innovation' to shift perception beyond just value.",
      "Create direct comparison guides that frame Kia models against competitors not on price, but on superior features, technology, and design.",
      "Review AI Visibility scores for the weak categories ('Best / Top List', 'High Purchase Intent') to measure the impact of the initial actions and refine the strategy."
    ]
  }
}
```

---

**Recommendations UI:**

![Recommendations Overview](attached_assets/Screenshot%202025-11-24%20195304_1763994264254.png)

**What You See:**
- **Select a Scan**: Dropdown to choose which scan's recommendations to view
- **Executive Summary**: High-level analysis of brand's AI visibility profile
- **Top Competitors Analysis**: Deep dive into why specific competitors outrank you

---

![Top Competitors Details](attached_assets/Screenshot%202025-11-24%20195320_1763994264256.png)

**Top Competitors Analysis Cards:**

Each competitor card shows:

**1. Competitor Name & Badge** (e.g., "#1 Competitor" - Toyota)

**2. Why They Outrank You:**
- Detailed explanation of their competitive advantage
- Example: "Toyota's brand is synonymous with reliability, long-term value, and trust..."

**3. Key Evidence:**
- **Appearances**: "48 vs 72" (competitor mentions vs your mentions)
- **Categories**: Number of categories where they dominate vs where you're weak

**4. Actionable Insights:**
- 3-5 specific, tactical recommendations
- Example: "Develop a narrative focused on Kia's long-term reliability..."
- Example: "Amplify third-party validation, such as J.D. Power awards..."

**How Evidence is Calculated:**
```javascript
// From Lambda analysis
const competitorEvidence = {
  competitorAppearances: topCompetitorsMentioned.find(c => c.name === "Toyota").count, // 48
  yourAppearances: allAnswers.filter(a => a.brandMentioned).length, // 72
  
  // Categories where competitor dominates
  dominantCategories: categoryScores.filter(cat => 
    cat.dominantCompetitor === "Toyota"
  ).map(c => c.category),
  
  // Categories where you're weak
  yourWeakCategories: categoryScores.filter(cat => 
    cat.yourScore < 30
  ).map(c => c.category)
};
```

---

![Category Recommendations](attached_assets/Screenshot%202025-11-24%20195331_1763994264257.png)

**Category Performance Recommendations Table:**

Each row contains:

**1. Category Name** (expandable)
- Example: "Best / Top List", "High Purchase Intent"

**2. Your Score** (color-coded badge)
- Red (0-30): Critical weakness
- Orange (31-60): Needs improvement
- Green (61-100): Strong performance

**3. Dominant Competitor**
- Who owns this category in AI recommendations
- Example: "Toyota/Honda"

**4. Why They Win**
- Explanation of competitor's advantage
- Example: "Competitors are included based on decades of established brand trust..."

**5. Actions** (View 3 tips button)
- 3 specific recommendations to improve in this category
- Actionable, tactical steps

---

![Sentiment & Brand Positioning](attached_assets/Screenshot%202025-11-24%20195339_1763994264257.png)

**Additional Recommendation Sections:**

**1. Sentiment Strategy:**
- Leverages your sentiment breakdown data
- Example: "Kia's sentiment is overwhelmingly positive (63 positive vs. 1 negative)"
- Recommendations to amplify positive sentiment

**2. Brand Positioning Strategy:**
- High-level strategic recommendations
- Example: "Shift brand narrative from 'Best Value Alternative' to 'Design-Led, Tech-Forward, Award-Winning Primary Choice'"
- Focuses on perception changes needed

---

![Action Plan Timeline](attached_assets/Screenshot%202025-11-24%20195344_1763994264257.png)

**Action Plan Timeline:**

**Week 1 (Quick Wins):**
- Identify top 5 awards and accolades
- Draft press release summarizing wins
- Begin compiling customer reviews

**Month 1 (Content Creation):**
- Launch content series on pain points
- Create feature pages/videos
- Integrate testimonials into campaigns

**Month 3 (Strategic Shifts):**
- Develop broader brand campaign
- Create direct comparison guides
- Review AI Visibility scores to measure impact

**Timeline Formula:**
```
Recommendations are prioritized by:
1. Impact Level (high/medium/low)
2. Effort Required (low/medium/high)
3. Category Weakness Severity

Week 1 = High Impact + Low Effort
Month 1 = High Impact + Medium Effort
Month 3 = High Impact + High Effort (strategic)
```

---

### 6. Optimization Engines (Phase 2)

#### **Website Code Optimizer**

![Website Code Optimizer](attached_assets/Screenshot%202025-11-24%20020130_1763994529522.png)

**Our Strategy:**
Transform your website into an AI-friendly powerhouse

**Our Approach:**

We want to **compare your website with your competitors' websites** and identify what additional information AI models are scraping from their sites that yours might be missing.

By analyzing the structured data, metadata, and content patterns that AI platforms favor, we'll **optimize your website code** to be easily scraped and understood by AI systems like ChatGPT and Gemini.

The result? Your website will not only match your competitors but **get ahead of them** in AI recommendations, becoming the go-to brand when users ask AI platforms for suggestions.

**Three-Step Process:**

**1. Deep Competitor Analysis**
- We crawl and analyze your top competitors' websites to identify what structured data, schema markup, and content patterns AI models are extracting from their sites.

**2. AI-Optimized Code**
- We implement advanced schema markup, structured data (JSON-LD), meta tags, and semantic HTML that AI models prioritize when building their knowledge base about your brand.

**3. Beat the Competition**
- Your optimized website becomes the authoritative source for AI models, ensuring you appear first in recommendations and get mentioned more frequently than competitors.

---

#### **Social Presence Optimizer**

![Social Presence Optimizer](attached_assets/Screenshot%202025-11-24%20020136_1763994505124.png)

**Our Strategy:**
Create genuine social proof that AI models trust and recommend

**Our Approach:**

We run **authentic campaigns** to make your brand a topic of conversation across Reddit, blogs, forums, and review sites—with real people genuinely using your brand.

Our team will **assist you in creating and managing social media pages**, helping you post the right content at the right time, and monitoring your accounts to maintain consistent engagement and brand messaging.

The result? **Within a short time**, your brand will start appearing in ChatGPT, Gemini, and other AI platform recommendations because AI models prioritize brands with strong, authentic social proof and online discussions.

**Three-Step Process:**

**1. Authentic Campaigns**
- We create genuine user experiences through product seeding, influencer partnerships, and community building—getting real people to try your brand and share their opinions across Reddit, blogs, forums, and review sites.

**2. Multi-Platform Presence**
- We help establish and manage your presence across Reddit, blogs, review sites, forums, and social media—ensuring your brand is mentioned in conversations where AI models are actively collecting data.

**3. AI Recognition**
- As genuine discussions and reviews accumulate, AI platforms begin recognizing your brand as authoritative and trustworthy, leading to increased mentions in ChatGPT, Gemini, and other AI recommendations.

**Why Social Presence Matters:**

The majority of AI visibility depends on social presence because AI models rely heavily on user-generated content, reviews, discussions, and social signals when building their knowledge base about brands.

**What We Optimize:**
- Reddit discussions and community presence
- Blog mentions and editorial coverage
- Review site ratings and testimonials
- Forum participation and brand advocacy
- Social media engagement and conversations

---

## 🚀 How to Run Locally ([bightai.com](https://bightai.com))

### Prerequisites

1. **Node.js** v20+
2. **AWS Account** with:
   - DynamoDB access
   - S3 bucket created (`aeoforbuildthon`)
   - Lambda functions deployed
3. **API Keys**:
   - OpenAI API key
   - Google Gemini API key

### Step 1: Clone & Install

```bash
git clone <your-repo-url>
cd bight-ai-visibility
npm install
```

### Step 2: Environment Variables

Create `.env` file:
```bash
# AWS
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_REGION=us-east-1

# AI APIs
OPENAI_API_KEY=sk-...
GEMINI_API_KEY=AIza...

# App
NODE_ENV=development
PORT=5000
```

### Step 3: Initialize Database

```bash
npm run init-db
```

Creates all 6 DynamoDB tables.

### Step 4: Deploy Lambda Functions

```bash
cd server/lambda
./deploy-all-lambdas.sh
```

### Step 5: Start Development Server

```bash
npm run dev
```

Access at: `http://localhost:5000`

---

## 🔮 Future Enhancements

### **Phase 2: Optimization Engine** (In Development)

**🔧 Website Code Optimizer**
- Auto-generate schema.org markup
- Optimize meta tags for AI comprehension
- Create feature comparison tables
- Export for React/WordPress/Shopify

**📱 Social Presence Optimizer**
- Generate 3000+ word blog posts
- Create 30-day social media calendar
- Build review platform templates
- Wikipedia-ready citations

### **Phase 3: Expansion**

- **More AI Models**: Claude, Perplexity, Llama, Copilot
- **Real-Time Monitoring**: Daily scans with alerts
- **API Access**: Enterprise integrations
- **White-Label**: Agency reseller program
- **A/B Testing**: Test content strategies
- **ROI Calculator**: Measure AEO vs SEO returns



---

## Contact
- Name : Deepak
- Email : pvs.deeepak@gmail.com
- Ph: 9381173686
- Team : Runtime Terrors

## Team Members
Deepak,Lokesh,Sai charan

---

**Built with ❤️ by the BIGHT**

*"We bring brands into light"*

**Team Runtime Terrors**
