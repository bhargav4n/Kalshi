import { Router } from "express";
import { validate } from "../middleware/validate";
import { onrampSchema } from "../utils/validation";
import { authmiddlware } from "../middleware/authmiddleware";
import { getbalance, gettransaction, onramp } from "../controllers/user.controller";
import { profile } from "../controllers/user.controller";
import { getEvents, getEventsbyId, getMarketbyId } from "../controllers/events.controllers";

const router = Router();

// Profile details
router.get("/profile", authmiddlware, profile);
router.post("/onramp", validate(onrampSchema), authmiddlware, onramp);
router.get("/transaction", authmiddlware, gettransaction);
router.get("/balance", authmiddlware, getbalance);

// Events to all the users : works without authmiddleware
router.get("/events", getEvents)
router.get("/events/:Id", getEventsbyId)
router.get("/markets/:Id", getMarketbyId)

export default router;