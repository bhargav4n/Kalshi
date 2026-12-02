import { Router } from "express";
import { logout, signin, signup } from "../controllers/auth.controllers";
import { validate } from "../middleware/validate";
import { signupSchema, signinSchema } from "../utils/validation";
import { authmiddlware } from "../middleware/authmiddleware";

const router = Router();

router.post("/signup", validate(signupSchema), signup);
router.post("/signin", validate(signinSchema), signin);

router.post("/logout", authmiddlware, logout)

export default router;