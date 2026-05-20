const fs = require('fs');

const code = fs.readFileSync('src/app/pages/ToolPage.tsx', 'utf8');

// A very basic parser to find unclosed backticks, strings, and comments
let inString = false;
let stringChar = '';
let inComment = false;
let inMultiComment = false;
let inTemplate = false;
let templateStarts = [];
let lines = code.split('\n');

for (let i = 0; i < 910; i++) {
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
            break; // rest of line is comment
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
            // For template literals, we should also handle ${} but we are just counting backticks here
            // since we don't allow nested template literals in this simple check
            if (c === '$' && next === '{') {
                // Not tracking nested curly braces for full accuracy, just basic backticks
            }
            if (c === '`') {
                inTemplate = false;
                templateStarts.pop();
            }
        }
    }
    inComment = false; // reset per line
}

if (templateStarts.length > 0) {
    console.log("Unclosed templates started at:");
    console.log(templateStarts);
    for(const start of templateStarts) {
        console.log(`Line ${start.line}: ${lines[start.line - 1]}`);
    }
} else {
    console.log("All templates closed properly before line 910.");
}
