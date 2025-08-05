/**
 * Recursively traverses rich text nodes to build an HTML string.
 * @param node - The current node to process.
 * @returns An HTML string representation of the node.
 */
function nodeToHtml(node: any): string {
  let html = "";

  // Handle text nodes with marks
  if (node.type === "text" && node.text) {
    let textContent = node.text;

    // Apply marks (formatting) to text
    if (node.marks && Array.isArray(node.marks)) {
      for (const mark of node.marks) {
        switch (mark.type) {
          case "bold":
            textContent = `<strong>${textContent}</strong>`;
            break;
          case "italic":
            textContent = `<em>${textContent}</em>`;
            break;
          case "underline":
            textContent = `<u>${textContent}</u>`;
            break;
          case "strike":
            textContent = `<s>${textContent}</s>`;
            break;
          case "code":
            textContent = `<code>${textContent}</code>`;
            break;
          case "link":
            const href = mark.attrs?.href || "#";
            const target = mark.attrs?.target || "_blank";
            const rel = mark.attrs?.rel || "noopener noreferrer nofollow";
            const className = mark.attrs?.class || "rich-text-link";
            textContent = `<a href="${href}" target="${target}" rel="${rel}" class="${className}">${textContent}</a>`;
            break;
          case "textStyle":
            const color = mark.attrs?.color;
            if (color) {
              textContent = `<span class="rich-text-text-style ${color}">${textContent}</span>`;
            }
            break;
          case "highlight":
            const bgColor = mark.attrs?.color;
            if (bgColor) {
              textContent = `<span class="rich-text-highlight ${bgColor}">${textContent}</span>`;
            }
            break;
        }
      }
    }

    html += textContent;
  }
  // Handle hard break nodes
  else if (node.type === "hardBreak") {
    html += "<br>";
  }
  // Recursively process content if it exists
  else if (node.content && Array.isArray(node.content)) {
    html += node.content.map(nodeToHtml).join("");
  }

  // Wrap content in appropriate tags based on type
  switch (node.type) {
    case "paragraph":
      return `<p>${html}</p>`;
    case "heading":
      const level = node.attrs?.level || 1;
      return `<h${level}>${html}</h${level}>`;
    case "bulletList":
      return `<ul>${html}</ul>`;
    case "orderedList":
      const start = node.attrs?.start || 1;
      return `<ol start="${start}">${html}</ol>`;
    case "listItem":
      return `<li>${html}</li>`;
    default:
      return html;
  }
}

/**
 * Recursively traverses rich text nodes to build an HTML string (skip Heading, paragraph, list, etc).
 * @param node - The current node to process.
 * @returns An HTML string representation of the node.
 */
function nodeToHtmlOneLine(node: any): string {
  let html = "";

  // Handle text nodes with marks
  if (node.type === "text" && node.text) {
    let textContent = node.text;

    // Apply marks (formatting) to text
    if (node.marks && Array.isArray(node.marks)) {
      for (const mark of node.marks) {
        switch (mark.type) {
          case "bold":
            textContent = `<strong>${textContent}</strong>`;
            break;
          case "italic":
            textContent = `<em>${textContent}</em>`;
            break;
          case "underline":
            textContent = `<u>${textContent}</u>`;
            break;
          case "strike":
            textContent = `<s>${textContent}</s>`;
            break;
          case "code":
            textContent = `<code>${textContent}</code>`;
            break;
          case "link":
            const href = mark.attrs?.href || "#";
            const target = mark.attrs?.target || "_blank";
            const rel = mark.attrs?.rel || "noopener noreferrer nofollow";
            const className = mark.attrs?.class || "rich-text-link";
            textContent = `<a href="${href}" target="${target}" rel="${rel}" class="${className}">${textContent}</a>`;
            break;
          case "textStyle":
            const color = mark.attrs?.color;
            if (color) {
              textContent = `<span class="rich-text-text-style ${color}">${textContent}</span>`;
            }
            break;
          case "highlight":
            const bgColor = mark.attrs?.color;
            if (bgColor) {
              textContent = `<span class="rich-text-highlight ${bgColor}">${textContent}</span>`;
            }
            break;
        }
      }
    }

    html += textContent;
  }
  // Handle hard break nodes
  // Recursively process content if it exists
  else if (node.content && Array.isArray(node.content)) {
    html += node.content.map(nodeToHtmlOneLine).join("");
  }

  return html;
}

/**
 * Determines the text alignment class based on content structure.
 * @param content - The document content array.
 * @returns CSS class name for text alignment.
 */
function getTextAlignmentClass(content: any[]): string {
  // Count non-empty paragraphs
  const paragraphCount = content.filter(
    (node) =>
      node.type === "paragraph" &&
      node.content &&
      node.content.some(
        (child: any) =>
          child.type === "text" && child.text && child.text.trim() !== ""
      )
  ).length;

  return paragraphCount === 1 ? "text-center" : "text-left";
}

/**
 * Parses a Korrero message (JSON string or plain text) into an HTML string.
 * @param message - The message content.
 * @returns An HTML string ready for rendering.
 */
export function parseMessageToHTML(message: string): string {
  try {
    const parsed = JSON.parse(message);
    if (parsed && parsed.type === "doc" && parsed.content) {
      // It's a rich text object, convert it to HTML
      const alignmentClass = getTextAlignmentClass(parsed.content);
      const htmlContent = parsed.content.map(nodeToHtml).join("");
      return `<div class="${alignmentClass}">${htmlContent}</div>`;
    }
  } catch (e) {
    // Not a valid JSON, treat as plain text.
    // Wrap in a div with center alignment for single paragraph
    return `<div class="text-center"><p>${message}</p></div>`;
  }

  // Fallback for valid JSON that isn't the expected doc format
  return `<div class="text-center"><p>${message}</p></div>`;
}
/**
 * This function is used to parse a message to a one line HTML string (skip Heading, paragraph, list, etc)
 * @param message - The message content.
 * @returns An HTML string ready for rendering.
 */
export function parseMessageToOneLineHTML(message: string): string {
  try {
    const parsed = JSON.parse(message);
    if (parsed && parsed.type === "doc" && parsed.content) {
      // It's a rich text object, convert it to HTML
      const htmlContent = parsed.content.map(nodeToHtmlOneLine).join(" ");
      return htmlContent;
    }
  } catch (e) {
    // Not a valid JSON, treat as plain text.
    return message;
  }
  return "";
}
