type RichTextMark = {
  type?: string;
};

type RichTextNode = {
  type?: string;
  text?: string;
  marks?: RichTextMark[];
  content?: RichTextNode[];
};

type RichTextDocument = {
  type?: string;
  content?: RichTextNode[];
};

function isBoldTextNode(node: RichTextNode) {
  return node.type === "text" && Array.isArray(node.marks) && node.marks.some((mark) => mark.type === "bold");
}

function isBoldParagraph(node: RichTextNode) {
  if (node.type !== "paragraph" || !Array.isArray(node.content) || node.content.length === 0) {
    return false;
  }

  const meaningfulNodes = node.content.filter((child) => child.type !== "hard_break");

  return meaningfulNodes.length > 0 && meaningfulNodes.every((child) => isBoldTextNode(child));
}

function paragraphToLines(node: RichTextNode) {
  if (!Array.isArray(node.content)) {
    return [];
  }

  const lines: string[] = [];
  let currentLine = "";

  for (const child of node.content) {
    if (child.type === "hard_break") {
      const trimmed = currentLine.trim();
      if (trimmed) {
        lines.push(trimmed);
      }
      currentLine = "";
      continue;
    }

    if (typeof child.text === "string") {
      currentLine += child.text;
    } else if (Array.isArray(child.content)) {
      currentLine += richTextToPlainText(child);
    }
  }

  const trimmed = currentLine.trim();
  if (trimmed) {
    lines.push(trimmed);
  }

  return lines;
}

export function richTextToPlainText(node: RichTextNode | RichTextDocument | RichTextNode[] | string | undefined | null): string {
  if (!node) {
    return "";
  }

  if (typeof node === "string") {
    return node.trim();
  }

  if (Array.isArray(node)) {
    return node.map((item) => richTextToPlainText(item)).filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
  }

  const ownText = "text" in node && typeof node.text === "string" ? node.text : "";
  const childText = Array.isArray(node.content) ? richTextToPlainText(node.content) : "";

  return [ownText, childText].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
}

export function extractLeadingSectionHeading(doc: RichTextDocument | undefined | null) {
  const content = Array.isArray(doc?.content) ? doc.content : [];
  const firstNode = content[0];

  if (!isBoldParagraph(firstNode)) {
    return { heading: "", content: doc };
  }

  return {
    heading: paragraphToLines(firstNode).join(" ").trim(),
    content: {
      ...(doc ?? { type: "doc" }),
      content: content.slice(1),
    },
  };
}

export function extractRichTextSections(doc: RichTextDocument | undefined | null) {
  const sections: Array<{ title: string; lines: string[] }> = [];
  const content = Array.isArray(doc?.content) ? doc.content : [];
  let currentSection: { title: string; lines: string[] } | undefined;

  for (const node of content) {
    if (node.type !== "paragraph") {
      continue;
    }

    if (isBoldParagraph(node)) {
      currentSection = {
        title: paragraphToLines(node).join(" ").trim(),
        lines: [],
      };
      sections.push(currentSection);
      continue;
    }

    const lines = paragraphToLines(node);
    if (lines.length === 0) {
      continue;
    }

    if (!currentSection) {
      currentSection = { title: "", lines: [] };
      sections.push(currentSection);
    }

    currentSection.lines.push(...lines);
  }

  return sections.filter((section) => section.title || section.lines.length > 0);
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
