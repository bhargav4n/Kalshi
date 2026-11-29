import { Router } from "express";
import { addbalance, logout, signin, signup } from "../controllers/auth.controllers";
import { validate } from "../middleware/validate";
import { signupSchema, signinSchema, balanceSchema } from "../utils/validation";
import { authmiddlware } from "../middleware/authmiddleware";

const router = Router();

router.post("/signup", validate(signupSchema), signup);
router.post("/signin", validate(signinSchema), signin);

router.post("/addbalance", validate(balanceSchema), authmiddlware, addbalance)

router.post("/logout", authmiddlware, logout)

export default router;