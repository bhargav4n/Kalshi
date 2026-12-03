import type { Request, Response } from "express";
import { prisma } from "../lib/db";
import { statuscode } from "../utils/statuscode";

type Createparams = {
    Id : string
}

export async function getEvents (req : Request, res: Response)
{
    const eventdetails = await prisma.event.findMany({
        include : {markets : true}}
    );
    res.status(statuscode.ok).json({eventdetails});
}

export async function getEventsbyId (
    req: Request<Createparams>, 
    res: Response)
    {
        const eventId = req.params.Id;
        const eventDetails = await prisma.event.findUnique(
            {
                where : {id: eventId},
                include : {markets : true}
            }
        )
        res.status(statuscode.ok).json(eventDetails);
    }

export async function getMarketbyId (
    req : Request<Createparams>,
    res : Response)
    {
        const marketId = req.params.Id;
        const marketdetails = await prisma.market.findUnique(
            {
                where : { id : marketId },
                select : { title: true, status : true, resolution : true}
            }
        )
        res.status(statuscode.ok).json(marketdetails);
    }