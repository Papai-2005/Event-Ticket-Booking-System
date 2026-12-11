import { describe, expect, it } from "@jest/globals";

import {
  EVENT_CATEGORIES,
  EVENT_DEFAULT_PAGE,
  EVENT_DEFAULT_LIMIT,
  EVENT_MAX_LIMIT
} from "../../src/constants/event.constants.js";

describe("Event Constants", () => {
  it("should contain all supported event categories", () => {
    expect(EVENT_CATEGORIES).toEqual([
      "CONCERT",
      "CONFERENCE",
      "SPORTS",
      "THEATRE",
      "OTHER"
    ]);
  });

  it("should define default pagination values", () => {
    expect(EVENT_DEFAULT_PAGE).toBe(1);
    expect(EVENT_DEFAULT_LIMIT).toBe(10);
  });

  it("should define maximum pagination limit", () => {
    expect(EVENT_MAX_LIMIT).toBe(100);
  });
});
