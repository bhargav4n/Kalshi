import { prisma } from "../lib/db";
import type { Request, Response } from "express";
import { statuscode } from "../utils/statuscode";

export async function me(req: Request, res: Response)
{
    const userId = req.userId;
    const userdetails = await prisma.user.findUnique({where : {id : userId}});
    res.status(statuscode.ok).json(
        {
            Id : userdetails?.id,
            Name : userdetails?.username,
            Email : userdetails?.email,
            Balance : userdetails?.balance,
            LockedBalance : userdetails?.lockedBalance
        }
    )
}