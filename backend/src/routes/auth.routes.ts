import { Router } from "express";
import { signin, signup } from "../controllers/auth.controllers";
import { validate } from "../middleware/validate";
import { signupSchema, signinSchema } from "../utils/validation";

const router = Router();

router.post("/signup", validate(signupSchema), signup);
router.post("/signin", validate(signinSchema), signin)

export default router;