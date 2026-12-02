import type { Request, Response } from "express";
import { prisma } from "../lib/db";
import { statuscode } from "../utils/statuscode";
import { Marketstatus, Resolution } from "../generated/prisma/enums";

type CreateEventBody = {
  title: string;
  category: string;
  endTime: string;
  markets: {
    title: string;
  }[];
};

type CreateMarketBody = {
    title : string
}

type ResolveMarket = {
    resolution : Resolution
}

type Createparams = {
    Id : string
}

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
        const resolvedmarket = await prisma.market.update({
            where : {id : marketId},
            data : {status : Marketstatus.CLOSED, resolution : resolution}
        })
        res.status(statuscode.ok).json({resolution});
}