import fs from 'fs';
const filePath = 'src/app/pages/ToolPage.tsx';
let content = fs.readFileSync(filePath, 'utf8');
const lines = content.split('\n');
let fixCount = 0;

for (let i = 0; i < lines.length; i++) {
  let line = lines[i];
  const original = line;

  // Walk through the character and find broken template literals
  // A broken template literal is when ${} appears inside double quotes instead of backticks
  // OR when the opening/closing delimiters are mixed ("...` or `...")

  let result = '';
  let j = 0;
  while (j < line.length) {
    // Look for ${ that's inside a double-quoted string
    if (line[j] === '$' && j + 1 < line.length && line[j + 1] === '{') {
      // Found ${ - check if we're inside a double-quoted string
      // Look backwards for the opening quote
      let inDoubleQuote = false;
      let inBacktick = false;
      let inSingleQuote = false;
      let depth = 0; // track nested ${}
      for (let k = 0; k < j; k++) {
        if (line[k] === '"' && (k === 0 || line[k - 1] !== '\\') && !inBacktick && !inSingleQuote) {
          inDoubleQuote = !inDoubleQuote;
        } else if (line[k] === '`' && (k === 0 || line[k - 1] !== '\\') && !inDoubleQuote && !inSingleQuote) {
          inBacktick = !inBacktick;
        } else if (line[k] === "'" && (k === 0 || line[k - 1] !== '\\') && !inDoubleQuote && !inBacktick) {
          inSingleQuote = !inSingleQuote;
        }
      }

      if (inDoubleQuote && !inBacktick) {
        // This ${ is inside a double-quoted string - it should be a template literal
        // Find the opening " and change it to `
        for (let k = j - 1; k >= 0; k--) {
          if (line[k] === '"' && (k === 0 || line[k - 1] !== '\\')) {
            line = line.substring(0, k) + '`' + line.substring(k + 1);
            break;
          }
        }
        // Find the closing " and change it to `
        for (let k = j + 2; k < line.length; k++) {
          if (line[k] === '}' ) {
            // Skip to end of expression
            let braceDepth = 1;
            let m = k + 1;
            while (m < line.length && braceDepth > 0) {
              if (line[m] === '{') braceDepth++;
              if (line[m] === '}') braceDepth--;
              m++;
            }
            // Now find the closing "
            for (let n = m; n < line.length; n++) {
              if (line[n] === '"' && (n === 0 || line[n - 1] !== '\\')) {
                line = line.substring(0, n) + '`' + line.substring(n + 1);
                break;
              }
            }
            break;
          }
        }
        fixCount++;
      }
      j += 2;
    } else {
      j++;
    }
  }

  lines[i] = line;
}

console.log(`Fixed ${fixCount} broken template literals`);
content = lines.join('\n');
fs.writeFileSync(filePath, content);
