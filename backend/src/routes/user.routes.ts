import { Router } from "express";
import { validate } from "../middleware/validate";
import { onrampSchema, orderSchema, split_merge_Schema } from "../utils/validation";
import { authmiddlware } from "../middleware/authmiddleware";
import { getpositions, profile } from "../controllers/user.controller";
import { getbalance, gettransaction, onramp } from "../controllers/user.controller";
import { getEvents, getEventsbyId, getMarketbyId } from "../controllers/events.controllers";
import { claimFn, mergeFn, splitFn } from "../controllers/markets.controllers";
import { createOrder, deleteOrder, getOrders } from "../controllers/orders.controllers";
import { getOrderbook } from "../controllers/orderbook.controllers";


const router = Router();

// Profile details
router.get("/profile", authmiddlware, profile);
router.post("/onramp", authmiddlware, validate(onrampSchema), onramp);
router.get("/transaction", authmiddlware, gettransaction);
router.get("/balance", authmiddlware, getbalance);
router.get("/positions", authmiddlware, getpositions);

// Events to all the users : works without authmiddleware
router.get("/events", getEvents);
router.get("/events/:Id", getEventsbyId);
router.get("/markets/:Id", getMarketbyId);

// split, merge and claim 
router.post("/markets/:Id/split", authmiddlware, validate(split_merge_Schema), splitFn);
router.post("/markets/:Id/merge", authmiddlware, validate(split_merge_Schema), mergeFn)
router.post("/markets/:Id/claim", authmiddlware, claimFn)

// orders
router.post("/orders", authmiddlware, validate(orderSchema), createOrder)
router.delete("/orders/:Id", authmiddlware, deleteOrder)
router.get("/orders", authmiddlware, getOrders)

// orderBook 
router.get("/market/:Id/orderbook", getOrderbook)

export default router;