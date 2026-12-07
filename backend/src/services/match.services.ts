import type { Prisma, Order } from "../generated/prisma/client";
import type { Orderstatus } from "../generated/prisma/client";

export async function matchOrder( tx : Prisma.TransactionClient, orderDetals : Order)
{
    let fillsList =[];
    let remainingQty = orderDetals.qty - orderDetals.filledQty;
    const makerSide = orderDetals.side==="BUY" ? "SELL" : "BUY";
    const priceFilter = orderDetals.side==="BUY" ? { lte : orderDetals.stockPrice } : { gte : orderDetals.stockPrice }
    const priceOrder = orderDetals.side==="BUY" ? "asc" : "desc"
    // Repeat the loop untill the taker is filled
    while(remainingQty > 0)
    {
        // Find the First best order for the taker
        const matchingOrder = await tx.order.findFirst({ 
            where : { 
                marketId : orderDetals.marketId, 
                side : makerSide,
                stockType : orderDetals.stockType,
                status : { in : ["OPEN", "PARTIAL"]},
                stockPrice : priceFilter,
                userId : { not : orderDetals.userId },
            },
            orderBy : [{stockPrice : priceOrder}, {createdAt : "asc" }]
        });


        // If none exists : break from the loop 
        if(!matchingOrder) break; 
        const tradeQty = Math.min(remainingQty, matchingOrder.qty - matchingOrder.filledQty);


        // Create a Fills row : find who is Buyer and Seller 
        const tradePrice = matchingOrder.stockPrice;
        const buyerId = orderDetals.side==="BUY" ? orderDetals.userId : matchingOrder.userId;
        const sellerId = orderDetals.side==="SELL" ? orderDetals.userId : matchingOrder.userId
        const newFills = await tx.fills.create(
            {
                data : {
                    marketId : orderDetals.marketId,
                    qty : tradeQty,
                    stockPrice : tradePrice,
                    makerOrderId : matchingOrder.id,
                    takerOrderId : orderDetals.id,
                    buyerId : buyerId,
                    sellerId : sellerId,
                    stockType : orderDetals.stockType
                }
            }
        )


        // Update both orders: add the trade qty to filledQty, then set status to FILLED or PARTIAL
        // Update the Makers order : 
        const makerFilled = matchingOrder.filledQty + tradeQty;
        const makerStatus = matchingOrder.qty === makerFilled ? "FILLED" : "PARTIAL";
        await tx.order.update(
            {
                where : { id : matchingOrder.id },
                data : { filledQty : { increment : tradeQty }, status : makerStatus }
            }
        )
        // Update the Takers order : 
        const takerFilled = orderDetals.filledQty + tradeQty;
        const takerStatus = orderDetals.qty === takerFilled ? "FILLED" : "PARTIAL";
        orderDetals = await tx.order.update (
            {
                where : { id : orderDetals.id },
                data : { status : takerStatus, filledQty : { increment : tradeQty }}
            }
        )


        // Moving of Assets
        // Move money from the buyer's locked balance to sellers balance
        await tx.user.update(
            {
                where : { id : buyerId },
                data : { lockedBalance : { decrement : tradePrice * tradeQty }}
            }
        )
        await tx.user.update(
            {
                where : { id : sellerId },
                data : { balance : { increment : tradePrice * tradeQty }}
            }
        )


        // Move tokens from sellers locked stockbalance to buyer qty stockbalance
        // Buyer : 
        await tx.stockBalance.upsert(
            {
                where : { userId_marketId_type : { userId : buyerId, marketId : orderDetals.marketId, type : orderDetals.stockType}},
                update : { qty : { increment : tradeQty}},
                create : { userId : buyerId, marketId : orderDetals.marketId, type : orderDetals.stockType, qty : tradeQty}
            }
        )
        // seller : will already have an stockBalance : so use update
        await tx.stockBalance.update(
            {
                where : { userId_marketId_type : { userId : sellerId, marketId : matchingOrder.marketId, type : matchingOrder.stockType}},
                data : { locked : { decrement : tradeQty}}
            }
        )


        // Refund the buyer's price difference : 
        if(tradePrice !== orderDetals.stockPrice && orderDetals.side === "BUY")
        {
            const buyersPart = tradeQty * orderDetals.stockPrice;
            const sellerPrice = tradeQty * matchingOrder.stockPrice;
            const Refund = buyersPart - sellerPrice;
            await tx.user.update(
                {
                    where : { id : buyerId },
                    data : { balance : { increment : Refund}, lockedBalance: { decrement: Refund }}
                }
            )
        }


        // Write TxLog entries (TRADE) for both users
        // Buyer : 
        await tx.txLog.create({data : { userId : buyerId, amount : tradePrice*tradeQty, type : "TRADE" }});
        // Seller : 
        await tx.txLog.create({data : { userId : sellerId, amount : tradePrice*tradeQty, type : "TRADE" }});


        // Push the fills into the FillList and decrease the remianingQty
        fillsList.push(newFills);
        remainingQty = remainingQty - tradeQty;
    }
    // If the taker still has remaining qty, leave it as OPEN (or PARTIAL) in the book
    // OPEN : fillQty = 0
    // FILLED : fillQty == qty
    // PARTIAL : else
    let OrderStatus : Orderstatus;
    if( orderDetals.filledQty === 0)
        OrderStatus = "OPEN";
    else if(orderDetals.filledQty === orderDetals.qty)
        OrderStatus = "FILLED";
    else
        OrderStatus = "PARTIAL";
    orderDetals = await tx.order.update(
        {
            where : { id : orderDetals.id },
            data : { status : OrderStatus }
        }
    )

    // Return the order details : 
    return {
        orderId : orderDetals.id,
        status : orderDetals.status,
        filledQty : orderDetals.filledQty,
        fills : fillsList
    }
}