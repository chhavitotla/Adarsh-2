import express from "express";
import cors from "cors";
import "dotenv/config";

import connectDB from "../lib/db.js";
import projectRoutes from '../routes/projectRoutes.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cors());

app.use("/api/projects", projectRoutes)

app.listen(PORT, () => {
    console.log(`Here running at ${PORT}` );
    connectDB();
})