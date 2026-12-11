// Run: npm run build:lead-magnet
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb } from "pdf-lib";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUTPUT_PATH = path.join(
  ROOT,
  "public",
  "downloads",
  "dad-ledger-rate-bill-audit.pdf",
);

const FONT_REGULAR_PATH = path.join(
  ROOT,
  "node_modules",
  "@fontsource",
  "source-sans-3",
  "files",
  "source-sans-3-latin-400-normal.woff2",
);
const FONT_ITALIC_PATH = path.join(
  ROOT,
  "node_modules",
  "@fontsource",
  "source-sans-3",
  "files",
  "source-sans-3-latin-400-italic.woff2",
);
const FONT_BOLD_PATH = path.join(
  ROOT,
  "node_modules",
  "@fontsource",
  "source-sans-3",
  "files",
  "source-sans-3-latin-700-normal.woff2",
);

function hex(value) {
  const clean = value.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return rgb(r, g, b);
}

const COLORS = {
  ink: hex("#14211c"),
  inkSoft: hex("#3e4a45"),
  accent: hex("#0c5c45"),
  line: hex("#e3e7e2"),
  border: hex("#9aa6a0"),
  headerTint: hex("#eef4f1"),
};

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const MARGIN_X = 36;
const MARGIN_TOP = 36;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2; // 540 pt

