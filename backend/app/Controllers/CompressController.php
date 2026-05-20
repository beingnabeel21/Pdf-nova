<?php

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Services\GhostscriptService;

class CompressController
{
    private GhostscriptService $gs;

    public function __construct()
    {
        $this->gs = new GhostscriptService();
    }

    /**
     * POST /api/tools/compress-pdf
     *
     * Accepts:
     *   $_FILES['pdf']  — the uploaded PDF (multipart/form-data)
     *   $_POST['level'] — 'low' | 'medium' | 'high'  (optional, default 'medium')
     *
     * On success streams the compressed PDF binary directly.
     * On failure returns JSON { error: "..." }.
     */
    public function compress(Request $request, Response $response): void
    {
        // ── 1. Validate upload ───────────────────────────────────────────────
        if (empty($_FILES['pdf']) || $_FILES['pdf']['error'] !== UPLOAD_ERR_OK) {
            $uploadError = $_FILES['pdf']['error'] ?? 'no file';
            $response->json(['error' => 'No valid PDF uploaded. Upload error: ' . $uploadError], 400)->send();
            return;
        }

        $file  = $_FILES['pdf'];
        $level = in_array($request->input('level'), ['low', 'medium', 'high'], true)
                 ? $request->input('level')
                 : 'medium';

        // ── 2. Move to a safe temp path ─────────────────────────────────────
        $tmpInput = sys_get_temp_dir() . DIRECTORY_SEPARATOR
                  . 'upload_' . uniqid('', true) . '.pdf';

        if (!move_uploaded_file($file['tmp_name'], $tmpInput)) {
            $response->json(['error' => 'Failed to move uploaded file.'], 500)->send();
            return;
        }

        // ── 3. Compress ──────────────────────────────────────────────────────
        $result = $this->gs->compress($tmpInput, $level);

        // Clean up the upload temp file
        @unlink($tmpInput);

        if (!$result['success']) {
            $response->json([
                'error'        => $result['error'],
                'originalSize' => $result['originalSize'] ?? 0,
            ], 500)->send();
            return;
        }

        // ── 4. Stream the compressed PDF ────────────────────────────────────
        $outputPath     = $result['outputPath'];
        $compressedSize = $result['compressedSize'];
        $originalSize   = $result['originalSize'];
        $reduction      = $result['reduction'];

        // Build a clean filename
        $originalName   = pathinfo($file['name'], PATHINFO_FILENAME);
        $downloadName   = 'compressed_' . $originalName . '.pdf';

        if (!headers_sent()) {
            http_response_code(200);
            header('Content-Type: application/pdf');
            header('Content-Disposition: attachment; filename="' . addslashes($downloadName) . '"');
            header('Content-Length: ' . $compressedSize);
            // Expose compression stats so the JS frontend can read them
            header('X-Original-Size: '   . $originalSize);
            header('X-Compressed-Size: ' . $compressedSize);
            header('X-Reduction: '        . $reduction);
            // IMPORTANT: Must expose these headers explicitly so browsers allow JS to read them
            header('Access-Control-Expose-Headers: X-Original-Size, X-Compressed-Size, X-Reduction, Content-Disposition');
        }

        readfile($outputPath);
        @unlink($outputPath);
        exit;
    }

