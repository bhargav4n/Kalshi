import type { Request, Response } from "express";
import type { CreateEventBody,  Createparams, CreateMarketBody, ResolveMarket} from "../types/admins.types";
import { prisma } from "../lib/db";
import { statuscode } from "../utils/statuscode";
import { Marketstatus } from "../generated/prisma/enums";
import { unlockFn } from "../services/resolve.service";

export async function createEvent(req: Request, res: Response)
{
    const event = req.body as CreateEventBody;
    const creatorId = req.userId;
    const addmarket = await prisma.event.create(
        {
            data : 
            {
                title : event.title,
                category : event.category,
                endTime : event.endTime,
                creatorId : creatorId,
                markets: {
                    create: event.markets.map((market) => ({
                        title: market.title
                    }))
                }
            }
        }
    )
    res.status(statuscode.created).json({EventId : addmarket.id});
}

export async function createMarket (
        req : Request<Createparams, {}, CreateMarketBody>,
        res : Response) 
{
    const eventId = req.params.Id;
    const marketTitle = req.body.title;
    const addevent = await prisma.market.create(
        {
            data : { 
                title : marketTitle,
                event : { connect : {id : eventId}}
            },
        });
        res.status(statuscode.created).json({eventId : addevent.id});
}

export async function resolveMarket (
    req : Request<Createparams, {}, ResolveMarket>,
    res: Response){
        const marketId = req.params.Id;
        const resolution = req.body.resolution;
        const marketDetails = await prisma.market.findFirst({where : { id : marketId }});
        if(!marketDetails)
            return res.status(statuscode.not_found).json({message :"Market not found"});
        if(marketDetails.status === "RESOLVED")
            return res.status(statuscode.bad_request).json({message :"Market already RESOLVED"});
        await prisma.$transaction(async(tx)=>{
            // change the resolution and status
            await tx.market.update(
                {
                    where : { id : marketId },
                    data : { resolution : resolution, status : "RESOLVED"}
                }
            )
            // Unlock and cancel the orders related to the market
            const orderDetails = await tx.order.findMany({
                where : { 
                    marketId : marketId,
                    status : { in : ["OPEN", "PARTIAL"]}
                 },
            })
            if(orderDetails.length===0)
                return res.status(statuscode.not_found).json({message : "Makret resolved but no orders founds"});
            for (const order of orderDetails)
                await unlockFn(tx, order);
            return res.status(statuscode.ok).json({message :"Market resolved"});
        })
}