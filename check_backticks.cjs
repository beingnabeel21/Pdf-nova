const fs = require('fs');
const content = fs.readFileSync('src/app/pages/ToolPage.tsx', 'utf8');

// Find all backticks and check parity
let backticks = 0;
let inString = false;
let stringChar = '';
let inComment = false;
let inMultiComment = false;

const lines = content.split('\n');

let btCount = 0;
for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Simple count of backticks per line
    const match = line.match(/`/g);
    if (match) {
        btCount += match.length;
        if (btCount % 2 !== 0) {
            console.log(`Line ${i + 1} has an odd number of total backticks so far (${btCount}). Content: ${line.substring(0, 80)}`);
        }
    }
}
