import { Resolution } from "../generated/prisma/enums";

export type CreateEventBody = {
  title: string;
  category: string;
  endTime: string;
  markets: {
    title: string;
  }[];
};

export type CreateMarketBody = { title : string }

export type ResolveMarket = { resolution : Resolution }

export type Createparams = { Id : string }