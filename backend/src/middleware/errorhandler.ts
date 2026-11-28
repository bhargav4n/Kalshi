import { statuscode } from "../utils/statuscode";
import type { Request, Response, NextFunction } from "express";

export function errorhandler (err : any, req : Request, res : Response, next: NextFunction)
{
    if(err.code ==="P2002")
        return res.status(statuscode.conflict).json({message:"Username or email already exists"});

    console.log(err);
    return res.status(statuscode.internal_server_error).json({ message: "Something went wrong, please try after sometime" });
}