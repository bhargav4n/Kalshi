import { prisma } from "../lib/db";
import type { Request, Response } from "express";
import { statuscode } from "../utils/statuscode";

export async function profile(req: Request, res: Response)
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

export async function onramp (req: Request, res: Response) 
{
    const userId : string = req.userId;
    const amount = BigInt(req.body.balance);
    const [userdetails] = await prisma.$transaction([
        prisma.user.update({
            where : {id : userId},
            data : {balance : {increment: amount}}
        }),
        prisma.txLog.create({
            data: {userId , type : "ONRAMP", amount : amount}
        })
    ])
    const balance  = userdetails.balance;
    res.status(statuscode.ok).json({balance});
}

export async function getbalance (req: Request, res: Response) 
{
    const userId : string = req.userId;
    const userdetails = await prisma.user.findFirst({
        where : {id : userId}
    })
    res.status(statuscode.ok).json({balance : userdetails?.balance})
}

export async function gettransaction (req : Request, res: Response)
{
    const userId : string = req.userId;
    const userdetails = await prisma.txLog.findMany({
        where : {userId : userId}
    })
    res.status(statuscode.ok).json(
        userdetails.map((item)=>({
        transactionId : item.id,
        type : item.type,
        amount : item.amount,
        createdAt : item.createdAt
    })))
}

export async function getpositions (req : Request, res : Response)
{
    const userId = req.userId;
    const positions = await prisma.stockBalance.findMany(
        {
            where : { userId : userId},
            include : { market : true}
        }
    )
    const newPositions = positions.map((item)=>({
        marketId : item.market.id,
        marketTitle : item.market.title,
        type : item.type,
        qty : item.qty,
        lockedQty : item.locked
    }))
    res.status(statuscode.ok).json(newPositions);
}