function wrapText(text, font, size, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function wrapSegments(segments, size, maxWidth) {
  // segments: [{ text, font }]
  const tokens = [];
  for (const seg of segments) {
    const parts = seg.text.split(/(\s+)/);
    for (const part of parts) {
      if (part === "") continue;
      tokens.push({
        text: part,
        font: seg.font,
        isSpace: /^\s+$/.test(part),
      });
    }
  }

  const lines = [];
  let currentLine = [];
  let currentWidth = 0;

  for (const token of tokens) {
    const tokenWidth = token.font.widthOfTextAtSize(token.text, size);
    if (token.isSpace && currentLine.length === 0) {
      continue;
    }
    if (!token.isSpace && currentWidth + tokenWidth > maxWidth && currentLine.length > 0) {
      while (currentLine.length > 0 && currentLine[currentLine.length - 1].isSpace) {
        currentLine.pop();
      }
      lines.push(currentLine);
      currentLine = [token];
      currentWidth = tokenWidth;
    } else {
      currentLine.push(token);
      currentWidth += tokenWidth;
    }
  }
  while (currentLine.length > 0 && currentLine[currentLine.length - 1].isSpace) {
    currentLine.pop();
  }
  if (currentLine.length > 0) {
    lines.push(currentLine);
  }
  return lines;
}

async function buildPdf() {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);

  const fontRegular = await doc.embedFont(fs.readFileSync(FONT_REGULAR_PATH));
  const fontItalic = await doc.embedFont(fs.readFileSync(FONT_ITALIC_PATH));
  const fontBold = await doc.embedFont(fs.readFileSync(FONT_BOLD_PATH));

  const page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - MARGIN_TOP;

  // Title
  const title = "The 15-Minute Bank of Dad Rate & Bill Audit";
  const titleSize = 18;
  y -= titleSize;
  page.drawText(title, {
    x: MARGIN_X,
    y,
    size: titleSize,
    font: fontBold,
    color: COLORS.ink,
  });

  // Subtitle
  y -= 8;
  const subtitle =
    "A free one-page printable to check your interest rates and monthly bills, so you can find where your family is overpaying.";
  const subtitleSize = 10.5;
  const subtitleLineHeight = 14;
  const subtitleLines = wrapText(subtitle, fontItalic, subtitleSize, CONTENT_WIDTH);
  for (const line of subtitleLines) {
    y -= subtitleSize;
    page.drawText(line, {
      x: MARGIN_X,
      y,
      size: subtitleSize,
      font: fontItalic,
      color: COLORS.inkSoft,
    });
    y -= subtitleLineHeight - subtitleSize;
  }

  // Thin rule
  y -= 4;
  page.drawLine({
    start: { x: MARGIN_X, y },
    end: { x: MARGIN_X + CONTENT_WIDTH, y },
    thickness: 0.75,
    color: COLORS.line,
  });

  // Intro paragraph
  y -= 12;
  const intro =
    "Dad, think of your household like a bank. Every rate and every bill is either money coming in or money going out. Fixed debt is a locked door; variable debt is an open window. Take 15 quiet minutes, write down what's actually leaving the house each month, and see where your family might be overpaying.";
  const bodySize = 9.8;
  const introLineHeight = 13.5;
  const introLines = wrapText(intro, fontRegular, bodySize, CONTENT_WIDTH);
  for (const line of introLines) {
    y -= bodySize;
    page.drawText(line, {
      x: MARGIN_X,
      y,
      size: bodySize,
      font: fontRegular,
      color: COLORS.ink,
    });
    y -= introLineHeight - bodySize;
  }

  // Table
  y -= 8;
  const colWidths = [205, 105, 75, 65, 90]; // Sum = 540
  const headers = [
    "Item",
    "Current rate or monthly cost",
    "Last checked",
    "Better option found? (Y/N)",
    "Action",
  ];
  const rows = [
    [{ text: "Mortgage or rent " }, { text: "(fixed or variable?)", italic: true }],
    [{ text: "Auto loan" }],
    [{ text: "Credit cards " }, { text: "(note the APR)", italic: true }],
    [{ text: "Student loans" }],
    [{ text: "HELOC " }, { text: "(variable rate?)", italic: true }],
    [{ text: "Car insurance " }, { text: "(get a fresh quote?)", italic: true }],
    [{ text: "Home insurance " }, { text: "(get a fresh quote?)", italic: true }],
    [{ text: "Phone" }],
    [{ text: "Internet" }],
    [{ text: "Streaming & subscriptions " }, { text: "(still using each one?)", italic: true }],
    [{ text: "Utilities" }],
    [
      { text: "HYSA / savings rate " },
      {
        text: "(compare your savings rate to current online HYSA rates)",
        italic: true,
      },
    ],
  ];

  const cellPadX = 5;
  const tableFontSize = 9.5;
  const tableLineHeight = 11.5;
  const headerHeight = 28;
  const baseRowHeight = 29.5; // ~0.41 in

  // Header row background
  page.drawRectangle({
    x: MARGIN_X,
    y: y - headerHeight,
    width: CONTENT_WIDTH,
    height: headerHeight,
    color: COLORS.headerTint,
  });

  // Header text
  let colX = MARGIN_X;
  for (let c = 0; c < headers.length; c++) {
    const hLines = wrapText(headers[c], fontBold, tableFontSize, colWidths[c] - cellPadX * 2);
    const totalTextHeight = hLines.length * tableLineHeight;
    let textY = y - (headerHeight - totalTextHeight) / 2 - tableFontSize + 1;
    for (const line of hLines) {
      page.drawText(line, {
        x: colX + cellPadX,
        y: textY,
        size: tableFontSize,
        font: fontBold,
        color: COLORS.accent,
      });
      textY -= tableLineHeight;
    }
    colX += colWidths[c];
  }

  const tableTop = y;
  y -= headerHeight;

  const rowBottoms = [y];
  for (const row of rows) {
    const segs = row.map((part) => ({
      text: part.text,
      font: part.italic ? fontItalic : fontRegular,
    }));
    const wrapped = wrapSegments(segs, tableFontSize, colWidths[0] - cellPadX * 2);
    const neededHeight = wrapped.length * tableLineHeight + 10;
    const rowHeight = Math.max(baseRowHeight, neededHeight);

    const totalTextHeight = wrapped.length * tableLineHeight;
    let textY = y - (rowHeight - totalTextHeight) / 2 - tableFontSize + 1;

    for (const lineTokens of wrapped) {
      let cursorX = MARGIN_X + cellPadX;
      for (const token of lineTokens) {
        page.drawText(token.text, {
          x: cursorX,
          y: textY,
          size: tableFontSize,
          font: token.font,
          color: COLORS.ink,
        });
        cursorX += token.font.widthOfTextAtSize(token.text, tableFontSize);
      }
      textY -= tableLineHeight;
    }

    y -= rowHeight;
    rowBottoms.push(y);
  }

  const tableBottom = y;

  // Draw ruled table borders (0.75pt, #9aa6a0)
  // Top border
  page.drawLine({
    start: { x: MARGIN_X, y: tableTop },
    end: { x: MARGIN_X + CONTENT_WIDTH, y: tableTop },
    thickness: 0.75,
    color: COLORS.border,
  });
  // Horizontal row borders
  for (const rowY of rowBottoms) {
    page.drawLine({
      start: { x: MARGIN_X, y: rowY },
      end: { x: MARGIN_X + CONTENT_WIDTH, y: rowY },
      thickness: 0.75,
      color: COLORS.border,
    });
  }
  // Vertical column borders
  let borderX = MARGIN_X;
  for (let c = 0; c <= colWidths.length; c++) {
    page.drawLine({
      start: { x: borderX, y: tableTop },
      end: { x: borderX, y: tableBottom },
      thickness: 0.75,
      color: COLORS.border,
    });
    if (c < colWidths.length) borderX += colWidths[c];
  }

  // Section heading: The 15-minute routine
  y -= 16;
  const h2Size = 12;
  y -= h2Size;
  page.drawText("The 15-minute routine", {
    x: MARGIN_X,
    y,
    size: h2Size,
    font: fontBold,
    color: COLORS.accent,
  });

  // Numbered list
  y -= 8;
  const steps = [
    {
      num: "1. ",
      lead: "Gather (3 min).",
      rest: " Pull up your latest statements, bills, and account pages.",
    },
    {
      num: "2. ",
      lead: "Fill in (5 min).",
      rest: " Write the current rate or monthly cost for each row, and the date you last checked it.",
    },
    {
      num: "3. ",
      lead: "Look around (4 min).",
      rest: " Check whether a better rate, quote, or plan is available to you. Mark Y or N.",
    },
    {
      num: "4. ",
      lead: "Pick your moves (2 min).",
      rest: " In the Action column, note the next step: call, compare, cancel, or keep.",
    },
    {
      num: "5. ",
      lead: "Set a reminder (1 min).",
      rest: " Put the next check on your calendar, and write down what you saved below.",
    },
  ];

  const stepSize = 9.5;
  const stepLineHeight = 13.5;
  for (const step of steps) {
    const segs = [
      { text: step.num, font: fontRegular },
      { text: step.lead, font: fontBold },
      { text: step.rest, font: fontRegular },
    ];
    const wrapped = wrapSegments(segs, stepSize, CONTENT_WIDTH);
    for (const lineTokens of wrapped) {
      y -= stepSize;
      let cursorX = MARGIN_X;
      for (const token of lineTokens) {
        page.drawText(token.text, {
          x: cursorX,
          y,
          size: stepSize,
          font: token.font,
          color: COLORS.ink,
        });
        cursorX += token.font.widthOfTextAtSize(token.text, stepSize);
      }
      y -= stepLineHeight - stepSize;
    }
    y -= 2;
  }

  // Savings found this year: $________
  y -= 10;
  const savingsSize = 10.5;
  y -= savingsSize;
  page.drawText("Savings found this year: $________", {
    x: MARGIN_X,
    y,
    size: savingsSize,
    font: fontBold,
    color: COLORS.ink,
  });

  // Thin rule above footer
  y -= 12;
  page.drawLine({
    start: { x: MARGIN_X, y },
    end: { x: MARGIN_X + CONTENT_WIDTH, y },
    thickness: 0.75,
    color: COLORS.line,
  });

  // Footer
  y -= 10;
  const footerSize = 8.5;
  y -= footerSize;
  page.drawText(
    "dadledger.com · © Hyper Academy LLC · Educational only, not financial advice.",
    {
      x: MARGIN_X,
      y,
      size: footerSize,
      font: fontRegular,
      color: COLORS.inkSoft,
    },
  );

  if (y < 36) {
    throw new Error(`Layout overflowed bottom margin: y=${y}`);
  }

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  const pdfBytes = await doc.save();
  fs.writeFileSync(OUTPUT_PATH, pdfBytes);
  console.log(
    `Generated ${OUTPUT_PATH} (${pdfBytes.length} bytes, pages=${doc.getPageCount()}, finalY=${y.toFixed(1)}pt)`,
  );
}

buildPdf().catch((err) => {
  console.error(err);
  process.exit(1);
});
