const fs = require('fs');
const code = fs.readFileSync('src/app/pages/ToolPage.tsx','utf8').split('\n');
let bts = [];
for(let i=1900; i<2400; i++){
    let l = code[i];
    if(l.includes('`')) bts.push({line: i+1, content: l});
}
console.log(bts);
