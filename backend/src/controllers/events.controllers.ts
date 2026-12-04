import type { Request, Response } from "express";
import { prisma } from "../lib/db";
import { statuscode } from "../utils/statuscode";
import type { Createparams } from "../types/admins.types";

export async function getEvents (req : Request, res: Response)
{
    const eventDetails = await prisma.event.findMany({
        include : {markets : true}}
    );
    if(!eventDetails)
        return res.status(statuscode.not_found).json({message: "Event not found" });
    res.status(statuscode.ok).json({eventDetails});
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
        if(!eventDetails)
            return res.status(statuscode.not_found).json({message: "Event not found" });
        res.status(statuscode.ok).json(eventDetails);
    }

export async function getMarketbyId (
    req : Request<Createparams>,
    res : Response)
    {
        const marketId = req.params.Id;
        const marketDetails = await prisma.market.findUnique(
            {
                where : { id : marketId },
                select : { title: true, status : true, resolution : true}
            }
        )
        if(!marketDetails)
            return res.status(statuscode.not_found).json({message: "Event not found" });
        res.status(statuscode.ok).json(marketDetails);
    }