import type { AnalysisReport } from "@/types";
import { DISCLAIMER_TEXT } from "@/lib/constants";

/**
 * jsPDF's base Helvetica font mis-renders Unicode punctuation it has no glyph
 * width for (curly quotes, non-breaking/en/em dashes, ellipsis, bullets, etc.)
 * — causing garbled letter-spacing and text cutoff. AI-generated text varies
 * every run and can include any of these, so normalize the common ones first,
 * then strip anything else outside the safe ASCII range as a catch-all rather
 * than trying to enumerate every possible character.
 */
const pdfSafe = (text: string): string =>
  text
    .replace(/[‘’]/g, "'") // curly single quotes
    .replace(/[“”]/g, '"') // curly double quotes
    .replace(/[‐-―]/g, "-") // hyphen, non-breaking hyphen, figure/en/em dash, horizontal bar
    .replace(/…/g, "...") // ellipsis
    .replace(/•/g, "-") // bullet
    .replace(/[  - ]/g, " ") // non-breaking / typographic spaces
    .replace(/[^\x00-\x7E]/g, ""); // final catch-all: strip anything else non-ASCII

/** Generate and download a PDF emotional report */
export const generatePDF = async (report: AnalysisReport): Promise<void> => {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF();
  const { analysis } = report;
  let y = 20;

  const addLine = (text: string, fontSize = 10, isBold = false) => {
    doc.setFontSize(fontSize);
    doc.setFont("helvetica", isBold ? "bold" : "normal");
    const lines = doc.splitTextToSize(pdfSafe(text), 170);
    if (y + lines.length * 6 > 280) {
      doc.addPage();
      y = 20;
    }
    doc.text(lines, 20, y);
    y += lines.length * 6 + 4;
  };

  // Header
  doc.setFillColor(139, 92, 246);
  doc.rect(0, 0, 210, 30, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("EduSense AI - Emotional Learning Report", 20, 20);

  doc.setTextColor(0, 0, 0);
  y = 40;

  addLine(`Child: ${report.childName}`, 14, true);
  addLine(`Date: ${new Date(report.createdAt).toLocaleDateString()}`, 10);
  addLine(`Video: ${report.videoFileName}`, 10);
  y += 4;

  addLine("Dominant Emotion", 12, true);
  addLine(`${analysis.dominant_emotion} (${Math.round(analysis.confidence * 100)}% confidence)`, 11);
  addLine(`Risk Level: ${analysis.risk_level}`, 10);
  addLine(`Communication Style: ${analysis.communication_style}`, 10);
  y += 4;

  if (analysis.scene_summary) {
    addLine("Scene Summary", 12, true);
    addLine(analysis.scene_summary, 10);
    y += 4;
  }

  addLine("Observed Behaviours", 12, true);
  analysis.observed_behaviours.forEach((b) => addLine(`- ${b}`, 10));

  addLine("Positive Strengths", 12, true);
  analysis.positive_strengths.forEach((s) => addLine(`- ${s}`, 10));

  addLine("Teacher Recommendations", 12, true);
  analysis.teacher_recommendations.forEach((r) => addLine(`- ${r}`, 10));

  addLine("Parent Recommendations", 12, true);
  analysis.parent_recommendations.forEach((r) => addLine(`- ${r}`, 10));

  if (analysis.captions) {
    addLine("Video Captions (Track 2)", 12, true);
    addLine(`Formal: ${analysis.captions.formal}`, 10);
    addLine(`Sarcastic: ${analysis.captions.sarcastic}`, 10);
    addLine(`Humorous (Tech): ${analysis.captions.humorousTech}`, 10);
    addLine(`Humorous (Everyday): ${analysis.captions.humorousNonTech}`, 10);
  }

  y += 8;
  doc.setFontSize(8);
  doc.setTextColor(128, 128, 128);
  const disclaimerLines = doc.splitTextToSize(pdfSafe(DISCLAIMER_TEXT), 170);
  doc.text(disclaimerLines, 20, y);

  doc.save(`edusense-report-${report.childName}-${report.id.slice(0, 8)}.pdf`);
};
