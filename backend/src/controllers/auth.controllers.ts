import type { Request, Response } from "express";
import env from "../lib/env";
import { statuscode } from "../utils/statuscode";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/db";


export async function signup(req : Request, res : Response)
{ 
    const { username, password, email } = req.body;

    // hash the password
    const hashed = await Bun.password.hash(password);

    // add the user to the db - if the user exists : it is handled by the errorhandler
    const addeduser = await prisma.user.create({data:{username, password: hashed, email}});

    return res.status(statuscode.created).json({
    message : "Sign-up completed",
    id : addeduser.id})

    //error Handler - race condition and if the user or email is present is handled by 
}

export async function signin ( req : Request, res : Response)
{
    const { username, password, email } = req.body;
    // Check if the user's email is present in the db
    const user = await prisma.user.findFirst({where:{username}});

    if(!user)
        return res.status(statuscode.not_found).json({message:"Signup first"});

    // Compare the password
    const verifyhash = await Bun.password.verify(password, user.password);
    if(!verifyhash)
        return res.status(statuscode.unauth).json({ message: "Wrong password" });

    // Generate a JWT token 
    const token = jwt.sign({id:user.id}, env.JWT_SECRET, {expiresIn: "1h"});

    res.cookie("auth-token", token, 
    {
        httpOnly : true,
        secure : false,
        sameSite : "lax",
        maxAge : 60*60*1000
    })

    res.status(statuscode.created).json({ message: "Signed-in" })
}

export async function addbalance (req: Request, res: Response) 
{
    const user = await prisma.user.update(
        {
            where: { id : req.userId },
            data : { balance : {increment: req.body.balance} }
        }
    )
    res.status(statuscode.ok).json({ balance: user.balance });
}

export async function logout (req: Request, res: Response)
{
    res.clearCookie("auth-token");
    res.status(statuscode.ok).json({ message: "Logged out" });
}