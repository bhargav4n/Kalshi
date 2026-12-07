import { prisma } from "../lib/db";
import type { Request, Response } from "express"
import type { Createparams } from "../types/admins.types";
import { statuscode } from "../utils/statuscode";

export async function getOrderbook(
    req : Request<Createparams>,
    res : Response)
    {
        const marketId = req.params.Id;
        const marketDetails = await prisma.market.findUnique({where: { id : marketId}});
        if(!marketDetails)
            return res.status(statuscode.not_found).json({message : "Market not found"});
        const bidsYES = await prisma.order.findMany({
            where : 
            { 
                marketId : marketId, 
                side : "BUY", 
                stockType : "YES", 
                status : { in : ["OPEN","PARTIAL"]}
            },
            orderBy : [{stockPrice : "desc"}, {createdAt : "asc"}]
        });
        const asksYES = await prisma.order.findMany({
            where : 
            { 
                marketId : marketId, 
                side : "SELL", 
                stockType : "YES", 
                status : { in : ["OPEN","PARTIAL"]}
            },
            orderBy : [{stockPrice : "asc"}, {createdAt : "asc"}]
        });
        const bidsNo = await prisma.order.findMany({
            where : 
            { 
                marketId : marketId, 
                side : "BUY", 
                stockType : "NO", 
                status : { in : ["OPEN","PARTIAL"]}
            },
            orderBy : [{stockPrice : "desc"}, {createdAt : "asc"}]
        });
        const asksNo = await prisma.order.findMany({
            where : 
            { 
                marketId : marketId, 
                side : "SELL", 
                stockType : "NO", 
                status : { in : ["OPEN","PARTIAL"]}
            },
            orderBy : [{stockPrice : "asc"}, {createdAt : "asc"}]
        })
        const final = {
            "YES" : {
                "bids" : bidsYES,
                "asks" : asksYES
            },
            "NO" : {
                "bids" : bidsNo,
                "asks" : asksNo
            }
        }
        res.status(statuscode.ok).json(final);
    }