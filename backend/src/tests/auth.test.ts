import { describe, it, expect, beforeEach, afterAll } from "bun:test";
import { app } from "../app";
import { prisma } from "../lib/db";
import request from "supertest";
import { statuscode } from "../utils/statuscode";

const makeuser = () => (
{
    username: "User1234",
    email : `b${Math.random()}${Date.now()}@gmail.com`,
    password : "User1234567"
})

beforeEach(async ()=>{
    await prisma.user.deleteMany();
})

afterAll(async ()=>{
    await prisma.$disconnect();
})

const user = makeuser();

it("Invalid route", async()=>{
    const res = await request(app).post("/api/auth/hello").send(user);
    expect(res.status).toBe(statuscode.not_found);
})

describe("signup", ()=> {
    it("Invalid schema", async()=>{
        const res = await request(app).post("/api/auth/signup").send({...user, email:"bhargav"});
        expect(res.status).toBe(statuscode.bad_request);
    })
    it("Create new user", async()=> {
        const res = await request(app).post("/api/auth/signup").send(user);
        expect(res.status).toBe(statuscode.created);
    })
    it("Check if the username already exists", async()=> {
        await request(app).post("/api/auth/signup").send(user);
        const res = await request(app).post("/api/auth/signup").send(user);
        expect(res.status).toBe(statuscode.conflict);
    })
})

describe("signin", ()=>{
    it("Invalid schema", async()=>{
        const res = await request(app).post("/api/auth/signin").send({...user, email:"bhargav"});
        expect(res.status).toBe(statuscode.bad_request);
    })
    it("Invalid password", async()=>{
        await request(app).post("/api/auth/signup").send(user);
        const res = await request(app).post("/api/auth/signin").send({...user, password : "1232323234"});
        expect(res.status).toBe(statuscode.unauth);
    })
})

describe("addbalance", ()=>{
    it("Authorized endpoint", async()=>{
        const res = await request(app).post("/api/auth/addbalance").send({balance: 200});
        expect(res.status).toBe(statuscode.unauth);
    })
    it("Invalid schema", async()=>{
        const agent = request.agent(app);
        await agent.post("/api/auth/signup").send(user);
        await agent.post("/api/auth/signin").send(user); 
        const res = await agent.post("/api/auth/logout").send({});
        expect(res.status).toBe(statuscode.ok);
    })
})

describe("logout", ()=>{
    it("Log out", async()=>{
        const agent = request.agent(app);
        await agent.post("/api/auth/signup").send(user);
        await agent.post("/api/auth/signin").send(user);
        const res = await agent.post("/api/auth/logout").send({});
        expect(res.status).toBe(statuscode.ok);
    })
})