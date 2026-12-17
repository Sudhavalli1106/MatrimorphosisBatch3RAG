
import express from "express";
import cors from "cors";
import ragrouter from "./routes/rag.route";
import airouter from "./routes/ai-routes";
import { loadPDF } from "./services/rag.service";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/rag", ragrouter);
app.use("/ai", airouter);

async function startServer() {
  // Listen first so the browser gets a clean response (searchDocs returns
  // "No documents loaded yet" until embedding finishes) instead of a reset.
  app.listen(3000, () => {
    console.log("Server running on port 3000");
  });

  console.log("Loading food knowledge base...");
  try {
    await loadPDF("uploads/food_rag_training_document.pdf");
    console.log("Food PDF loaded successfully");
  } catch (err) {
    console.error("Failed to load food PDF:", err);
  }
}

process.on("unhandledRejection", (err) => console.error("Unhandled rejection:", err));

startServer();