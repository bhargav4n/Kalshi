import type { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/db";
import { statuscode } from "../utils/statuscode";

export async function adminmiddleware (req : Request, res: Response, next : NextFunction)
{
    const userId = req.userId;
    const result = await prisma.user.findFirst({where : { id : userId, role: 'ADMIN'}})
    if(!result)
        return res.status(statuscode.forbidden).json({message:"Admins only"});
    next();
}