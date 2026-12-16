// Setup the schema for Sign-up and Sign-in 
import z from "zod";

export const signinSchema = z.object(
    {
        username : z.string().trim().min(2).max(20),
        password : z.string().min(8).max(15)
    }
);

export const signupSchema = z.object(
    {
        username : z.string().trim().min(2).max(20),
        email : z.email().toLowerCase(),
        password : z.string().min(8).max(15)
    }
);

export const onrampSchema = z.object(
    {
        balance : z.number().int().positive().max(1_000_000)
    }
);

export const marketSchema = z.object({title : z.string().min(3)});

export const eventSchema = marketSchema.extend(
    {
        category : z.string().min(2),
        endTime : z.coerce.date().refine((d)=>d > new Date(), {message : "endTime must be in the future"}),
        markets : z.array(
            z.object({title : z.string().min(2)})
        ).min(1)
    }
);

export const resolveSchema = z.object({resolution : z.enum(["YES","NO"])});

export const split_merge_Schema = z.object({qty : z.number().int().positive()});


export const orderSchema = z.object(
    {
        marketId : z.string().min(5),
        qty : z.number().int().positive(),
        stockType : z.enum(["YES","NO"]),
        side : z.enum(["BUY","SELL"]),
        price : z.number().int().min(1).max(99)
    }
)