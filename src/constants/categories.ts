/** Crop categories, identical to the server enum (krishihaat_server src/constants/enums.ts). */
export const CROP_CATEGORIES = ["Fruit", "Vegetable", "Rice & Grain", "Fish", "Honey & Dairy", "Spice"] as const;
export type CropCategory = (typeof CROP_CATEGORIES)[number];

/** Link to /batches filtered by one category (Challenge 1 keeps filters in the URL). */
export const categoryHref = (category: CropCategory) => `/batches?category=${encodeURIComponent(category)}`;
