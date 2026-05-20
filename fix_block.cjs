const fs = require('fs');
let c = fs.readFileSync('src/app/pages/ToolPage.tsx', 'utf8');

c = c.replace(/type: "application\/pd"/g, 'type: "application/pdf"');
c = c.replace(/"merged_document\.pd"/g, '"merged_document.pdf"');
c = c.replace(/let outputFileName = "output_\$\{f\.name\}";/g, 'let outputFileName = `output_${f.name}`;');

// Fix lines 932-936
c = c.replace(/subDocs\.push\(\{\s*name: `page_\$\{ i \+ 1\s*\}_(?:[^`]*)\s*`\s*doc: subDoc\s*\}\);/g, 
  'subDocs.push({ name: `page_${i + 1}_${f.name}`, doc: subDoc });');

// Fix lines 960-961
c = c.replace(/subDocs\.push\(\{\s*name: `custom_range_\$\{ range\.replace\('-', '_'\) \}_\$\{ f\.name \}, doc: subDoc\s*\}\);/g, 
  'subDocs.push({ name: `custom_range_${range.replace(\'-\', \'_\')}_${f.name}`, doc: subDoc });');

// Actually wait, let's just do a string replace for exactly those parts
c = c.replace("name: `page_${ i + 1\n    }_${ f.name } `\n             doc: subDoc\n    });", 
  "name: `page_${ i + 1}_${ f.name }`,\n             doc: subDoc\n    });");

c = c.replace("subDocs.push({ name: `custom_range_${ range.replace('-', '_') }_${ f.name }, doc: subDoc\n  });",
  "subDocs.push({ name: `custom_range_${ range.replace('-', '_') }_${ f.name }`, doc: subDoc\n  });");

fs.writeFileSync('src/app/pages/ToolPage.tsx', c, 'utf8');
console.log('Fixed block 879-963');
