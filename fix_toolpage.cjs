const fs = require('fs');
const file = 'src/app/pages/ToolPage.tsx';
let c = fs.readFileSync(file, 'utf8');
let fixes = 0;

// ── 1. Fix: borderRadius: "10px` → borderRadius: "10px"
// Pattern: "NNpx` (double-quote opened, backtick closes)
c = c.replace(/"(\d+px)`/g, (m, p1) => { fixes++; return `"${p1}"`; });

// ── 2. Fix: border: `1px solid ${border}", padding: "12px 24px" 
// Backtick opened template literal but closed with " instead of `
// Pattern: `...${...}" → `...${...}`
// This covers cases like: `1px solid ${border}"
c = c.replace(/`([^`"]*\$\{[^}]+\}[^`"]*)"(\s*[,\}\)])/g, (m, mid, after) => { 
  fixes++; 
  return '`' + mid + '`' + after; 
});

// ── 3. Fix: "1.5px dashed ${border}" → `1.5px dashed ${border}`
// Double-quoted strings that contain ${} interpolation — must be backticks
c = c.replace(/"([^"]*\$\{[^}]+\}[^"]*)"(\s*[,\}\)\s])/g, (m, mid, after) => {
  // Only replace if it contains ${ } (needs to be a template literal)
  fixes++;
  return '`' + mid + '`' + after;
});

// ── 4. Fix: border: "1px solid ${color}50` → border: `1px solid ${color}50`
// Double-quote opened, backtick closes
c = c.replace(/"([^"]*\$\{[^}]+\}[^`]*)`/g, (m, mid) => { 
  fixes++; 
  return '`' + mid + '`'; 
});

// ── 5. Fix specific broken patterns from the file inspection
// Fix: `linear- gradient → `linear-gradient (spurious space in gradient)
c = c.replace(/`linear- gradient\(135deg, \$\{ color \}25, \$\{ color \}10\)`/g, () => {
  fixes++;
  return '`linear-gradient(135deg, ${color}25, ${color}10)`';
});

// Fix: `0 8px 24px ${ color } 25` → `0 8px 24px ${color}25`
c = c.replace(/`0 8px 24px \$\{ color \} 25`/g, () => {
  fixes++;
  return '`0 8px 24px ${color}25`';
});

// Fix: `${ border }` → `${border}`  (spaces around variable names in template literals)
c = c.replace(/\$\{\s+(\w+)\s+\}/g, (m, varname) => { fixes++; return '${' + varname + '}'; });

// ── 6. Fix line 2135: border: `1.5px solid ${border}", background:
c = c.replace(/border: `1\.5px solid \$\{border\}",/g, () => {
  fixes++;
  return 'border: `1.5px solid ${border}`,';
});

// ── 7. Fix line 2215: border: `1px solid ${ border } ", marginBottom
c = c.replace(/border: `1px solid \$\{border\} ", marginBottom/g, () => {
  fixes++;
  return 'border: `1px solid ${border}`, marginBottom';
});

// ── 8. Fix line 2246: background: "linear-gradient(135deg, ${color}, ${color}CC)"
// This is a double-quoted string with interpolation - needs backticks
// Already handled by rule 3

// ── 9. Fix line 2308: border: "1px solid ${color}50`
// Already handled by rule 4

// ── 10. Fix line 2316: border: "1.5px dashed ${border}"
// Already handled by rule 3

// ── 11. Fix line 2333: background: processing ? (...) : "linear-gradient(135deg, ${color}, ${color}DD)`
c = c.replace(/"linear-gradient\(135deg, \$\{color\}, \$\{color\}DD\)`/g, () => {
  fixes++;
  return '`linear-gradient(135deg, ${color}, ${color}DD)`';
});

// ── 12. Fix line 2337: boxShadow: (pmTopic && !processing) ? `0 12px 32px ${color}33" : "none"
c = c.replace(/`0 12px 32px \$\{color\}33"/g, () => {
  fixes++;
  return '`0 12px 32px ${color}33`';
});

// ── 13. Fix line 2343: border: "3px solid ${darkMode ? "#475569" : "#CBD5E1"}"
c = c.replace(/border: "3px solid \$\{darkMode \? "#475569" : "#CBD5E1"\}"/g, () => {
  fixes++;
  return 'border: `3px solid ${darkMode ? "#475569" : "#CBD5E1"}`';
});

// ── 14. Fix line 2364: border: `1px solid ${border}", overflow
c = c.replace(/border: `1px solid \$\{border\}", overflow/g, () => {
  fixes++;
  return 'border: `1px solid ${border}`, overflow';
});

// ── 15. Fix accept=".pd" → accept=".pdf"
c = c.replace(/accept="\.pd"/g, () => { fixes++; return 'accept=".pdf"'; });

// ── 16. Fix line 2226 and similar: "10px`, border: ` pattern
// Pattern: borderRadius: "10px`, border: `1px solid
c = c.replace(/borderRadius: "10px`, border: `/g, () => {
  fixes++;
  return 'borderRadius: "10px", border: `';
});

// ── 17. Fix \u0060 (backtick unicode escape that shouldn't be there in names)
// Line 942: f.name.replace(/[\u0060]/g, "") — keep this as-is it's valid

// ── 18. Final catch: any remaining `...something"  at end of JSX prop
// (backtick opening, double-quote closing, followed by space and JSX-ish content)
c = c.replace(/`([^`\n]*)"(\s*}\s*>)/g, (m, mid, after) => {
  // Only fix if no backtick inside
  if (mid.includes('`')) return m;
  fixes++;
  return '`' + mid + '`' + after;
});

fs.writeFileSync(file, c, 'utf8');
console.log(`Done! Applied ${fixes} fixes.`);
