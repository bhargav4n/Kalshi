import type { Request, Response } from "express";
import type { CreateOrdersBody } from "../types/users.types";
import { placeOrder } from "../services/orders.services";
import { statuscode } from "../utils/statuscode";
import { AppError } from "../utils/appError";

export async function orders( 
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