import { execSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { Reporter, TestCase, TestResult } from "@playwright/test/reporter";
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
  ImageRun,
  Packer,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";

const OUTPUT = "docs/06-Test-Report.docx";
const MAX_IMAGE_WIDTH = 300;
const MAX_IMAGE_HEIGHT = 760;

interface Row {
  area: string;
  title: string;
  passed: boolean;
  status: string;
  seconds: string;
  error: string;
  image?: Buffer;
}

const AREAS: Record<string, string> = { "login.spec.ts": "Login", "checkout.spec.ts": "Checkout" };

function commit() {
  try {
    return execSync("git rev-parse --short HEAD").toString().trim();
  } catch {
    return "unknown";
  }
}

function cell(text: string, width: number, options: { bold?: boolean; fill?: string } = {}) {
  return new TableCell({
    width: { size: width, type: WidthType.DXA },
    shading: options.fill ? { fill: options.fill, type: ShadingType.CLEAR, color: "auto" } : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    children: [new Paragraph({ children: [new TextRun({ text, bold: options.bold })] })],
  });
}

function table(widths: number[], head: string[], rows: string[][]) {
  return new Table({
    width: { size: widths.reduce((sum, width) => sum + width, 0), type: WidthType.DXA },
    columnWidths: widths,
    rows: [
      new TableRow({
        tableHeader: true,
        children: head.map((text, index) => cell(text, widths[index], { bold: true, fill: "D9D9D9" })),
      }),
      ...rows.map(
        (row) => new TableRow({ cantSplit: true, children: row.map((text, index) => cell(text, widths[index])) }),
      ),
    ],
  });
}

function screenshot(data: Buffer) {
  const width = data.readUInt32BE(16);
  const height = data.readUInt32BE(20);
  const scale = Math.min(MAX_IMAGE_WIDTH / width, MAX_IMAGE_HEIGHT / height, 1);
  const line = { style: BorderStyle.SINGLE, size: 6, color: "BFBFBF", space: 4 };
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    border: { top: line, bottom: line, left: line, right: line },
    indent: { left: 2000, right: 2000 },
    children: [
      new ImageRun({
        type: "png",
        data,
        transformation: { width: Math.round(width * scale), height: Math.round(height * scale) },
      }),
    ],
  });
}

export default class WordReport implements Reporter {
  private readonly rows = new Map<string, Row>();

  onTestEnd(test: TestCase, result: TestResult) {
    const file = path.basename(test.location.file);
    const shot = result.attachments.find((item) => item.name === "screen");
    this.rows.set(test.id, {
      area: AREAS[file] ?? file,
      title: test.title,
      passed: result.status === "passed",
      status: result.status === "passed" ? "Passed" : result.status === "skipped" ? "Skipped" : "Failed",
      seconds: `${(result.duration / 1000).toFixed(1)} s`,
      error: (result.error?.message ?? "").replace(/\u001b\[[0-9;]*m/g, "").slice(0, 600),
      image: shot?.body,
    });
  }

  async onEnd() {
    const rows = [...this.rows.values()];
    const passed = rows.filter((row) => row.passed).length;
    const skipped = rows.filter((row) => row.status === "Skipped").length;
    const number = (index: number) => `T-${String(index + 1).padStart(2, "0")}`;

    const document = new Document({
      styles: {
        default: {
          document: { run: { font: "Times New Roman", size: 22 }, paragraph: { spacing: { after: 120 } } },
          title: { run: { font: "Times New Roman", size: 36, bold: true } },
          heading1: {
            run: { font: "Times New Roman", size: 28, bold: true },
            paragraph: { spacing: { before: 240, after: 120 }, keepNext: true },
          },
          heading2: {
            run: { font: "Times New Roman", size: 24, bold: true },
            paragraph: { spacing: { before: 0, after: 120 }, keepNext: true },
          },
        },
      },
      sections: [
        {
          properties: { page: { size: { width: 11906, height: 16838 } } },
          footers: {
            default: new Footer({
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [new TextRun({ children: ["FarmerBD Automated Test Report, page ", PageNumber.CURRENT] })],
                }),
              ],
            }),
          },
          children: [
            new Paragraph({ heading: HeadingLevel.TITLE, text: "FarmerBD Automated Test Report" }),
            table(
              [2600, 6400],
              ["Item", "Value"],
              [
                ["Run date", `${new Date().toLocaleString("en-GB", { timeZone: "Asia/Dhaka", dateStyle: "long", timeStyle: "short" })} (Dhaka)`],
                ["Commit", commit()],
                ["Tool", "Playwright with Google Chrome"],
                ["Screen", "Phone, 360 px wide; each screenshot shows the whole page"],
                ["Backend", "Mock backend with test data, not the live server"],
                ["Result", `${passed} passed, ${rows.length - passed - skipped} failed, ${skipped} skipped`],
              ],
            ),
            new Paragraph({ heading: HeadingLevel.HEADING_1, text: "Summary" }),
            table(
              [800, 1300, 4900, 1000, 1000],
              ["ID", "Area", "Test case", "Result", "Time"],
              rows.map((row, index) => [number(index), row.area, row.title, row.status, row.seconds]),
            ),
            new Paragraph({ heading: HeadingLevel.HEADING_1, text: "Screenshots", pageBreakBefore: true }),
            ...rows.flatMap((row, index) => [
              new Paragraph({
                heading: HeadingLevel.HEADING_2,
                text: `${number(index)} ${row.area}: ${row.title} (${row.status})`,
                pageBreakBefore: index > 0,
              }),
              ...(row.error ? [new Paragraph(row.error)] : []),
              row.image ? screenshot(row.image) : new Paragraph("No screenshot for this test."),
            ]),
          ],
        },
      ],
    });

    mkdirSync(path.dirname(OUTPUT), { recursive: true });
    writeFileSync(OUTPUT, await Packer.toBuffer(document));
    console.log(`\nTest report saved: ${OUTPUT}`);
  }
}
