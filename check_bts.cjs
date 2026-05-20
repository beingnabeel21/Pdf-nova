const fs = require('fs');
const code = fs.readFileSync('src/app/pages/ToolPage.tsx','utf8').split('\n');
for(let i=2300; i<2400; i++){
    if(code[i].includes('`')) console.log('Line '+(i+1)+': '+code[i]);
}
