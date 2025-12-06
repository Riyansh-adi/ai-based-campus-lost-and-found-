import OpenAI from "openai";
import { ITEM_CATEGORIES } from "@/lib/constants";

export interface AIInsight {
  summary: string;
  tags: string[];
  categorySuggestion?: string;
}

const openaiClient = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

export async function generateItemInsights(description: string): Promise<AIInsight> {
  if (!description) {
    return fallbackInsights("");
  }

  if (!openaiClient) {
    return fallbackInsights(description);
  }

  try {
    const response = await openaiClient.responses.create({
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      input: `You are an assistant for a campus lost and found portal. Summarize the item description in 2 sentences, suggest up to 3 concise tags, and decide the best fitting category from this list: ${ITEM_CATEGORIES.join(
        ", "
      )}. Return JSON with keys summary, tags, category.`,
      temperature: 0.2,
    });

    const firstOutput = response.output?.[0];
    const content =
      firstOutput && "content" in firstOutput
        ? (firstOutput as { content?: Array<{ type: string; text?: string }> }).content?.[0]
        : null;
    if (content?.type === "output_text" && content.text) {
      const parsed = JSON.parse(content.text);
      return {
        summary: parsed.summary ?? parsed.Summary ?? fallbackInsights(description).summary,
        tags: parsed.tags ?? parsed.Tags ?? fallbackInsights(description).tags,
        categorySuggestion:
          parsed.category ?? parsed.Category ?? fallbackCategory(description),
      };
    }
  } catch (error) {
    console.warn("AI generation fallback", error);
  }

  return fallbackInsights(description);
}

function fallbackInsights(description: string): AIInsight {
  const normalized = description.toLowerCase();
  const tags = Array.from(
    new Set(
      normalized
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((word) => word.length > 4)
        .slice(0, 3)
    )
  );

  return {
    summary:
      description.length > 160
        ? `${description.slice(0, 157)}...`
        : description,
    tags,
    categorySuggestion: fallbackCategory(description),
  };
}

function fallbackCategory(description: string) {
  const text = description.toLowerCase();
  if (text.match(/id|card|license|badge/)) return "Cards & IDs";
  if (text.match(/laptop|phone|tablet|charger|earbud|headphone/)) return "Electronics";
  if (text.match(/hoodie|jacket|shirt|shoe|clothing/)) return "Clothing";
  if (text.match(/book|notebook|binder|textbook/)) return "Books & Notes";
  if (text.match(/ball|racket|gym|fitness/)) return "Sports & Fitness";
  if (text.match(/wallet|ring|watch|jewelry|band/)) return "Accessories";
  if (text.match(/bag|backpack|case/)) return "Bags & Cases";
  return "Other";
}
