import fs from 'fs';
const filePath = 'src/app/pages/ToolPage.tsx';
let content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');
let count = 0;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];

  // Pattern 1: "${...}` - starts with " and ends with ` (missing opening backtick)
  // But NOT when it's a proper string like `"text", ` at end of a property
  // We need to find cases where the " starts a template literal
  if (line.includes('${') && !line.includes('`${')) {
    // Check if there's a "${...}` pattern (quote-backtick)
    const match = line.match(/"\$\{([^}]+)\}`/);
    if (match) {
      // Replace the leading " with `
      lines[i] = line.replace(/"\$\{([^}]+)\}`/g, '`${$1}`');
      count++;
      console.log(`Line ${i + 1}: fixed quote-backtick template literal`);
    }
  }

  // Pattern 2: "${...}" with regular quotes that should be template literals
  // e.g., "${pdfPageCount} pages" -> `${pdfPageCount} pages`
  if (line.includes('"${') && !line.includes('`${')) {
    lines[i] = line.replace(/"\$\{([^}]+)\}"/g, '`${$1}`');
    if (lines[i] !== line) {
      count++;
      console.log(`Line ${i + 1}: fixed double-quote template literal`);
    }
  }
}

console.log(`\nFixed ${count} broken template literals`);
content = lines.join('\n');
fs.writeFileSync(filePath, content);
