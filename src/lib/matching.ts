import { differenceInCalendarDays } from "date-fns";
import { connectDB } from "@/lib/db";
import { Item, type IItem } from "@/models/Item";
import { Match } from "@/models/Match";
import { DEFAULT_MATCH_THRESHOLD } from "@/lib/constants";

interface MatchCandidate {
  score: number;
  reasoning: string;
  item: IItem;
}

export async function refreshMatchesForItem(itemId: string) {
  await connectDB();
  const item = await Item.findById(itemId);
  if (!item) return;

  const counterpartType = item.type === "lost" ? "found" : "lost";

  const candidates = await Item.find({
    type: counterpartType,
    status: { $in: ["open", "matched"] },
    verified: true,
  });

  const evaluated: MatchCandidate[] = candidates
    .map((candidate) => ({
      item: candidate,
      ...scorePair(item, candidate),
    }))
    .filter((entry) => entry.score >= DEFAULT_MATCH_THRESHOLD)
    .sort((a, b) => b.score - a.score);

  for (const candidate of evaluated.slice(0, 5)) {
    await Match.findOneAndUpdate(
      { lostItem: item.type === "lost" ? item._id : candidate.item._id, foundItem: item.type === "found" ? item._id : candidate.item._id },
      {
        confidence: candidate.score,
        reasoning: candidate.reasoning,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    if (candidate.score >= 0.75) {
      await Item.findByIdAndUpdate(item._id, {
        status: "matched",
        matchedItem: candidate.item._id,
      });
      await Item.findByIdAndUpdate(candidate.item._id, {
        status: "matched",
        matchedItem: item._id,
      });
    }
  }
}

function scorePair(a: IItem, b: IItem) {
  const textScore = cosineSimilarity(
    tokenize(a.description + " " + (a.aiTags ?? []).join(" ")),
    tokenize(b.description + " " + (b.aiTags ?? []).join(" "))
  );
  const categoryScore = a.category === b.category ? 1 : 0;
  const locationScore = cosineSimilarity(tokenize(a.location), tokenize(b.location));
  const daysDiff = Math.abs(differenceInCalendarDays(a.date, b.date));
  const dateScore = Math.max(0, 1 - daysDiff / 14);

  const score = textScore * 0.5 + categoryScore * 0.2 + locationScore * 0.15 + dateScore * 0.15;
  const reasoning = `Text:${textScore.toFixed(2)} Cat:${categoryScore} Loc:${locationScore.toFixed(
    2
  )} Date:${dateScore.toFixed(2)}`;

  return { score, reasoning };
}

function tokenize(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function cosineSimilarity(aTokens: string[], bTokens: string[]) {
  if (!aTokens.length || !bTokens.length) return 0;
  const freqA = termFrequency(aTokens);
  const freqB = termFrequency(bTokens);

  const vocab = new Set([...Object.keys(freqA), ...Object.keys(freqB)]);
  let dot = 0;
  let magA = 0;
  let magB = 0;

  vocab.forEach((term) => {
    const aVal = freqA[term] ?? 0;
    const bVal = freqB[term] ?? 0;
    dot += aVal * bVal;
    magA += aVal * aVal;
    magB += bVal * bVal;
  });

  if (!magA || !magB) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

function termFrequency(tokens: string[]) {
  return tokens.reduce<Record<string, number>>((acc, token) => {
    acc[token] = (acc[token] ?? 0) + 1;
    return acc;
  }, {});
}
