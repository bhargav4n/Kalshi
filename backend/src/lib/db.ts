import { Pool } from "pg";
import env from "./env";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

// Connection for raw SQL
export const pool = new Pool({connectionString : env.DATABASE_URL});

// Connection for prisma
const adapter = new PrismaPg({connectionString: env.DATABASE_URL});
export const prisma = new PrismaClient({ adapter });

// Connection message
export async function connectDB ()
{
    pool.query(`SELECT 1`);
    console.log("Database connected");
}
