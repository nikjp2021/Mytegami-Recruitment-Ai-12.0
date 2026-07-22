import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";

export async function parseFile(
  buffer: Buffer,
  filename: string,
  mimeType: string
): Promise<string> {
  const ext = filename.toLowerCase().split(".").pop() || "";

  // PDF
  if (mimeType === "application/pdf" || ext === "pdf") {
    const parser = new PDFParse({ data: new Uint8Array(buffer) });
    const result = await parser.getText();
    await parser.destroy();
    return result.text;
  }

  // DOCX
  if (
    mimeType ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    ext === "docx"
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  // Plain text / Markdown
  if (
    mimeType.startsWith("text/") ||
    ext === "txt" ||
    ext === "md" ||
    ext === "markdown"
  ) {
    return buffer.toString("utf-8");
  }

  // Try as text fallback
  return buffer.toString("utf-8");
}

export function isResumeOrCoverLetter(
  filename: string,
  subject: string
): "resume" | "cover_letter" | "unknown" {
  const lower = filename.toLowerCase();
  const lowerSubject = subject.toLowerCase();

  if (
    lower.includes("resume") ||
    lower.includes("cv") ||
    lowerSubject.includes("resume") ||
    lowerSubject.includes("cv")
  ) {
    return "resume";
  }

  if (
    lower.includes("cover") ||
    lower.includes("letter") ||
    lowerSubject.includes("cover")
  ) {
    return "cover_letter";
  }

  return "unknown";
}
