import { Router } from "express";
import { authmiddlware } from "../middleware/authmiddleware";
import { validate } from "../middleware/validate";
import { eventSchema, marketSchema, resolveSchema } from "../utils/validation";
import { adminmiddleware } from "../middleware/adminmiddlware";
import { createEvent, createMarket, resolveMarket } from "../controllers/events.controllers";
const route = Router();

route.post("/event", authmiddlware, adminmiddleware, validate(eventSchema), createEvent);
route.post("/event/:Id/market", authmiddlware, adminmiddleware, validate(marketSchema), createMarket);
route.post("/market/:Id/resolve", authmiddlware, adminmiddleware, validate(resolveSchema), resolveMarket)

export default route;