import { Router } from "express";
import { validate } from "../middleware/validate";
import { onrampSchema, splitSchema } from "../utils/validation";
import { authmiddlware } from "../middleware/authmiddleware";
import { getstockBalance, profile } from "../controllers/user.controller";
import { getbalance, gettransaction, onramp } from "../controllers/user.controller";
import { getEvents, getEventsbyId, getMarketbyId } from "../controllers/events.controllers";
import { splitFn } from "../controllers/markets.controllers";


const router = Router();

// Profile details
router.get("/profile", authmiddlware, profile);
router.post("/onramp", authmiddlware, validate(onrampSchema), onramp);
router.get("/transaction", authmiddlware, gettransaction);
router.get("/balance", authmiddlware, getbalance);
router.get("/stockbalance", authmiddlware, getstockBalance);

// Events to all the users : works without authmiddleware
router.get("/events", getEvents);
router.get("/events/:Id", getEventsbyId);
router.get("/markets/:Id", getMarketbyId);

// split and merge 
router.post("/markets/:Id/split", authmiddlware, validate(splitSchema), splitFn);

export default router;