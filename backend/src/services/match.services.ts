import type { Prisma, Order } from "../generated/prisma/client";

export async function matchOrder( tx : Prisma.TransactionClient, orderDetals : Order)
{
    console.log(orderDetals);
}