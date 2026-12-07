import { prisma } from "../lib/db";
import { AppError } from "../utils/appError";
import { statuscode } from "../utils/statuscode";
import { matchOrder } from "./match.services";
import type { CreateOrdersBody } from "../types/users.types";

export async function placeOrder (userId : string, data : CreateOrdersBody )
{
    let fills ;
    const qty = data.qty;
    const price = data.price;
    const cost = qty * price;
    const marketDetails = await prisma.market.findFirst({ where : { id : data.marketId, status : "OPEN" }})
    // Marker not found
    if(!marketDetails)
        throw new AppError("Market not Found", statuscode.not_found)
    // Market is closed or resolved
    if(marketDetails.status==="RESOLVED" || marketDetails.status==="CLOSED")
        throw new AppError("Market either Closed or Resolved", statuscode.bad_request)
    // Check balance 
    const TransactionLogic = await prisma.$transaction(async (tx) => {
        const userDetails = await tx.user.findFirst({ where : { id : userId }})
        if(!userDetails)
            throw new AppError ("User not found", statuscode.not_found);
        if(data.side === "BUY")
        {
            if(userDetails.balance<cost)
                throw new AppError("Insufficent balance", statuscode.bad_request);
            // update the locked balance
            await tx.user.update(
            {
                where : { id : userId },
                data : { lockedBalance : { increment : cost }, balance : { decrement : cost} }
            })
        }
        else
        {
            const stockBalanceResult = await tx.stockBalance.updateMany(
                {
                    where : { userId : userId, marketId : marketDetails.id, type : data.stockType, qty : { gte : data.qty}},
                    data : { locked : { increment : data.qty }, qty : { decrement : data.qty }}
                }
            )
            if(stockBalanceResult.count === 0)
                throw new AppError ("Not enough shares", statuscode.bad_request);
        }
        // Create an order 
        let orderDetals = await tx.order.create(
            {
                data : { 
                    userId : userId,
                    marketId : data.marketId,
                    side : data.side,
                    stockPrice : data.price,
                    stockType : data.stockType,
                    qty : qty,
                    status : "OPEN"
                }
            }
        )
        fills = await matchOrder(tx, orderDetals);
    })
    return fills;
}