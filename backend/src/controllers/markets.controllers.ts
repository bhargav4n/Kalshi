import type { Request, Response } from "express";
import type { Createparams } from "../types/admins.types";
import type { CreateSplitMergeBody } from "../types/users.types";
import { prisma } from "../lib/db";
import { statuscode } from "../utils/statuscode";
import { StockType } from "../generated/prisma/enums";
import { AppError } from "../utils/appError";

export async function splitFn (
    req : Request<Createparams,{},CreateSplitMergeBody>, 
    res : Response)
    {
        const userId = req.userId;
        const marketId = req.params.Id;
        const qty = req.body.qty;
        const cost = BigInt(qty) * 100n;

        const marketDetails = await prisma.market.findFirst({where : { id : marketId }})
        if (!marketDetails) 
            return res.status(statuscode.not_found).json({ message: "Market not found" });
        if(marketDetails?.status!=="OPEN")
            return res.status(statuscode.bad_request).json({ message: "Market is not open" });

        // takes 100 × qty from the user's balance, 
        // adds qty YES and qty NO to their StockBalance, 
        // increases the market's totalIssued by qty, 
        // and writes a TxLog (SPLIT). 
        // All in one $transaction.        
        try
        {
            const [userDetails] = await prisma.$transaction([
            prisma.user.update(
                {
                    where : { id : userId, balance : { gte : cost} },
                    data : { balance : { decrement : cost}}
                }
            ),
            prisma.stockBalance.upsert(
                {
                    where : { userId_marketId_type : {userId : userId, marketId : marketId, type : "YES"}},
                    update : { qty : { increment : qty }},
                    create : { userId, marketId, type : "YES", qty}
                }
            ),
            prisma.stockBalance.upsert(
                {
                    where : { userId_marketId_type : {userId : userId, marketId : marketId, type : "NO"}},
                    update : { qty : { increment : qty }},
                    create : { userId, marketId, type : "NO", qty}
                }
            ),
            prisma.market.update(
                {
                    where : { id : marketId },
                    data : { totalIssued : { increment : qty }}
                }
            ),
            prisma.txLog.create(
                {
                    data : { userId : userId, type : "SPLIT", amount : cost }
                }
            )])
            res.status(statuscode.ok).json({balance : userDetails.balance})
        }
        catch(err : any)
        {
            if(err.code==="P2025")
                return res.status(statuscode.bad_request).json({ message: "Insufficient balance" });
            throw err;
        }
    }

export async function mergeFn (
    req : Request <Createparams, {}, CreateSplitMergeBody>,
    res : Response)
    {
        const userId = req.userId;
        const marketId = req.params.Id;
        const qty = req.body.qty;
        const cost = BigInt(qty) * 100n;
        const marketDetails = await prisma.market.findFirst({ where : { id : marketId}})
        if(!marketDetails)
            return res.status(statuscode.not_found).json({ message: "Market not found" });
        if(marketDetails.status!=="OPEN")
            return res.status(statuscode.bad_request).json({ message: "Market is not open" });

        // Check if the user has enough tokens - no token or less tokens
        const available = await prisma.stockBalance.findMany({ where : { userId : userId, marketId: marketId} })
        const yes = available.find(item => item.type ==="YES");
        const no = available.find(item => item.type ==="NO");
        if(!yes || !no)
            return res.status(statuscode.bad_request).json({message : "Not enough tokens"})
        if((yes.qty-yes.locked) < qty || (no.qty-no.locked) < qty)
            return res.status(statuscode.bad_request).json({message : "Not enough unlocked tokens"})


        // update : stockBalance, user, market and TxLog
        const [userdetails] = await prisma.$transaction([
            prisma.user.update(
                {
                    where : { id : userId },
                    data : { balance : { increment : cost }}
                }
            ),
            prisma.stockBalance.update({
                where : { userId_marketId_type : { userId : userId, marketId : marketId, type : "YES"}},
                data : { qty : { decrement : qty }}
            }),
            prisma.stockBalance.update({
                where : { userId_marketId_type : { userId : userId, marketId : marketId, type : "NO"}},
                data : { qty : { decrement : qty }}
            }),
            prisma.market.update(
                {
                    where : { id : marketId },
                    data : { totalIssued : { decrement : qty }}
                }
            ),
            prisma.txLog.create(
                {
                    data : { userId : userId, type : "MERGE", amount : cost}
                }
            )
        ])
        res.status(statuscode.ok).json({balance : userdetails.balance});
    }

export async function claimFn(
    req : Request<Createparams>,
    res : Response)
    {
        let finalData;
        const marketId = req.params.Id;
        const userId = req.userId;
        const marketDetails = await prisma.market.findFirst({ where : { id : marketId, status : "RESOLVED" }});
        if(!marketDetails)
            return res.status(statuscode.not_found).json({message : "No market found"});
        const resolution = marketDetails.resolution;
        const winningType = resolution === "YES" ? StockType.YES : StockType.NO;
        const loosingType = resolution === "NO" ? StockType.YES : StockType.NO;

        try
        {
            finalData = await prisma.$transaction(async(tx)=>
                {
                    // find the winning row token
                    const winningRow  = await tx.stockBalance.findUnique({
                        where : { userId_marketId_type : { userId : userId, marketId : marketId, type : winningType }}
                    });
                    if(!winningRow || winningRow.qty === 0)
                        throw new AppError ("Nothing to claim", statuscode.bad_request);

                    // update the wining token to zero before the payout
                    const result = await tx.stockBalance.updateMany({
                        where : { userId : userId, marketId : marketId, type : winningType, qty : { gt : 0}},
                        data : { qty : 0 }
                    });
                    if(result.count === 0)
                        throw new AppError("Already claimed", statuscode.bad_request);

                    // update the payout
                    const balance = await tx.user.update({
                        where : { id : userId },
                        data : { balance : { increment : winningRow.qty * 100 }}
                    });

                    // zero the loosing row
                    await tx.stockBalance.updateMany({
                        where : { userId : userId, marketId : marketId, type : loosingType },
                        data : { qty : 0}
                    });

                    // update the TxLog
                    await tx.txLog.create({
                        data : { userId : userId, type : "CLAIM", amount : winningRow.qty * 100}
                    });

                    return {
                        payout : winningRow.qty*100,
                        balance : balance.balance
                    }
                })
            return res.status(statuscode.ok).json(finalData);
        }
        catch(err : any)
        {
            if(err instanceof AppError)
                return res.status(err.statusCode).json({message : err.message});
            return res.status(statuscode.internal_server_error).json({message : "Something went wrong"});
        }
    }