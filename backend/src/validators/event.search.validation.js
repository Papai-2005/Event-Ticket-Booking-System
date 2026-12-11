import { z } from "zod";

import { EVENT_CATEGORIES } from "../constants/event.constants.js";

import {
  DEFAULT_SEARCH_PAGE,
  DEFAULT_SEARCH_LIMIT,
  MAX_SEARCH_LIMIT,
  ALLOWED_EVENT_SORT_FIELDS,
  DEFAULT_EVENT_SORT_FIELD,
  DEFAULT_EVENT_SORT_ORDER
} from "../constants/search.constants.js";

const optionalDate = z.string().optional().transform((value) => {
  if (!value) return undefined;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date;
});

export const searchEventSchema = z.object({
  name: z.string().trim().max(100).optional(),

  venue: z.string().trim().max(150).optional(),

  category: z.enum(EVENT_CATEGORIES).optional(),

  startDate: optionalDate,

  endDate: optionalDate,

  minPrice: z.coerce.number().finite().min(0).optional(),

  maxPrice: z.coerce.number().finite().min(0).optional(),

  page: z.coerce.number().int().min(1)
    .default(DEFAULT_SEARCH_PAGE),

  limit: z.coerce.number().int().min(1)
    .max(MAX_SEARCH_LIMIT)
    .default(DEFAULT_SEARCH_LIMIT),

  sortBy: z.enum(ALLOWED_EVENT_SORT_FIELDS)
    .default(DEFAULT_EVENT_SORT_FIELD),

  sortOrder: z.enum(["asc", "desc"])
    .default(DEFAULT_EVENT_SORT_ORDER)
}).refine(
  (data) => {
    if (data.minPrice !== undefined && data.maxPrice !== undefined) {
      return data.minPrice <= data.maxPrice;
    }

    return true;
  },
  {
    message: "Minimum price cannot exceed maximum price",
    path: ["maxPrice"]
  }
).refine(
  (data) => {
    if (data.startDate && data.endDate) {
      return (
        data.startDate instanceof Date &&
        data.endDate instanceof Date &&
        data.startDate <= data.endDate
      );
    }

    return true;
  },
  {
    message: "Start date cannot be later than end date",
    path: ["endDate"]
  }
).refine(
  (data) => {
    return (
      (!data.startDate || data.startDate instanceof Date) &&
      (!data.endDate || data.endDate instanceof Date)
    );
  },
  {
    message: "Invalid date format"
  }
);
