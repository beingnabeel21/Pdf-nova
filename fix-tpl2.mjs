import fs from 'fs';
const filePath = 'src/app/pages/ToolPage.tsx';
let content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');
let count = 0;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];

  // Find patterns where "${...}" uses double quotes instead of backticks
  // But we need to be careful not to match legitimate string concatenations
  // The pattern is: some text "${variable}" more text
  // Where the "${}" is meant to be a template literal

  // Look for "${...}" that should be `${...}`
  // Heuristic: if the line has "${" and the quotes around it are " not `
  const regex = /"([^"]*)\$\{([^}]+)\}([^"]*)"/g;
  let match;
  let newLine = line;
  let lineChanged = false;

  while ((match = regex.exec(line)) !== null) {
    const fullMatch = match[0];
    const before = match[1];
    const varName = match[2];
    const after = match[3];

    // Skip if this looks like a legitimate string (e.g., "some text" as a complete value)
    // Check if the surrounding context suggests this should be a template literal
    // Template literals are used when the string contains ${} interpolation

    // Replace "..."${var}"..." with "..."`${var}`"..."
    // Actually, we need to replace the entire quoted string with a template literal
    const replacement = '`' + before + '${' + varName + '}' + after + '`';
    newLine = newLine.replace(fullMatch, replacement);
    lineChanged = true;
    count++;
    console.log(`Line ${i + 1}: "${fullMatch}" -> "${replacement}"`);
  }

  if (lineChanged) {
    lines[i] = newLine;
  }
}

console.log(`\nFixed ${count} broken template literals`);
content = lines.join('\n');
fs.writeFileSync(filePath, content);