    /**
     * POST /api/tools/lock-pdf
     *
     * Accepts:
     *   $_FILES['pdf']  — the uploaded PDF
     *   $_POST['password'] — the password to lock the PDF with
     *
     * Streams locked PDF binary on success, or JSON error.
     */
    public function lock(Request $request, Response $response): void
    {
        if (empty($_FILES['pdf']) || $_FILES['pdf']['error'] !== UPLOAD_ERR_OK) {
            $response->json(['error' => 'No valid PDF uploaded.'], 400)->send();
            return;
        }

        $password = $request->input('password');
        if (empty($password)) {
            $response->json(['error' => 'Password is required to lock the PDF.'], 400)->send();
            return;
        }

        $file     = $_FILES['pdf'];
        $tmpInput = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'upload_lock_' . uniqid('', true) . '.pdf';

        if (!move_uploaded_file($file['tmp_name'], $tmpInput)) {
            $response->json(['error' => 'Failed to move uploaded file.'], 500)->send();
            return;
        }

        $result = $this->gs->lockPdf($tmpInput, $password);
        @unlink($tmpInput);

        if (!$result['success']) {
            $response->json(['error' => $result['error']], 500)->send();
            return;
        }

        $outputPath = $result['outputPath'];
        $fileSize   = filesize($outputPath);

        $originalName = pathinfo($file['name'], PATHINFO_FILENAME);
        $downloadName = 'locked_' . $originalName . '.pdf';

        if (!headers_sent()) {
            http_response_code(200);
            header('Content-Type: application/pdf');
            header('Content-Disposition: attachment; filename="' . addslashes($downloadName) . '"');
            header('Content-Length: ' . $fileSize);
        }

        readfile($outputPath);
        @unlink($outputPath);
        exit;
    }

    /**
     * POST /api/tools/unlock-pdf
     *
     * Accepts:
     *   $_FILES['pdf']  — the uploaded PDF
     *   $_POST['password'] — the password to unlock the PDF with
     *
     * Streams unlocked PDF binary on success, or JSON error.
     */
    public function unlock(Request $request, Response $response): void
    {
        if (empty($_FILES['pdf']) || $_FILES['pdf']['error'] !== UPLOAD_ERR_OK) {
            $response->json(['error' => 'No valid PDF uploaded.'], 400)->send();
            return;
        }

        $password = $request->input('password');
        if (empty($password)) {
            $response->json(['error' => 'Password is required to unlock the PDF.'], 400)->send();
            return;
        }

        $file     = $_FILES['pdf'];
        $tmpInput = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'upload_unlock_' . uniqid('', true) . '.pdf';

        if (!move_uploaded_file($file['tmp_name'], $tmpInput)) {
            $response->json(['error' => 'Failed to move uploaded file.'], 500)->send();
            return;
        }

        $result = $this->gs->unlockPdf($tmpInput, $password);
        @unlink($tmpInput);

        if (!$result['success']) {
            $response->json(['error' => $result['error']], 500)->send();
            return;
        }

        $outputPath = $result['outputPath'];
        $fileSize   = filesize($outputPath);

        $originalName = pathinfo($file['name'], PATHINFO_FILENAME);
        $downloadName = 'unlocked_' . $originalName . '.pdf';

        if (!headers_sent()) {
            http_response_code(200);
            header('Content-Type: application/pdf');
            header('Content-Disposition: attachment; filename="' . addslashes($downloadName) . '"');
            header('Content-Length: ' . $fileSize);
        }

        readfile($outputPath);
        @unlink($outputPath);
        exit;
    }

    /**
     * GET /api/tools/compress-pdf/check
     * Returns whether Ghostscript is available on the server.
     * Useful for the frontend to decide whether to use backend or fallback.
     */
    public function checkGhostscript(Request $request, Response $response): Response
    {
        $gsPath = $this->gs->findGhostscript();
        $gsVersion = null;

        if ($gsPath !== null) {
            // Get version string
            if (PHP_OS_FAMILY === 'Windows') {
                $vCmd = '"' . str_replace('"', '', $gsPath) . '" --version 2>&1';
            } else {
                $vCmd = escapeshellcmd($gsPath) . ' --version 2>&1';
            }
            $out = [];
            exec($vCmd, $out, $rc);
            $gsVersion = ($rc === 0 && !empty($out)) ? trim($out[0]) : 'found (version unknown)';
        }

        return $response->json([
            'available' => $gsPath !== null,
            'version'   => $gsVersion,
            'path'      => $gsPath,
            'os'        => PHP_OS_FAMILY,
            'exec_enabled' => function_exists('exec'),
            'temp_dir' => sys_get_temp_dir(),
            'is_writable_temp' => is_writable(sys_get_temp_dir()),
        ]);
    }
}
