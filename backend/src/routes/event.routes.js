import { Router } from "express";

import {
  createEventController,
  updateEventController,
  deleteEventController,
  getUpcomingEventsController,
  getEventByIdController
} from "../controllers/event.controller.js";

import { addSeatsSchema } from "../validators/event.seats.validation.js";
import { addSeatsController } from "../controllers/event.seats.controller.js";


import authenticate, {
  authorizeAdmin
} from "../middlewares/auth.middleware.js";

import validate from "../middlewares/validate.middleware.js";

import {
  createEventSchema,
  updateEventSchema
} from "../validators/event.validation.js";

import { searchEventsController } from "../controllers/event.search.controller.js";

import validateQuery from "../middlewares/validateQuery.middleware.js";

import { searchEventSchema } from "../validators/event.search.validation.js";

import { bookTicketsController } from "../controllers/booking.controller.js";
import { bookTicketsSchema } from "../validators/booking.validation.js";

const router = Router();

// Public routes
router.get("/", getUpcomingEventsController);
router.get("/:id", getEventByIdController);

// Admin-only routes
router.post(
  "/",
  authenticate,
  authorizeAdmin,
  validate(createEventSchema),
  createEventController
);

router.post(
  "/:id/book",
  authenticate,
  validate(bookTicketsSchema),
  bookTicketsController,
);

router.put(
  "/:id",
  authenticate,
  authorizeAdmin,
  validate(updateEventSchema),
  updateEventController
);

router.delete(
  "/:id",
  authenticate,
  authorizeAdmin,
  deleteEventController
);

router.get(
  "/search",
  validateQuery(searchEventSchema),
  searchEventsController
);


router.post(
  "/:id/add-seats",
  authenticate,
  authorizeAdmin,
  validate(addSeatsSchema),
  addSeatsController,
);


// Public routes — /search MUST come before /:id
router.get("/", getUpcomingEventsController);

router.get(
  "/search",
  validateQuery(searchEventSchema),
  searchEventsController
);

router.get("/:id", getEventByIdController);

export default router;
