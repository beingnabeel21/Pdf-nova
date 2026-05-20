const fs = require('fs');
const file = 'src/app/pages/ToolPage.tsx';
let c = fs.readFileSync(file, 'utf8');
let fixes = 0;

// Fix each specific corrupted pattern found in this pass:

// 1. Line 18: import * as XLSX from "xlsx`;  → "xlsx"
c = c.replace(/from "xlsx`;/, () => { fixes++; return 'from "xlsx";'; });

// 2. Line 534: useState("College`); → useState("College");
c = c.replace(/useState\("College`\);/, () => { fixes++; return 'useState("College");'; });

// 3. Line 552: link.rel = "stylesheet`; → "stylesheet"
c = c.replace(/= "stylesheet`;/, () => { fixes++; return '= "stylesheet";'; });

// 4. Line 589: toolData["merge-pdf`] → toolData["merge-pdf"]
c = c.replace(/toolData\["merge-pdf`\]/, () => { fixes++; return 'toolData["merge-pdf"]'; });

// 5. Line 606: "og:title`) → "og:title"
c = c.replace(/"og:title`\)/, () => { fixes++; return '"og:title")'; });

// 6. Line 636: textAlign: "center`, border: ` → textAlign: "center", border: `
c = c.replace(/textAlign: "center`, border: `/g, () => { fixes++; return 'textAlign: "center", border: `'; });

// 7. General: any "word` or "phrase` pattern where backtick is used as closing double-quote
// "somestring` followed by , or ) or ; or ] or space+}
c = c.replace(/"([a-zA-Z0-9 \-_\.\/]+)`([\s]*[,;\)\]\}])/g, (m, str, after) => {
  // Don't match if it starts a template literal (no $ inside)
  if (str.includes('$') || str.includes('{')) return m;
  fixes++;
  return `"${str}"${after}`;
});

// 8. Any value` at end of attribute like: value="something`
c = c.replace(/="([^"${`\n]+)`/g, (m, val) => {
  if (val.includes('$') || val.includes('{')) return m;
  fixes++;
  return `="${val}"`;
});

// 9. Any 'text` pattern used as string value (single-quote start, backtick end)
c = c.replace(/'([^'${`\n]+)`/g, (m, val) => {
  if (val.includes('$') || val.includes('{')) return m;
  fixes++;
  return `'${val}'`;
});

// 10. Fix remaining borderRadius: "Npx`, borderRadius: "Npx Npx ...`  patterns
c = c.replace(/"(\d+px(?:\s+\d+px)*)`/g, (m, val) => { fixes++; return `"${val}"`; });

// 11. Fix: "50%` → "50%"
c = c.replace(/"(\d+%)`/g, (m, val) => { fixes++; return `"${val}"`; });

// 12. Fix: "none` → "none"
c = c.replace(/"none`([\s]*[,;\)\]\}])/g, (m, after) => { fixes++; return `"none"${after}`; });

// 13. Fix: "auto` → "auto"
c = c.replace(/"auto`([\s]*[,;\)\]\}])/g, (m, after) => { fixes++; return `"auto"${after}`; });

// 14. Fix: "pointer` → "pointer"
c = c.replace(/"pointer`([\s]*[,;\)\]\}])/g, (m, after) => { fixes++; return `"pointer"${after}`; });

// 15. Fix "not-allowed` → "not-allowed"
c = c.replace(/"not-allowed`/g, () => { fixes++; return '"not-allowed"'; });

// 16. Fix "block` → "block"  (display values)
c = c.replace(/"block`([\s]*[,;\)\]\}])/g, (m, after) => { fixes++; return `"block"${after}`; });

// 17. Fix "flex` → "flex" 
c = c.replace(/"flex`([\s]*[,;\)\]\}])/g, (m, after) => { fixes++; return `"flex"${after}`; });

// 18. Fix "hidden` → "hidden"
c = c.replace(/"hidden`/g, () => { fixes++; return '"hidden"'; });

// 19. Fix "grid` → "grid"
c = c.replace(/"grid`([\s]*[,;\)\]\}])/g, (m, after) => { fixes++; return `"grid"${after}`; });

// 20. Fix "center` → "center"
c = c.replace(/"center`([\s]*[,;\)\]\}])/g, (m, after) => { fixes++; return `"center"${after}`; });

// 21. Fix "relative` / "absolute` / "fixed` / "sticky`
c = c.replace(/"(relative|absolute|fixed|sticky|overflow|hidden|scroll|visible|inline|column|row|space-between|space-around|flex-start|flex-end|wrap|nowrap|bold|normal|italic|uppercase|lowercase|capitalize|break-all|break-word)`([\s]*[,;\)\]\}])/g, (m, val, after) => {
  fixes++;
  return `"${val}"${after}`;
});

// 22. Fix "white` or "#xxx` patterns (short color codes followed by backtick)
c = c.replace(/"(#[0-9a-fA-F]{3,8})`/g, (m, val) => { fixes++; return `"${val}"`; });

// 23. Fix "rgba(...)` → "rgba(...)"
c = c.replace(/"(rgba\([^)]+\))`/g, (m, val) => { fixes++; return `"${val}"`; });

// 24. Fix "white`  / "transparent` etc color names
c = c.replace(/"(white|black|transparent|inherit|initial|unset)`([\s]*[,;\)\]\}])/g, (m, val, after) => {
  fixes++;
  return `"${val}"${after}`;
});

// 25. Fix accept=".pd" → ".pdf" — only the truncated version without f
c = c.replace(/accept="\.pd"/, () => { fixes++; return 'accept=".pdf"'; });

fs.writeFileSync(file, c, 'utf8');
console.log(`Done! Applied ${fixes} fixes.`);
