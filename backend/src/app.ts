import express from "express";
import cors from "cors"
import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/user.routes";
import adminRoutes from "./routes/admin.routes"
import { errorhandler } from "./middleware/errorhandler";
import cookieParser from "cookie-parser";
import { statuscode } from "./utils/statuscode";

// Catches the BigInt values when stringify is in action and converts to .toString() and sends
(BigInt.prototype as any).toJSON = function () {return this.toString();};

// connect to the DB and initialise the tables
export const app = express();
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);

app.use("/api/admin", adminRoutes);

app.use((req, res) => {res.status(statuscode.not_found).json({ message: "Route not found" });});

app.use(errorhandler)