import fs from "fs";
import path from "path";
// @ts-ignore
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";

export async function extractTextFromPDF(fileName: string): Promise<string> {
  console.log("filename =" ,fileName)
  const filePath = path.join(process.cwd(), fileName);
  console.log("Reading file:", filePath);

  const data = new Uint8Array(fs.readFileSync(filePath));

  const loadingTask = pdfjsLib.getDocument({ data });
  const pdf = await loadingTask.promise;

  let text = "";

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();

    const strings = content.items.map((item: any) => item.str);

    text += strings.join(" ") + "\n";
  }

  return text;
}
