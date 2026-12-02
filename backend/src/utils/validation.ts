// Setup the schema for Sign-up and Sign-in 
import z from "zod";

export const signinSchema = z.object(
    {
        email : z.email().toLowerCase(),
        password : z.string().min(8).max(15)
    }
)

export const signupSchema = signinSchema.extend(
    {
        username : z.string().trim().min(2).max(20)
    }
)

export const onrampSchema = z.object(
    {
        balance : z.number().int().positive().max(1_000_000)
    }
)