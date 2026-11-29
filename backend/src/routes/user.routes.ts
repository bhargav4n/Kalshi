import { Router } from "express";
import { authmiddlware } from "../middleware/authmiddleware";
import { me } from "../controllers/user.controller";

const router = Router();

router.post("/me", authmiddlware, me);

export default router;