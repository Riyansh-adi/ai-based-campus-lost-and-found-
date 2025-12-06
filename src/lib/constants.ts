export const AUTH_COOKIE_NAME = "campus-lost-found-token";
export const DEFAULT_MATCH_THRESHOLD = Number(
  process.env.MATCH_CONFIDENCE_THRESHOLD ?? 0.55
);

export const ITEM_CATEGORIES = [
  "Electronics",
  "Cards & IDs",
  "Books & Notes",
  "Clothing",
  "Accessories",
  "Sports & Fitness",
  "Bags & Cases",
  "Other",
];
