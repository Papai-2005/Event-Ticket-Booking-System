import prisma from "../config/database.js";

import {
  DEFAULT_SEARCH_PAGE,
  DEFAULT_SEARCH_LIMIT,
  DEFAULT_EVENT_SORT_FIELD,
  DEFAULT_EVENT_SORT_ORDER
} from "../constants/search.constants.js";

export const searchEvents = async (filters = {}) => {
  const {
    name,
    venue,
    category,
    startDate,
    endDate,
    minPrice,
    maxPrice,
    page = DEFAULT_SEARCH_PAGE,
    limit = DEFAULT_SEARCH_LIMIT,
    sortBy = DEFAULT_EVENT_SORT_FIELD,
    sortOrder = DEFAULT_EVENT_SORT_ORDER
  } = filters;

  const now = new Date();

  const where = {
    dateTime: {
      gt: now,
      ...(startDate && { gte: startDate }),
      ...(endDate && { lte: endDate })
    }
  };

  if (name) {
    where.OR = [
      {
        name: {
          contains: name,
          mode: "insensitive"
        }
      },
      {
        eventCode: {
          contains: name,
          mode: "insensitive"
        }
      }
    ];
  }

  if (venue) {
    where.venue = {
      contains: venue,
      mode: "insensitive"
    };
  }

  if (category) {
    where.category = category;
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    where.ticketPrice = {
      ...(minPrice !== undefined && { gte: minPrice }),
      ...(maxPrice !== undefined && { lte: maxPrice })
    };
  }

  const skip = (page - 1) * limit;

  const [events, totalResults] = await prisma.$transaction([
    prisma.event.findMany({
      where,
      skip,
      take: limit,
      orderBy: [
        { [sortBy]: sortOrder },
        { id: "asc" }
      ]
    }),

    prisma.event.count({ where })
  ]);

  const totalPages = Math.ceil(totalResults / limit);

  return {
    events,
    pagination: {
      currentPage: page,
      limit,
      totalResults,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1
    }
  };
};
