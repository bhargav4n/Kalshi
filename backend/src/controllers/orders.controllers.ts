import type { Request, Response } from "express";
import type { CreateOrdersBody } from "../types/users.types";
import type { Createparams } from "../types/admins.types";
import { placeOrder } from "../services/orders.services";
import { statuscode } from "../utils/statuscode";
import { AppError } from "../utils/appError";
import { prisma } from "../lib/db";

export async function createOrder( 
    req : Request<{},{}, CreateOrdersBody>, 
    res : Response)
    {
        try 
        {
            const userId = req.userId;
            const data = req.body;
            const result =  await placeOrder(userId, data);
            return res.status(statuscode.created).json(result);
        }
        catch(err : any)
        {
            if(err instanceof AppError)
                return res.status(err.statusCode).json({message:err.message})
            console.log("New Error",err);
            return res.status(500).json({ message: "Something went wrong" }); 
        }
    }

export async function deleteOrder (
    req : Request<Createparams>,
    res : Response)
    {
        const orderId = req.params.Id
        const userId  = req.userId;
        const orderDetails = await prisma.order.findUnique({where : { id : orderId, userId : userId }})
        if(!orderDetails)
            return res.status(statuscode.not_found).json({message : "Order not Found"});
        if(orderDetails.status === "CANCELLED" || orderDetails.status === "FILLED")
            return res.status(statuscode.bad_request).json({message : "Order is either CLOSED or CANCELLED"});
        if(orderDetails.side === "SELL")
        {
            await prisma.$transaction(async(tx)=>{
                await tx.order.update({
                    where : { id : orderId, userId : userId },
                    data : { status : "CANCELLED" }
                })
                // update stockBalace : 
                const remainingQty = orderDetails.qty - orderDetails.filledQty;
                await tx.stockBalance.update({
                    where : { userId_marketId_type : { userId : userId, marketId : orderDetails.marketId, type : orderDetails.stockType}},
                    data : 
                    { 
                        qty : { increment : remainingQty  },
                        locked : { decrement : remainingQty }
                    }
                })
            })
        }
        else 
        {
            await prisma.$transaction(async(tx)=>{
                await tx.order.update({
                    where : { id : orderId, userId : userId },
                    data : { status : "CANCELLED" }
                })
                const remainingPrice = (orderDetails.qty - orderDetails.filledQty) * orderDetails.stockPrice;
                await tx.user.update({
                    where : { id : userId },
                    data : { balance : { increment : remainingPrice}, lockedBalance : { decrement : remainingPrice}}
                })
            })
        }
        res.status(statuscode.ok).json({ "message": "Order cancelled" })
    }

export async function getOrders(
    req : Request,
    res : Response)
    {
        const userId = req.userId;
        const orderDetails = await prisma.order.findMany({
            where : { userId : userId}
        })
        if(orderDetails.length === 0)
            return res.status(statuscode.not_found).json({message : "No Orders found"});
        return res.status(statuscode.ok).json(orderDetails);
    }