import { ZodType } from "zod";
import type { Request, Response, NextFunction } from "express";
import { statuscode } from "../utils/statuscode";

// export the validate function, to validate the req from signup and signin
export const validate = (schema : ZodType) => (req : Request, res : Response, next : NextFunction)=>
{
    // Check if the req has the correct schema 
    const response = schema.safeParse(req.body);
    if(!response.success)
        return res.status(statuscode.bad_request).json({message:"Invalid Schema"})
    next();
}
