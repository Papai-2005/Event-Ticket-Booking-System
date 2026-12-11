import { Router } from "express";
import authenticate, { authorizeAdmin } from "../middlewares/auth.middleware.js";
import {
  getMyBookingsController,
  cancelBookingController,
  getAllBookingsController,
} from "../controllers/booking.controller.js";

const router = Router();

router.use(authenticate);

router.get("/", authorizeAdmin, getAllBookingsController);
router.get("/me", getMyBookingsController);
router.post("/:id/cancel", cancelBookingController);

export default router;
