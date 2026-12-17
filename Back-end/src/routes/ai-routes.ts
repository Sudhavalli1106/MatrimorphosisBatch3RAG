import express from "express";
import multer from "multer";
import { uploadPDF, askQuestion } from "../controllers/ai-controller";

const router = express.Router();

// const upload = multer({ dest: "uploads/" });
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

router.post("/upload", upload.single("file"), uploadPDF);

router.post("/ask", askQuestion);

export default router;