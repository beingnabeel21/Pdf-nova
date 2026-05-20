import fs from 'fs';
const filePath = 'src/app/pages/ToolPage.tsx';
let content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');
let count = 0;

for (let i = 0; i < lines.length; i++) {
  // Find lines that have "${...}` pattern (starts with " ends with `)
  // These are broken: "some text ${var} more text`
  // Should be: `some text ${var} more text`
  const line = lines[i];
  const quoteBacktick = line.match(/"([^"]*)\$\{([^}]+)\}`/g);
  if (quoteBacktick) {
    for (const match of quoteBacktick) {
      // Replace leading " with ` and trailing ` stays
      const fixed = '`' + match.substring(1);
      lines[i] = line.replace(match, fixed);
      count++;
      console.log(`Line ${i + 1}: ${match} -> ${fixed}`);
    }
  }
}

console.log(`\nFixed ${count} broken quote-backtick template literals`);
content = lines.join('\n');
fs.writeFileSync(filePath, content);
