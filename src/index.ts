import mogoose from "mongoose"
import express from "express"
import { userRoutes } from "./routes/userRoutes";
import { StudentRoutes } from "./routes/studentRoutes";
import { PrismaClient } from "@prisma/client";

let prisma = new PrismaClient()
export default prisma
require("dotenv").config();

const app = express();

app.use(express.json());

app.use("/api/v1", userRoutes);
app.use("/api/v1", StudentRoutes);

const DATABASE_URL = process.env.DATABASE_URL;

try{
    mogoose.connect(`${DATABASE_URL}`)
    console.log("Connected to MongoDB");
}catch(err){
    console.log("Error connecting to MongoDB:", err);
}
app.listen(3000, () => {
    console.log("Server running on port 3000");
});