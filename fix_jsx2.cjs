const fs = require('fs');
let c = fs.readFileSync('src/app/pages/ToolPage.tsx', 'utf8');

const replacements = [
    ['boxShadow: (pmTopic && !processing) ? `0 12px 32px ${color}33" : "none",', 'boxShadow: (pmTopic && !processing) ? `0 12px 32px ${color}33` : "none",'],
    ['border: "3px solid ${darkMode ? "#475569" : "#CBD5E1"}",', 'border: `3px solid ${darkMode ? "#475569" : "#CBD5E1"}`,'],
    ['border: \\`1px solid \\${border}\\`, overflow: "hidden",', 'border: `1px solid ${border}`, overflow: "hidden",'],
    ['spellCheck=${false}', 'spellCheck={false}'],
    ['border: `1.5px solid ${border}", background: darkMode ? "#0F172A" : "#ff",', 'border: `1.5px solid ${border}`, background: darkMode ? "#0F172A" : "#ffffff",'],
    ['border: "1px solid ${border}`', 'border: `1px solid ${border}`'],
    ['background: `${color}`08`, border: `1px solid ${color}`28`,', 'background: `${color}08`, border: `1px solid ${color}28`,'],
    ['border: dragOver ? "none" : "1px solid ${color}30`', 'border: dragOver ? "none" : `1px solid ${color}30`'],
    ['background: processing ? "#94A3B8" : "linear-gradient(135deg, ${color}, #7C3AED)`,', 'background: processing ? "#94A3B8" : `linear-gradient(135deg, ${color}, #7C3AED)`,'],
    ['border: `1px solid ${border}` }', 'border: `1px solid ${border}` }}'],
    ['< div style = {{', '<div style={{'],
    ['border: "1.5px solid ${border}`', 'border: `1.5px solid ${border}`']
];

let fixes = 0;
for (const [target, replacement] of replacements) {
    if (c.includes(target)) {
        c = c.replace(target, replacement);
        fixes++;
    } else {
        console.log("NOT FOUND:", target);
    }
}

console.log("Fixed", fixes, "instances.");
fs.writeFileSync('src/app/pages/ToolPage.tsx', c);
