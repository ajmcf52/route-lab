import express from "express";
import mapsRouter from "./routes/maps.js";

const app = express();

app.use(express.json());
app.use("/api/maps", mapsRouter);

export default app;
