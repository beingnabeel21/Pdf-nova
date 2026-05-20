const fs = require('fs');
const file = 'src/app/pages/ToolPage.tsx';
let c = fs.readFileSync(file, 'utf8');
let fixes = 0;

// 1. Line 1907: .replace(/[\u0060]/g, "`) → .replace(/[\u0060]/g, "")
// The backtick is used as the string terminator incorrectly
c = c.replace(/\.replace\(\/\[\\u0060\]\/g, "`\);/, () => {
  fixes++;
  return '.replace(/[\\u0060]/g, "");';
});

// 2. Line 2158: backdropFilter: "blur(12px)`, → "blur(12px)",
c = c.replace(/"blur\(12px\)`/g, () => { fixes++; return '"blur(12px)"'; });

// 3. Line 2214: "0 8px 40px rgba(0,0,0,0.08)` → "0 8px 40px rgba(0,0,0,0.08)"
c = c.replace(/"0 8px 40px rgba\(0,0,0,0\.08\)`/g, () => {
  fixes++;
  return '"0 8px 40px rgba(0,0,0,0.08)"';
});

// 4. Line 2215: border: `1px solid ${border} ` → border: `1px solid ${border}`
c = c.replace(/border: `1px solid \$\{border\} `,/g, () => {
  fixes++;
  return 'border: `1px solid ${border}`,';
});

// 5. Line 2522: placeholder={"<h1>...</h1>...`} → placeholder={"<h1>...</h1>..."}
// The template literal uses ` as closing but it should use "
c = c.replace(/placeholder=\{"([^"]+)`\}/g, (m, content) => {
  fixes++;
  return `placeholder={"${content}"}`;
});

// 6. Line 2523: spellCheck=${false} → spellCheck={false}
c = c.replace(/spellCheck=\$\{false\}/g, () => { fixes++; return 'spellCheck={false}'; });

// 7. Line 2527: border: "1.5px solid {htmlContent ? color : border}" 
// Should be a template literal with ${}
c = c.replace(/border: "1\.5px solid \{htmlContent \? color : border\}"/g, () => {
  fixes++;
  return 'border: `1.5px solid ${htmlContent ? color : border}`';
});

// 8. Line 2777: `${color}`08` → `${color}08`  and `${color}`28` → `${color}28`
// The backtick after } closes the template literal and starts a new string "08"
c = c.replace(/`\$\{color\}`08`/g, () => { fixes++; return '`${color}08`'; });
c = c.replace(/`\$\{color\}`28`/g, () => { fixes++; return '`${color}28`'; });
c = c.replace(/`\$\{color\}`(\d{2,3})`/g, (m, n) => { fixes++; return `\`\${color}${n}\``; });

// 9. General: fix any remaining "text` pattern (double-quote open, backtick close)
// where the content has no ${} - safe to convert to "text"
c = c.replace(/"([^"${\n`]{1,80})`([\s,;\)\]\}>])/g, (m, str, after) => {
  // Skip if inside a regex or if the content looks like code
  if (str.includes('/') && str.includes('\\')) return m; // probably regex
  fixes++;
  return `"${str}"${after}`;
});

// 10. Fix: `text" pattern (backtick open, double-quote close) - convert to `text`
// This is a template literal that was wrongly closed with "
c = c.replace(/`([^`${\n"]{0,80})"\s*([,;\)\]\}>])/g, (m, str, after) => {
  if (str.includes('//') || str.includes('/*')) return m; // skip comments
  fixes++;
  return `\`${str}\`${after}`;
});

// 11. Fix remaining `${variable}"  patterns  (template literal closed with ")
c = c.replace(/`([^`\n]*\$\{[^}]+\}[^`\n]*)"\s*([,;\)\]\}>])/g, (m, mid, after) => {
  fixes++;
  return `\`${mid}\`${after}`;
});

fs.writeFileSync(file, c, 'utf8');
console.log(`Done! Applied ${fixes} fixes.`);
