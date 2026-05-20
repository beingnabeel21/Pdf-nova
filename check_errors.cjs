const cp = require('child_process');
const fs = require('fs');

console.log("Running tsc...");
cp.exec('npx tsc --noEmit', (err, stdout, stderr) => {
    const lines = stdout.split('\n').filter(l => l.includes('ToolPage.tsx('));
    const code = fs.readFileSync('src/app/pages/ToolPage.tsx', 'utf8').split('\n');
    
    const errs = lines.map(l => {
        const match = l.match(/\((\d+),(\d+)\): (.*)/);
        return match ? { line: parseInt(match[1]), col: parseInt(match[2]), msg: match[3] } : null;
    }).filter(Boolean);

    // Filter unique lines
    const uniqueLines = [];
    const seen = new Set();
    for (const e of errs) {
        if (!seen.has(e.line)) {
            seen.add(e.line);
            uniqueLines.push(e);
        }
    }

    uniqueLines.sort((a, b) => a.line - b.line).slice(0, 30).forEach(e => {
        console.log(`Line ${e.line} col ${e.col}: ${code[e.line - 1].trim()}`);
        console.log(`  -> ${e.msg}`);
    });
});
