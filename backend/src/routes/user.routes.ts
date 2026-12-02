import { Router } from "express";
import { validate } from "../middleware/validate";
import { onrampSchema } from "../utils/validation";
import { authmiddlware } from "../middleware/authmiddleware";
import { getbalance, gettransaction, onramp } from "../controllers/user.controller";
import { me } from "../controllers/user.controller";

const router = Router();

router.get("/profile", authmiddlware, me);
router.post("/onramp", validate(onrampSchema), authmiddlware, onramp);
router.get("/transaction", authmiddlware, gettransaction);

export default router;