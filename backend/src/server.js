import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";

import notesRoutes from "./routes/notesRoutes.js";
import { connectDB } from "./config/db.js";
import rateLimiter from "./middleware/rateLimiter.js";

dotenv.config();

// console.log(process.env.MONGO_URI);

const app = express();
const PORT = process.env.PORT || 5001;
const __dirname = path.resolve();

if (process.env.NODE_ENV !== "production") {
  // app.use(cors()); // allow requests from all the origins
  app.use(
    cors({
      origin: "http://localhost:5173",
    }),
  );
}

// middleware - a function that runs between request and response
// (usecases - authentication check(401, 403), rate limiting(status code - 429) etc.)
// this middleware will parse the json bodies: provide access to req.body
app.use(express.json());

// a simple custom middleware
// app.use((req, res, next) => {
//   console.log(`Req method is ${req.method} & req url is ${req.url}`);
//   next();
// })

// rate limiting middleware
app.use(rateLimiter);

// Endpoints
// An endpoint is combination of URL + HTTP method that lets the client
// interact with a specific resource.
app.use("/api/notes/", notesRoutes);

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/dist")));

  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend", "dist", "index.html"));
  });
}

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log("server started on PORT:", PORT);
  });
});
