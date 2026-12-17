import { Request, Response } from "express";
import { loadPDF, searchDocs } from "../services/rag.service"

export async function uploadPDF(req: Request, res: Response) {
  const filePath = req.file?.path;
  console.log(filePath)

  if (!filePath) {
    return res.status(400).send("No file uploaded");
  }

  await loadPDF(filePath);

  res.send("PDF processed successfully");
}

export async function askQuestion(req: Request, res: Response) {
  const { question } = req.body;

  const result = await searchDocs(question);

  res.json(result);
}