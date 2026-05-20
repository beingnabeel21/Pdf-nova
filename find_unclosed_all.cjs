const fs = require('fs');
const code = fs.readFileSync('src/app/pages/ToolPage.tsx', 'utf8');

let inString = false;
let stringChar = '';
let inComment = false;
let inMultiComment = false;
let inTemplate = false;
let templateStarts = [];
let lines = code.split('\n');

for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (let j = 0; j < line.length; j++) {
        const c = line[j];
        const next = line[j+1];

        if (inMultiComment) {
            if (c === '*' && next === '/') {
                inMultiComment = false;
                j++;
            }
            continue;
        }
        if (inComment) {
            break; 
        }

        if (!inString && !inTemplate) {
            if (c === '/' && next === '/') {
                inComment = true;
                break;
            }
            if (c === '/' && next === '*') {
                inMultiComment = true;
                j++;
                continue;
            }
            if (c === '"' || c === "'") {
                inString = true;
                stringChar = c;
                continue;
            }
            if (c === '`') {
                inTemplate = true;
                templateStarts.push({ line: i + 1, col: j + 1 });
                continue;
            }
        } else if (inString) {
            if (c === '\\') {
                j++;
                continue;
            }
            if (c === stringChar) {
                inString = false;
            }
        } else if (inTemplate) {
            if (c === '\\') {
                j++;
                continue;
            }
            if (c === '`') {
                inTemplate = false;
                templateStarts.pop();
            }
        }
    }
    inComment = false; 
}

console.log(`Final state: inString=${inString}, inTemplate=${inTemplate}`);
if (templateStarts.length > 0) {
    console.log("Unclosed templates:");
    for(const start of templateStarts) {
        console.log(`Line ${start.line} col ${start.col}: ${lines[start.line - 1].trim()}`);
    }
}
