import { statuscode } from "../utils/statuscode";
import type { Request, Response, NextFunction } from "express";

export function errorhandler (err : any, req : Request, res : Response, next: NextFunction)
{
    if(err.code ==="P2002")
        return res.status(statuscode.conflict).json({message:"Username or email already exists"});

    if(err.message ==="invalid token")
        return res.status(statuscode.unauth).json({ message:"Invalid token"});
    
    if (err.code === "P2025")
        return res.status(statuscode.not_found).json({ message: "Record not found" });

    if (err.type === "entity.parse.failed")
        return res.status(statuscode.bad_request).json({ message: "Invalid JSON body" });

    console.log(err);
    return res.status(statuscode.internal_server_error).json({ message: "Something went wrong, please try after sometime" });
}