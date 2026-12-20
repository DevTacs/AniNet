import express from "express";
import cors from "cors";
import { createServer } from "node:http";
import { connectDB } from "./configs/db.config.js";
import cookieParser from "cookie-parser";
import { attachWatchTogetherSocket } from "./realtime/watch-together.socket.js";
const app = express();
app.set("trust proxy", 1);
app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
}));
app.use(express.json());
app.use(cookieParser());
connectDB();
import "./configs/passport.config.js";
import authRoutes from "./routes/auth.route.js";
import animeRoutes from "./routes/anime.route.js";
app.use("/api/auth", authRoutes);
app.use("/api/anime", animeRoutes);
const httpServer = createServer(app);
attachWatchTogetherSocket(httpServer);
const port = process.env.PORT;
httpServer.listen(port);
