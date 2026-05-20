import { defineConfig, Plugin } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import os from 'os'
import { exec, spawn } from 'child_process'
import puppeteer from 'puppeteer'

function pdfToolsPlugin(): Plugin {
  let phpProcess: ReturnType<typeof spawn> | null = null;
  return {
    name: 'pdf-tools-plugin',
    configureServer(server) {
      // Start PHP server automatically if available
      const phpExe = os.platform() === 'win32' ? 'C:\\xampp\\php\\php.exe' : 'php';
      if (fs.existsSync('C:\\xampp\\php\\php.exe') || os.platform() !== 'win32') {
        phpProcess = spawn(phpExe, ['-S', 'localhost:8000', '-t', 'backend/public'], {
            stdio: 'ignore'
        });
        phpProcess.on('error', () => { /* ignore */ });
      }

      server.middlewares.use('/local-api/html-to-pdf', (req, res, next) => {
        if (req.method !== 'POST') return next();
        let body = '';
        req.on('data', chunk => { body += chunk.toString(); });
        req.on('end', async () => {
          let browser = null;
          try {
            const parsed = JSON.parse(body);
            const { html, format = 'A4', orientation = 'portrait' } = parsed;

            if (!html || typeof html !== 'string' || html.trim().length === 0) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'HTML content is required.' }));
              return;
            }

            browser = await puppeteer.launch({
              headless: true,
              args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-gpu',
              ],
            });

            const page = await browser.newPage();
            await page.setContent(html, { waitUntil: 'networkidle0', timeout: 30000 });
            await page.addStyleTag({
              content: `
                *, *::before, *::after { box-sizing: border-box; }
                body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
              `
            });

            const pdfBuffer = await page.pdf({
              format: format.toUpperCase(),
              landscape: orientation === 'landscape',
              printBackground: true,
              margin: { top: '10mm', right: '10mm', bottom: '10mm', left: '10mm' },
            });

            await browser.close();

            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/pdf');
            res.end(pdfBuffer);
          } catch (err: any) {
            console.error('[html-to-pdf] Error:', err?.message);
            if (browser) {
              try { await browser.close(); } catch {}
            }
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: err?.message || 'PDF conversion failed.' }));
          }
        });
      });

      server.middlewares.use('/local-api/lock-pdf', (req, res, next) => {
        if (req.method !== 'POST') return next();
        const pwd = decodeURIComponent((req.headers['x-pdf-password'] as string) || '');
        const chunks: Uint8Array[] = [];
        req.on('data', (chunk: any) => chunks.push(chunk));
        req.on('end', () => {
          const buffer = Buffer.concat(chunks);
          const tmpDir = os.tmpdir();
          const inPath = path.join(tmpDir, `in_${Date.now()}.pdf`);
          const outPath = path.join(tmpDir, `out_${Date.now()}.pdf`);
          fs.writeFileSync(inPath, buffer);

          const gsExe = os.platform() === 'win32' ? 'gswin64c' : 'gs';
          const escapedPwd = pwd.replace(/"/g, '\\"');
          const cmd = `${gsExe} -q -dNOPAUSE -dBATCH -dSAFER -sDEVICE=pdfwrite -sOwnerPassword="${escapedPwd}_owner" -sUserPassword="${escapedPwd}" -sOutputFile="${outPath}" -f "${inPath}"`;

          exec(cmd, (err, stdout, stderr) => {
            if (fs.existsSync(inPath)) fs.unlinkSync(inPath);
            if (err || !fs.existsSync(outPath) || fs.statSync(outPath).size === 0) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err ? err.message : 'Ghostscript failed' }));
              return;
            }
            const outBuffer = fs.readFileSync(outPath);
            fs.unlinkSync(outPath);
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/pdf');
            res.end(outBuffer);
          });
        });
      });

      server.middlewares.use('/local-api/unlock-pdf', (req, res, next) => {
        if (req.method !== 'POST') return next();
        const pwd = decodeURIComponent((req.headers['x-pdf-password'] as string) || '');
        const chunks: Uint8Array[] = [];
        req.on('data', (chunk: any) => chunks.push(chunk));
        req.on('end', () => {
          const buffer = Buffer.concat(chunks);
          const tmpDir = os.tmpdir();
          const inPath = path.join(tmpDir, `in_${Date.now()}.pdf`);
          const outPath = path.join(tmpDir, `out_${Date.now()}.pdf`);
          fs.writeFileSync(inPath, buffer);

          const gsExe = os.platform() === 'win32' ? 'gswin64c' : 'gs';
          const escapedPwd = pwd.replace(/"/g, '\\"');
          const cmd = `${gsExe} -q -dNOPAUSE -dBATCH -dSAFER -sDEVICE=pdfwrite -sPDFPassword="${escapedPwd}" -sOutputFile="${outPath}" -f "${inPath}"`;

          exec(cmd, (err, stdout, stderr) => {
            if (fs.existsSync(inPath)) fs.unlinkSync(inPath);
            if (err || !fs.existsSync(outPath) || fs.statSync(outPath).size === 0) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Incorrect password or Ghostscript error.' }));
              return;
            }
            const outBuffer = fs.readFileSync(outPath);
            fs.unlinkSync(outPath);
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/pdf');
            res.end(outBuffer);
          });
        });
      });
    },
    closeBundle() {
      if (phpProcess) {
        try { phpProcess.kill(); } catch {}
      }
    }
  }
}

export default defineConfig({
  server: {
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      }
    }
  },
  plugins: [
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
    pdfToolsPlugin(),
  ],
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },

  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ['**/*.svg', '**/*.csv'],
})
