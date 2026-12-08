import type { Prisma } from "../generated/prisma/client";
import type { Order } from "../generated/prisma/client";

export async function unlockFn (tx : Prisma.TransactionClient, order : Order )
{
    if(order.side === "BUY")
    {
        const remainingBal = (order.qty - order.filledQty) * order.stockPrice;
        await tx.user.update (
            {
                where : { id : order.userId },
                data : { balance : { increment : remainingBal}, lockedBalance : { decrement : remainingBal }}
            }
        )
    }
    else
    {
        const remainingStock = order.qty - order.filledQty;
        await tx.stockBalance.update(
            {
                where : { userId_marketId_type : { userId : order.userId, marketId : order.marketId, type : order.stockType }},
                data : { qty : { increment : remainingStock}, locked : { decrement : remainingStock}}
            }
        )
    }
    // cancel the order
    await tx.order.update({
        where : { id : order.id },
        data : { status : "CANCELLED"}
    })
}