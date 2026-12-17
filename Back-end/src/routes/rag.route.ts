import { Router } from "express";
import { searchDocs } from "../services/rag.service"

const router = Router();

router.post("/ask", async (req, res) => {
  try {
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({ error: "Question is required" });
    }

    const docs = await searchDocs(question);

    res.json({
      answer: docs,
    });
  } catch (error) {
    console.error("RAG Error:", error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

export default router;
