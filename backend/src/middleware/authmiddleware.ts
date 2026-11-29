import type { Request,Response, NextFunction } from "express";
import { statuscode } from "../utils/statuscode";
import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import env from "../lib/env";
import { prisma } from "../lib/db";

export async function authmiddlware (req: Request, res: Response, next: NextFunction)
{
    const token = req.cookies["auth-token"];
    if(!token) return res.status(statuscode.unauth).json({ message :"Not Logged-in" });
    
    const verify = jwt.verify(token, env.JWT_SECRET) as JwtPayload
    req.userId = verify.id;
    next();
}