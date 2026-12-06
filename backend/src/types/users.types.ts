import { StockType, Side } from "../generated/prisma/enums"

export type CreateSplitMergeBody= {
    qty : number
}

export type CreateOrdersBody = { 
    marketId : string,
    qty : number,
    price : number,
    stockType : StockType,
    side : Side
}