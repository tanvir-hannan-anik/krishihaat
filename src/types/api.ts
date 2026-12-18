/** Success envelope of the Express API: `{ success, message, data, meta? }`. */
export type ApiSuccess<T, M = undefined> = {
  success: true;
  message?: string;
  data: T;
  meta?: M;
};

/** Paginated list payloads (e.g. GET /api/batches → `{ batches, total, page, limit, totalPages }`). */
export type Paginated<K extends string, T> = { [P in K]: T[] } & {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};
