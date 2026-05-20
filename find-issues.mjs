import fs from 'fs';
const filePath = 'src/app/pages/ToolPage.tsx';
let content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');
let issues = [];
for (let i = 0; i < lines.length; i++) {
  // Find lines where the previous fix broke things: "center`, or similar patterns
  if (/:\s*"[a-zA-Z]+`,/.test(lines[i])) {
    issues.push((i + 1) + ': ' + lines[i].trim().substring(0, 150));
  }
}
console.log(issues.join('\n'));
console.log('\nTotal:', issues.length);
