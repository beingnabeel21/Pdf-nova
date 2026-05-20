import fs from 'fs';
import { execSync } from 'child_process';

const filePath = 'src/app/pages/ToolPage.tsx';

// Try to build and capture the error
try {
  execSync('npx vite build 2>&1', { cwd: 'C:\\Users\\sc\\Downloads\\SaaS Website UI Design', encoding: 'utf8' });
  console.log('Build succeeded!');
} catch (e) {
  const output = e.stdout || e.stderr || String(e);
  // Parse the error to get line number and column
  const match = output.match(/ToolPage\.tsx:(\d+):(\d+):/);
  if (match) {
    const line = parseInt(match[1]);
    const col = parseInt(match[2]);
    console.log(`Error at line ${line}, col ${col}`);

    // Read the file and show the problematic line
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    console.log(`Line ${line}: ${lines[line - 1]}`);
    if (lines[line]) console.log(`Line ${line + 1}: ${lines[line]}`);
    if (lines[line - 2]) console.log(`Line ${line - 1}: ${lines[line - 2]}`);
  } else {
    console.log('Could not parse error location');
    console.log(output.substring(0, 500));
  }
}
