const fs = require('fs');
const code = fs.readFileSync('src/app/pages/ToolPage.tsx','utf8').split('\n');
let bts = [];
for(let i=835; i<985; i++) {
    let line = code[i];
    for(let j=0; j<line.length; j++) {
        if(line[j] === '`') bts.push({line: i+1, col: j+1});
    }
}
console.log('Total backticks:', bts.length);
console.log(bts);
