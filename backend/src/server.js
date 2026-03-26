import express from "express";
import notesRoutes from "./routes/notesRoutes.js";
import { connectDB } from "./config/db.js";
import dotenv from "dotenv";
import cors from "cors";
dotenv.config();
const app = express();

//middleware
app.use(express.json());
app.use(cors(
  {origin: "http://localhost:5173"}
));

// routes and controller links
app.use("/api/notes", notesRoutes);

connectDB().then(() => {
  app.listen(process.env.PORT, () => {
    console.log("hello world");
  });
});
