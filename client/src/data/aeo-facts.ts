export interface AEOFact {
  category: "stat" | "tip" | "insight" | "trend";
  text: string;
  icon?: string;
}

export const aeoFacts: AEOFact[] = [
  // Statistics
  { category: "stat", text: "67% of AI users trust the first brand mentioned in responses", icon: "📊" },
  { category: "stat", text: "ChatGPT processes over 100 million queries daily across 180+ countries", icon: "🌍" },
  { category: "stat", text: "AI-powered search influences $1.8 trillion in global purchasing decisions", icon: "💰" },
  { category: "stat", text: "Brands mentioned in top 3 positions get 85% more click-throughs", icon: "🎯" },
  { category: "stat", text: "Average user spends 4.2 minutes reading AI-generated recommendations", icon: "⏱️" },
  { category: "stat", text: "73% of B2B buyers use AI assistants for product research", icon: "🔍" },
  { category: "stat", text: "AI mentions increase brand trust scores by 40% on average", icon: "🤝" },
  { category: "stat", text: "92% of users consider AI recommendations as credible as expert advice", icon: "✨" },
  
  // Tips
  { category: "tip", text: "Pro tip: Being mentioned first by AI models can increase conversions by 3x", icon: "💡" },
  { category: "tip", text: "Quick win: Update your meta descriptions - AI models heavily reference them", icon: "🚀" },
  { category: "tip", text: "Expert advice: Publish detailed comparison content to dominate category queries", icon: "📝" },
  { category: "tip", text: "Growth hack: Answer common 'best [category]' questions on your site", icon: "📈" },
  { category: "tip", text: "Smart move: Optimize for long-tail buyer-intent queries, not just keywords", icon: "🎓" },
  { category: "tip", text: "Pro strategy: Create content that answers 'alternative to [competitor]' searches", icon: "🎯" },
  { category: "tip", text: "Insider secret: AI models favor brands with strong third-party reviews", icon: "⭐" },
  { category: "tip", text: "Best practice: Include pricing transparency - AI models reward clarity", icon: "💎" },
  
  // Insights
  { category: "insight", text: "Interesting: AI models remember brand context from recent news and updates", icon: "🧠" },
  { category: "insight", text: "Discovery: Questions with 'vs' get 5x more brand comparisons", icon: "🔬" },
  { category: "insight", text: "Pattern found: Local queries have 60% higher conversion intent", icon: "📍" },
  { category: "insight", text: "Research shows: AI models cite brands with clear use-case documentation", icon: "📚" },
  { category: "insight", text: "Data reveals: Problem-solving queries generate the highest engagement", icon: "🎯" },
  { category: "insight", text: "Analysis confirms: Budget-conscious queries mention 3-5 brands on average", icon: "💰" },
  { category: "insight", text: "Study finds: Sentiment matters - positive AI mentions drive 2x more leads", icon: "😊" },
  { category: "insight", text: "Evidence suggests: Technical specs increase AI recommendation confidence", icon: "🔧" },
  
  // Trends
  { category: "trend", text: "Trending now: Voice search queries are reshaping AI recommendation patterns", icon: "🎤" },
  { category: "trend", text: "Rising fast: Multi-model comparisons becoming standard in purchase decisions", icon: "📊" },
  { category: "trend", text: "New wave: AI-first brands gaining 40% faster market penetration", icon: "🌊" },
  { category: "trend", text: "Hot topic: Answer Engine Optimization replacing traditional SEO priorities", icon: "🔥" },
  { category: "trend", text: "Market shift: 83% of Gen Z starts product research with AI chatbots", icon: "👥" },
  { category: "trend", text: "Emerging pattern: Conversational queries outperforming keyword searches", icon: "💬" },
  { category: "trend", text: "Industry change: AI visibility now tracked alongside traditional metrics", icon: "📈" },
  { category: "trend", text: "Future outlook: AI recommendations influencing $5T+ by 2026", icon: "🔮" },
  
  // More Statistics
  { category: "stat", text: "AI models reference your website structure in 91% of brand mentions", icon: "🏗️" },
  { category: "stat", text: "Brands with FAQ sections get mentioned 3.2x more frequently", icon: "❓" },
  { category: "stat", text: "58% of AI responses include competitor comparisons unprompted", icon: "⚖️" },
  { category: "stat", text: "Average AI response mentions 2.4 brands per recommendation query", icon: "🔢" },
  
  // More Tips
  { category: "tip", text: "Advanced tactic: Create category-defining content to own niche queries", icon: "👑" },
  { category: "tip", text: "Power move: Optimize for 'how to choose' queries in your industry", icon: "🎯" },
  { category: "tip", text: "Winning strategy: Build detailed pricing guides - AI models love transparency", icon: "💵" },
  { category: "tip", text: "Expert technique: Use structured data to help AI models understand your offerings", icon: "🏷️" },
  
  // More Insights
  { category: "insight", text: "Observation: Brands with clear positioning get cited more confidently", icon: "🎨" },
  { category: "insight", text: "Finding: Use-case specific content drives 4x higher AI visibility", icon: "📋" },
  { category: "insight", text: "Reality check: Zero-click AI answers are replacing traditional search results", icon: "⚡" },
  { category: "insight", text: "Key learning: AI models prioritize recent, well-structured content", icon: "📅" },
  
  // More Trends  
  { category: "trend", text: "Breaking: Real-time AI training changing how brands maintain visibility", icon: "⚙️" },
  { category: "trend", text: "Momentum building: AEO specialists becoming essential for growth teams", icon: "👔" },
  { category: "trend", text: "Watch this: AI model citations now factor into brand valuations", icon: "💼" },
  { category: "trend", text: "Game changer: Conversational commerce through AI assistants exploding", icon: "🛒" },
  
  // Additional variety
  { category: "stat", text: "Brands in AI top 3 see 127% higher brand recall scores", icon: "🧩" },
  { category: "tip", text: "Quick optimization: Update your 'About' page - AI reads it first", icon: "📄" },
  { category: "insight", text: "Surprising truth: AI models cite YouTube descriptions in product queries", icon: "🎥" },
  { category: "trend", text: "On the rise: Multi-language AI queries growing 300% year-over-year", icon: "🗣️" },
  { category: "stat", text: "Companies tracking AEO metrics grow 2.3x faster than competitors", icon: "📊" },
  { category: "tip", text: "Simple win: Add comparison tables - AI models parse and cite them", icon: "📊" },
];

export function getRandomFact(): AEOFact {
  return aeoFacts[Math.floor(Math.random() * aeoFacts.length)];
}

export function getFactsByCategory(category: AEOFact['category']): AEOFact[] {
  return aeoFacts.filter(fact => fact.category === category);
}
