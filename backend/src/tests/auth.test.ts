import { describe, it, expect, beforeEach, afterAll } from "bun:test";
import { app } from "../app";
import { prisma } from "../lib/db";
import request from "supertest";

const makeuser = () => (
{
    username: "bhargav1234",
    email : `b${Math.random()}${Date.now()}@gmail.com`,
    password : "bhargav1234567"
})

beforeEach(async ()=>{
    await prisma.user.deleteMany();
})

afterAll(async ()=>{
    await prisma.$disconnect();
})

describe("POST /api/auth/signup", ()=> {
    const user = makeuser();
    it("create a new user", async ()=> {
        const res = await request(app).post("/api/auth/signup").send(user);
        expect(res.status).toBe(201);
    })
    it("checks if the username already exists", async ()=> {
        await request(app).post("/api/auth/signup").send(user);
        const res = await request(app).post("/api/auth/signup").send(user);
        expect(res.status).toBe(409);
    })
})
