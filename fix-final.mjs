import fs from 'fs';
const filePath = 'src/app/pages/ToolPage.tsx';
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');
let totalFixed = 0;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  let fixed = line;

  // Fix pattern: "${...}" (double quotes around template literal)
  // Replace with: `${...}`
  // Use a non-greedy match for the content between ${ and }
  fixed = fixed.replace(/"\$\{([^}]+)\}"/g, '`${$1}`');

  // Fix pattern: "${...}` (starts with " ends with `)
  // Replace with: `${...}`
  fixed = fixed.replace(/"\$\{([^}]+)\}`/g, '`${$1}`');

  if (fixed !== line) {
    totalFixed++;
    // Only log if it looks like a real fix (not a false positive)
    // Check that the fix doesn't break string concatenation
    // A false positive would be: "value", property: -> `value`, property:
    // We can check by looking at the context around the change
  }

  lines[i] = fixed;
}

console.log(`Fixed ${totalFixed} lines`);
const newContent = lines.join('\n');
fs.writeFileSync(filePath, newContent);
