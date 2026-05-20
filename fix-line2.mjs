import fs from 'fs';
const filePath = 'src/app/pages/ToolPage.tsx';
let content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');
const line = lines[2100];
// The line has: border: "1px solid ${border}`,
// Need to change to: border: `1px solid ${border}`,
const idx = line.indexOf('border: "1px solid ${border}"');
if (idx !== -1) {
  lines[2100] = line.substring(0, idx) + 'border: `1px solid ${border}`' + line.substring(idx + 'border: "1px solid ${border}"'.length);
  console.log('Fixed!');
} else {
  // Try the actual content
  const idx2 = line.indexOf('border: "1px solid ${border}`');
  if (idx2 !== -1) {
    lines[2100] = line.substring(0, idx2) + 'border: `1px solid ${border}`' + line.substring(idx2 + 'border: "1px solid ${border}`'.length);
    console.log('Fixed with backtick ending!');
  } else {
    console.log('Pattern not found');
    console.log(JSON.stringify(line));
  }
}
content = lines.join('\n');
fs.writeFileSync(filePath, content);
