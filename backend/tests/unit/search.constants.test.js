import { describe, expect, it } from "@jest/globals";

import {
  DEFAULT_SEARCH_PAGE,
  DEFAULT_SEARCH_LIMIT,
  MAX_SEARCH_LIMIT,
  ALLOWED_EVENT_SORT_FIELDS,
  DEFAULT_EVENT_SORT_FIELD,
  DEFAULT_EVENT_SORT_ORDER
} from "../../src/constants/search.constants.js";

describe("Search Constants", () => {
  it("should define default pagination values", () => {
    expect(DEFAULT_SEARCH_PAGE).toBe(1);
    expect(DEFAULT_SEARCH_LIMIT).toBe(10);
    expect(MAX_SEARCH_LIMIT).toBe(100);
  });

  it("should define supported sorting fields", () => {
    expect(ALLOWED_EVENT_SORT_FIELDS).toEqual([
      "dateTime",
      "ticketPrice",
      "name"
    ]);
  });

  it("should define default sorting configuration", () => {
    expect(DEFAULT_EVENT_SORT_FIELD).toBe("dateTime");
    expect(DEFAULT_EVENT_SORT_ORDER).toBe("asc");
  });
});
