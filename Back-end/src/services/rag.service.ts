import { MemoryVectorStore } from "langchain/vectorstores/memory";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import { HuggingFaceTransformersEmbeddings } from "@langchain/community/embeddings/hf_transformers";
import { extractTextFromPDF } from "../utils/pdfLoader";

const embeddings = new HuggingFaceTransformersEmbeddings({
  model: "Xenova/all-MiniLM-L6-v2",
});

let vectorStore: MemoryVectorStore | null = null;

export async function loadPDF(filePath: string) {
  const text = await extractTextFromPDF(filePath);
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 200,
    chunkOverlap: 30,
  });

  const docs = await splitter.createDocuments([text]);
  docs.forEach((doc, i) => {
    console.log(`Chunk ${i + 1}:`, doc.pageContent);
  });
  console.log("Total chunks created:", docs.length);

  vectorStore = await MemoryVectorStore.fromDocuments(docs, embeddings);

  console.log("PDF embedded successfully");
}


export async function searchDocs(question: string) {
  if (!vectorStore) {
    return {
      answer: "No documents loaded yet. Please upload a PDF first.",
    };
  }

  console.log("Question:", question);

  const results = await vectorStore.similaritySearchWithScore(question, 5);

  if (!results || results.length === 0) {
    return {
      answer: "No relevant information found in the documents.",
    };
  }

  const stopWords = [
    "do",
    "does",
    "did",
    "is",
    "are",
    "was",
    "were",
    "am",
    "the",
    "a",
    "an",
    "on",
    "in",
    "at",
    "to",
    "for",
    "of",
    "you",
    "your",
    "about",
    "have",
    "has",
    "had",
    "can",
    "could",
    "should",
    "would",
    "may",
    "might",
    "will",
    "shall",
    "tell",
    "share",
    "details",
    "info",
    "information",
  ];

  const cleanQuestion = question.toLowerCase().replace(/[^\w\s]/g, "");

  const questionWords = cleanQuestion
    .split(/\s+/)
    .filter((word) => !stopWords.includes(word));

  let collectedChunks: string[] = [];
  let bestScore = 0;

  for (const [doc, score] of results) {
    const text = doc.pageContent.toLowerCase();

    const keywordMatches = questionWords.filter((word) => text.includes(word));

    console.log("Chunk score:", score, "Keyword matches:", keywordMatches);

    if (keywordMatches.length > 0 || score > 0.4) {
      collectedChunks.push(doc.pageContent);

      if (score > bestScore) {
        bestScore = score;
      }

      // collect max 2 chunks for better context
      if (collectedChunks.length === 2) break;
    }
  }

  if (collectedChunks.length === 0) {
    return {
      answer: "No relevant information found in the documents.",
    };
  }

  // Merge chunks
  let answerText = collectedChunks.join(" ");

  // remove section titles
  answerText = answerText.replace(/Section:\s*[A-Za-z\s]+/g, "");

  // split into sentences
  let sentences = answerText.split(".");
  // keep sentences that contain question keywords
  sentences = sentences.filter((sentence) => {
    const lower = sentence.toLowerCase();
    return questionWords.some((word) => lower.includes(word));
  });

  // rebuild clean answer
  answerText = sentences.join(". ").trim();

  // ensure proper ending
  if (!answerText.endsWith(".")) {
    answerText += ".";
  }
  return {
    answer: answerText,
    similarityScore: bestScore,
  };
}