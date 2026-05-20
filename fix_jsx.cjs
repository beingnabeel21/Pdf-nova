const fs = require('fs');
let c = fs.readFileSync('src/app/pages/ToolPage.tsx', 'utf8');

c = c.replace(/border: \\`1px solid \\\${border}\\`,/g, 'border: `1px solid ${border}`,');
c = c.replace(/background: \\`linear-gradient\(135deg, \\\${color}, #7C3AED\)\\`,/g, 'background: `linear-gradient(135deg, ${color}, #7C3AED)`,');
c = c.replace(/background: \\`linear-gradient\(135deg, \\\${color}25, \\\${color}10\)\\`,/g, 'background: `linear-gradient(135deg, ${color}25, ${color}10)`,');
c = c.replace(/boxShadow: \\`0 8px 24px \\\${color}25\\`/g, 'boxShadow: `0 8px 24px ${color}25`');
c = c.replace(/value: \\`\\\${\(file\.size \/ 1024 \/ 1024\)\.toFixed\(2\)} MB\\`/g, 'value: `${(file.size / 1024 / 1024).toFixed(2)} MB`');
c = c.replace(/border: \\`1px solid \\\${color}50\\`, background: \\`\\\${color}08\\`/g, 'border: `1px solid ${color}50`, background: `${color}08`');
c = c.replace(/background: processing \? \(darkMode \? "#334155" : "#E2E8F0"\) : \\`linear-gradient\(135deg, \\\${color}, \\\${color}DD\)\\`,/g, 'background: processing ? (darkMode ? "#334155" : "#E2E8F0") : `linear-gradient(135deg, ${color}, ${color}DD)`,');
c = c.replace(/boxShadow: \(pmTopic && !processing\) \? `0 12px 32px \${color}33" : "none",/g, 'boxShadow: (pmTopic && !processing) ? `0 12px 32px ${color}33` : "none",');
c = c.replace(/border: "3px solid \${darkMode \? "#475569" : "#CBD5E1"}",/g, 'border: `3px solid ${darkMode ? "#475569" : "#CBD5E1"}`,');

c = c.replace(/border: `1\.5px solid \${border}", background: darkMode \? "#0F172A" : "#ff",/g, 'border: `1.5px solid ${border}`, background: darkMode ? "#0F172A" : "#ffffff",');
c = c.replace(/border: "1px solid \${border}`/g, 'border: `1px solid ${border}`');
c = c.replace(/background: `\${color}`08`, border: `1px solid \${color}`28`,/g, 'background: `${color}08`, border: `1px solid ${color}28`,');
c = c.replace(/\? `linear-gradient\(135deg, \${color}15, \${color}08\)`\s*:/g, '? `linear-gradient(135deg, ${color}15, ${color}08)` :');
c = c.replace(/\? `0 20px 50px \{ color \} 20, inset 0 0 60px \${ color \} 10`\s*:/g, '? `0 20px 50px ${color}20, inset 0 0 60px ${color}10` :');
c = c.replace(/border: dragOver \? "none" : "1px solid \${color}30`/g, 'border: dragOver ? "none" : `1px solid ${color}30`');
c = c.replace(/boxShadow: `0 15px 35px \${color}40`,/g, 'boxShadow: `0 15px 35px ${color}40`,');
c = c.replace(/background: processing \? "#94A3B8" : "linear-gradient\(135deg, \${color}, #7C3AED)`,/g, 'background: processing ? "#94A3B8" : `linear-gradient(135deg, ${color}, #7C3AED)`,');

fs.writeFileSync('src/app/pages/ToolPage.tsx', c);
