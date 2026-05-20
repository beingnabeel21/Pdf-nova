import fs from 'fs';
const filePath = 'src/app/pages/ToolPage.tsx';
let content = fs.readFileSync(filePath, 'utf8');
let lines = content.split('\n');
let totalFixed = 0;

// Strategy: Find all lines with syntax errors by trying to parse them with esbuild
// But since we can't do that easily, let's use a character-by-character approach
// to find broken template literals.

// The patterns we need to fix:
// 1. `"text ${var}"` -> `` `text ${var}` `` (double quotes around template literal)
// 2. `"text ${var}` -> `` `text ${var}` `` (starts with " ends with `)
// 3. `"text"` where the " should be ` because it contains ${}

// Simple approach: regex replace on the full content
// Fix pattern: "..."${var}"..." where the outer quotes should be backticks

// These are the specific patterns found:
// A) In JSX attributes like: borderRadius: "10px`, border: `1px...
//    The "10px` should be "10px" (the ` after px is wrong)
//    Wait - looking at line 2231: borderRadius: "10px`, border: `1px...
//    This was broken by our previous fix! The original was:
//    borderRadius: "10px", border: `1px solid ${border}`,
//    And our fix changed ", ` to `, `

// Let me undo the damage from the previous script and redo it properly

// First, let me count lines that have the `px`, pattern (broken by previous fix)
let brokenBacktick = 0;
for (let i = 0; i < lines.length; i++) {
  // Pattern: "px`, means a " should be followed by " not `
  if (/"(px|%|px;",|px",|"\s*`\s*,)/.test(lines[i])) {
    brokenBacktick++;
  }
}

// OK, let me just do a comprehensive character-level fix
// Reset and work on the original problematic patterns

// The REAL broken patterns in the file are:
// Pattern 1: `"...${...}"` (double quotes instead of backticks) - these are actual bugs
// Pattern 2: `"...${...}` (starts with " ends with `) - introduced by our fix, need to undo
// Pattern 3: `"` at end where `` ` `` should be - introduced by our fix, need to undo

// For Pattern 2 & 3: undo the damage from fix-quote-backtick.mjs
// The script changed `"text`, to `` `text`, `` in places where ", was end of string + comma
// We need to revert: `` ``, back to `", ` when the context is: someStringProperty: "value`,

// Let me fix this more carefully by looking at each type:

let fixCount = 0;

for (let i = 0; i < lines.length; i++) {
  const original = lines[i];

  // UNDO BROKEN FIX: "10px`, -> "10px",
  // These were broken by the previous script that replaced ", with `,
  lines[i] = lines[i].replace(/:"(\d+px)`/g, ':"$1"');

  // UNDO BROKEN FIX: "hidden`, -> "hidden",
  lines[i] = lines[i].replace(/"(\w+)`/g, (match, p1) => {
    // Only fix if this looks like it was a broken template literal fix
    // i.e., the ` was originally a "
    if (p1.match(/^(hidden|center|transparent|auto|none|pointer|bold|normal|left|right|top|bottom|solid|dashed|dotted|inherit|initial|unset|flex|block|inline|grid|absolute|relative|fixed|sticky|visible|scroll|hidden|collapse|separate|nowrap|wrap|row|column|start|end|center|stretch|space-between|space-around|space-evenly|repeat|no-repeat|cover|contain|fill|inside|outside|disc|circle|square|decimal|lower-alpha|upper-alpha|lower-roman|upper-roman|none)$/)) {
      fixCount++;
      return `"${p1}"`;
    }
    return match;
  });

  if (lines[i] !== original) {
    // console.log(`Fixed line ${i + 1}`);
  }
}

console.log(`Undid ${fixCount} broken fixes`);

// Now apply the CORRECT fixes
// Fix actual broken template literals: "${var}" -> `${var}`
let correctFixCount = 0;
for (let i = 0; i < lines.length; i++) {
  const original = lines[i];

  // Fix "${...}" where both quotes are double quotes
  // But we need to be careful: "${...}" inside a JSX expression that's already in {}
  // Pattern: value: "${var}" or similar
  // The safest fix is to look for "${...}" that's NOT already inside backticks

  // A double-quoted string containing ${} should be a template literal
  if (/"\$\{[^}]+\}"/.test(lines[i])) {
    lines[i] = lines[i].replace(/"\$\{([^}]+)\}"/g, '`${$1}`');
    correctFixCount++;
  }

  if (lines[i] !== original) {
    console.log(`Line ${i + 1}: ${original.trim().substring(0, 100)}`);
    console.log(`  -> ${lines[i].trim().substring(0, 100)}`);
  }
}

console.log(`Applied ${correctFixCount} correct fixes`);
console.log(`Total: ${fixCount + correctFixCount}`);

content = lines.join('\n');
fs.writeFileSync(filePath, content);
