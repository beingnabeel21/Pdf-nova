import fs from 'fs';
const filePath = 'src/app/pages/ToolPage.tsx';
let content = fs.readFileSync(filePath, 'utf8');

// Fix 1: Replace all `"1px solid ${border}"` with `` `1px solid ${border}` `` (25 occurrences)
// These are template literals that start with " instead of `
let count = 0;
const lines = content.split('\n');
for (let i = 0; i < lines.length; i++) {
  // Fix broken template literals: "1px solid ${border}" -> `1px solid ${border}`
  if (lines[i].includes('"1px solid ${border}"')) {
    lines[i] = lines[i].replace(/"1px solid \$\{border\}"/g, '`1px solid ${border}`');
    count++;
  }
}
console.log(`Fixed ${count} broken template literals`);

// Fix 2: Fix invalid color #fffff -> #ffffff
const fixedContent = lines.join('\n');
let content2 = fixedContent.replace(/"#fffff"/g, '"#ffffff"');
if (content2 !== fixedContent) console.log('Fixed #fffff color');

// Fix 3: Fix extra spaces in JSX: < div style = {{ -> <div style={{
content2 = content2.replace(/< div style = {{/g, '<div style={{');
content2 = content2.replace(/< div style={{/g, '<div style={{');
content2 = content2.replace(/<\/ div>/g, '</div>');

fs.writeFileSync(filePath, content2);
console.log('All fixes applied');
