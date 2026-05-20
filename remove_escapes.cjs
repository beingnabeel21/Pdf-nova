const fs = require('fs');
let c = fs.readFileSync('src/app/pages/ToolPage.tsx', 'utf8');

c = c.replace(/\\`/g, '`');
c = c.replace(/\\\$/g, '$');

fs.writeFileSync('src/app/pages/ToolPage.tsx', c);
console.log("Removed all literal backslash escapes for backticks and dollars.");
