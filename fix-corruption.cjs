const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, 'src/app/pages/ToolPage.tsx');
let c = fs.readFileSync(file, 'utf8');

const corruptStartIdx = c.indexOf('import { GoogleGenAI } from "@google/genai";', 100); // skip first import
const beforeCorrupt = c.substring(0, corruptStartIdx);

const searchStr = '        //  OTHER TOOLS (AI, etc.)';
const correctAfterIdx = c.indexOf(searchStr, corruptStartIdx);

if (correctAfterIdx !== -1) {
    const realAfterStart = c.lastIndexOf('        // ───', correctAfterIdx);
    const finalContent = beforeCorrupt + '\r\n\r\n' + c.substring(realAfterStart);
    fs.writeFileSync(file, finalContent, 'utf8');
    console.log('Fixed ToolPage.tsx!');
} else {
    console.log('Could not find correct after idx');
}
