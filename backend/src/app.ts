import express from "express";
import authRoutes from "./routes/auth.routes"
import { errorhandler } from "./middleware/errorhandler";

// connect to the DB and initialise the tables
export const app = express();
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use(errorhandler)