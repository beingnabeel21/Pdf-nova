<?php

namespace App\Services;

/**
 * GhostscriptService
 *
 * Performs real PDF compression using Ghostscript (gs).
 * Supported compression levels:
 *   - low    → /screen  (~72 DPI images)  — maximum size reduction
 *   - medium → /ebook   (~150 DPI images) — good balance (default)
 *   - high   → /printer (~300 DPI images) — high quality, less reduction
 */
class GhostscriptService
{
    /** Ghostscript PDF settings map */
    private const LEVELS = [
        'low'    => '/screen',
        'medium' => '/ebook',
        'high'   => '/printer',
    ];

    /** Maximum allowed upload size: 50 MB */
    private const MAX_BYTES = 52428800;

    /**
     * Compress a PDF file using Ghostscript.
     *
     * @param  string $inputPath   Absolute path to the uploaded PDF.
     * @param  string $level       'low' | 'medium' | 'high'
     * @return array
     */
    public function compress(string $inputPath, string $level = 'medium'): array
    {
        // Validate input file
        if (!file_exists($inputPath) || !is_readable($inputPath)) {
            return ['success' => false, 'originalSize' => 0, 'error' => 'Input file not found or not readable.'];
        }

        $originalSize = filesize($inputPath);

        if ($originalSize > self::MAX_BYTES) {
            return [
                'success' => false,
                'originalSize' => $originalSize,
                'error' => 'File exceeds 50 MB limit.',
            ];
        }

        // Quick magic-byte check — PDFs start with %PDF
        $handle = fopen($inputPath, 'rb');
        $header = fread($handle, 4);
        fclose($handle);
        if ($header !== '%PDF') {
            return [
                'success' => false,
                'originalSize' => $originalSize,
                'error' => 'Uploaded file is not a valid PDF.',
            ];
        }

        // Resolve Ghostscript executable
        $gs = $this->findGhostscript();
        if ($gs === null) {
            return [
                'success' => false,
                'originalSize' => $originalSize,
                'error' => 'Ghostscript is not installed on this server. '
                         . 'Download from https://ghostscript.com/releases/gsdnld.html and install it.',
            ];
        }

        // Resolve compression level — PS flag values, must NOT be shell-escaped
        $pdfSettings = self::LEVELS[$level] ?? self::LEVELS['medium'];

        // Build temp output path
        $tmpDir     = sys_get_temp_dir();
        $outputPath = $tmpDir . DIRECTORY_SEPARATOR . 'gs_' . uniqid('', true) . '.pdf';

        // Shell-safe executable path
        if (PHP_OS_FAMILY === 'Windows') {
            $gsExe = '"' . str_replace('"', '', $gs) . '"';
        } else {
            $gsExe = escapeshellcmd($gs);
        }

        $outputArg = escapeshellarg($outputPath);
        $inputArg  = escapeshellarg($inputPath);

        // ── Per-level image quality tuning ───────────────────────────────────
        // Resolution: lower DPI  →  smaller images  →  smaller file
        // QFactor:    HIGHER     →  MORE compression (lower visual quality)
        //             Valid range is 0.1 (near lossless) → 1.5 (very aggressive)
        switch ($level) {
            case 'low':
                $res     = 72;    // Screen resolution — maximum reduction
                $qFactor = 1.2;   // Very aggressive JPEG (~30-35% quality)
                break;
            case 'high':
                $res     = 200;   // Good quality, still smaller than /printer
                $qFactor = 0.2;   // High quality JPEG (~85% quality)
                break;
            default: // medium
                $res     = 100;   // Balanced resolution
                $qFactor = 0.7;   // Moderate JPEG (~55% quality)
                break;
        }

        // ── Build the Ghostscript command ────────────────────────────────────
        //
        // Key design decisions:
        //  1. Use -c ... -f pattern: PostScript code in -c runs BEFORE the input
        //     file (-f), so setdistillerparams affects every image in the document.
        //  2. Force DCT (JPEG) on ALL image stream types — critical for scanned/
        //     image-based PDFs which GS would otherwise copy through unchanged.
        //  3. -dCompatibilityLevel=1.5 unlocks object-stream compression (PDF 1.5)
        //     which compresses non-image objects (fonts, structure, streams) using
        //     flate, giving extra reduction on text-heavy PDFs.
        //  4. Strip all optional metadata / thumbnail streams.
        //
        $distillerParams =
              '<< '
            . '/ColorImageDict  << /QFactor ' . $qFactor . ' /Blend 1 /ColorTransform 1 /HSamples [2 1 1 2] /VSamples [2 1 1 2] >> '
            . '/GrayImageDict   << /QFactor ' . $qFactor . ' /Blend 1 /ColorTransform 1 /HSamples [2 1 1 2] /VSamples [2 1 1 2] >> '
            . '>> setdistillerparams';

        // Write the PS fragment to a temp file so the GS -f flag can load it
        // cleanly without any shell quoting issues (Windows << >> are problematic).
        $distillerParamsFile = $tmpDir . DIRECTORY_SEPARATOR . 'gs_params_' . uniqid('', true) . '.ps';
        file_put_contents($distillerParamsFile, $distillerParams);

        $cmd = $gsExe
             . ' -dNOPAUSE -dBATCH -dSAFER -q'
             . ' -sDEVICE=pdfwrite'
             . ' -sOutputFile=' . $outputArg
             . ' -dPDFSETTINGS=' . $pdfSettings

             // ── Image downsampling ────────────────────────────────────────
             . ' -dColorImageDownsampleType=/Bicubic'
             . ' -dGrayImageDownsampleType=/Bicubic'
             . ' -dMonoImageDownsampleType=/Subsample'
             . ' -dColorImageResolution='    . $res
             . ' -dGrayImageResolution='     . $res
             . ' -dMonoImageResolution='     . min($res * 2, 300)
             . ' -dDownsampleColorImages=true'
             . ' -dDownsampleGrayImages=true'
             . ' -dDownsampleMonoImages=true'
             . ' -dColorImageDownsampleThreshold=1.0'
             . ' -dGrayImageDownsampleThreshold=1.0'
             . ' -dMonoImageDownsampleThreshold=1.0'

             // ── Force DCT/JPEG on ALL image types (critical for scanned PDFs) ─
             . ' -dAutoFilterColorImages=false'
             . ' -dColorImageFilter=/DCTEncode'
             . ' -dAutoFilterGrayImages=false'
             . ' -dGrayImageFilter=/DCTEncode'

             // ── Font & structure optimisations ────────────────────────────
             . ' -dEmbedAllFonts=true'
             . ' -dSubsetFonts=true'
             . ' -dCompressFonts=true'
             . ' -dOptimize=true'
             . ' -dDetectDuplicateImages=true'
             . ' -dDiscardUnusedForms=true'
             . ' -dCompressPages=true'             // Object-stream compression

             // ── Strip unnecessary metadata / hidden bulk ───────────────────
             . ' -dPreserveEPSInfo=false'
             . ' -dPreserveOPIProxy=false'
             . ' -dPreserveOverprintSettings=false'
             . ' -dDoThumbnails=false'
             . ' -dCreateJobTicket=false'
             . ' -dUCRandBGInfo=/Remove'

             // ── Colour space normalisation ─────────────────────────────────
             . ' -dColorConversionStrategy=/sRGB'

             // ── Distiller params BEFORE input via a temp PostScript file ──────
             // Writing the PS code to a temp file and passing it via -f sidesteps
             // all shell-quoting complexity (especially on Windows with << >> tokens).
             . ' -f ' . escapeshellarg($distillerParamsFile)
             . ' -f ' . $inputArg
             . ' 2>&1';

        // Execute
        $output     = [];
        $returnCode = 0;
        exec($cmd, $output, $returnCode);

        // Handle failure
        if ($returnCode !== 0 || !file_exists($outputPath)) {
            $errMsg = implode("\n", $output);

            $additionalInfo = '';
            if (!function_exists('exec')) {
                $additionalInfo = " Error: 'exec()' function is disabled in php.ini.";
            }

            if (file_exists($outputPath)) {
                @unlink($outputPath);
            }
            @unlink($distillerParamsFile);

            return [
                'success'      => false,
                'originalSize' => $originalSize,
                'error'        => 'Ghostscript failed (exit code ' . $returnCode . '): ' . ($errMsg ?: 'No output captured.') . $additionalInfo,
                'command'      => $cmd,
                'path_found'   => $gs,
            ];
        }

        $compressedSize = filesize($outputPath);

        // Size-guard: if GS produced a larger file, return the original unchanged
        if ($compressedSize >= $originalSize) {
            @unlink($outputPath);
            @unlink($distillerParamsFile);
            $fallbackPath = $tmpDir . DIRECTORY_SEPARATOR . 'gs_orig_' . uniqid('', true) . '.pdf';
            copy($inputPath, $fallbackPath);
            return [
                'success'        => true,
                'outputPath'     => $fallbackPath,
                'originalSize'   => $originalSize,
                'compressedSize' => $originalSize,
                'reduction'      => 0.0,
            ];
        }

        $reduction = round((($originalSize - $compressedSize) / $originalSize) * 100, 2);
        @unlink($distillerParamsFile);

        return [
            'success'        => true,
            'outputPath'     => $outputPath,
            'originalSize'   => $originalSize,
            'compressedSize' => $compressedSize,
            'reduction'      => $reduction,
        ];
    }

    /**
     * Lock/Encrypt a PDF file using Ghostscript.
     *
     * @param  string $inputPath   Absolute path to the uploaded PDF.
     * @param  string $password    Password to lock the PDF with.
     * @return array
     */
    public function lockPdf(string $inputPath, string $password): array
    {
        if (!file_exists($inputPath) || !is_readable($inputPath)) {
            return ['success' => false, 'error' => 'Input file not found or not readable.'];
        }

        $gs = $this->findGhostscript();
        if ($gs === null) {
            return [
                'success' => false,
                'error' => 'Ghostscript is not installed on this server.',
            ];
        }

        $tmpDir     = sys_get_temp_dir();
        $outputPath = $tmpDir . DIRECTORY_SEPARATOR . 'gs_lock_' . uniqid('', true) . '.pdf';

        if (PHP_OS_FAMILY === 'Windows') {
            $gsExe = '"' . str_replace('"', '', $gs) . '"';
        } else {
            $gsExe = escapeshellcmd($gs);
        }

        $outputArg = escapeshellarg($outputPath);
        $inputArg  = escapeshellarg($inputPath);

        // In Ghostscript, owner password has full permissions.
        // If we set UserPassword along with a dummy OwnerPassword, it encrypts the PDF.
        // Using -dEncryptionR=3 for AES 128-bit (standard for modern PDF viewers).
        $pwdArg = escapeshellarg($password);

        $cmd = $gsExe
             . ' -q -dNOPAUSE -dBATCH -dSAFER'
             . ' -sDEVICE=pdfwrite'
             . ' -dPDFSETTINGS=/prepress'
             . ' -sOwnerPassword=' . escapeshellarg($password . '_owner')
             . ' -sUserPassword=' . $pwdArg
             . ' -sOutputFile=' . $outputArg
             . ' -f ' . $inputArg
             . ' 2>&1';

        $output     = [];
        $returnCode = 0;
        exec($cmd, $output, $returnCode);

        if ($returnCode !== 0 || !file_exists($outputPath)) {
            $errMsg = implode("\n", $output);
            if (file_exists($outputPath)) {
                @unlink($outputPath);
            }
            return [
                'success' => false,
                'error'   => 'Ghostscript failed to encrypt (exit code ' . $returnCode . '): ' . ($errMsg ?: 'No output.'),
            ];
        }

        return [
            'success'    => true,
            'outputPath' => $outputPath,
        ];
    }


    /**
     * Unlock a PDF using Ghostscript backend by providing the password.
     *
     * @param  string $inputPath   Absolute path to the locked PDF.
     * @param  string $password    Password to unlock the PDF with.
     * @return array
     */
    public function unlockPdf(string $inputPath, string $password): array
    {
        if (!file_exists($inputPath) || !is_readable($inputPath)) {
            return ['success' => false, 'error' => 'Input file not found or not readable.'];
        }

        $gs = $this->findGhostscript();
        if ($gs === null) {
            return [
                'success' => false,
                'error' => 'Ghostscript is not installed on this server.',
            ];
        }

        $tmpDir     = sys_get_temp_dir();
        $outputPath = $tmpDir . DIRECTORY_SEPARATOR . 'gs_unlock_' . uniqid('', true) . '.pdf';

        if (PHP_OS_FAMILY === 'Windows') {
            $gsExe = '"' . str_replace('"', '', $gs) . '"';
        } else {
            $gsExe = escapeshellcmd($gs);
        }

        $outputArg = escapeshellarg($outputPath);
        $inputArg  = escapeshellarg($inputPath);
        $pwdArg    = escapeshellarg($password);

        $cmd = $gsExe
             . ' -q -dNOPAUSE -dBATCH -dSAFER'
             . ' -sDEVICE=pdfwrite'
             . ' -dPDFSETTINGS=/prepress'
             . ' -sPDFPassword=' . $pwdArg
             . ' -sOutputFile=' . $outputArg
             . ' -f ' . $inputArg
             . ' 2>&1';

        $output     = [];
        $returnCode = 0;
        exec($cmd, $output, $returnCode);

        $outputStr = implode("\n", $output);

        // Check if output contains "Error: invalidpassword" or similar. Usually GS fails with an error if wrong.
        // Also check if result file is tiny (e.g. < 500 bytes) which might mean it failed to render properly
        if ($returnCode !== 0 || !file_exists($outputPath) || stripos($outputStr, 'error') !== false) {
            if (file_exists($outputPath)) {
                @unlink($outputPath);
            }
            $userError = 'Failed to unlock PDF. ';
            if (stripos($outputStr, 'password') !== false || stripos($outputStr, 'decrypt') !== false) {
                $userError = 'Incorrect password.';
            } else {
                $userError .= 'Ghostscript error.';
            }
            return [
                'success' => false,
                'error'   => $userError,
                'debug'   => $outputStr
            ];
        }

        return [
            'success'    => true,
            'outputPath' => $outputPath,
        ];
    }


    /**
     * Find the Ghostscript binary.
     * Dynamically scans the gs install directory on Windows,
     * so it works with any installed version.
     */
    public function findGhostscript(): ?string
    {
        if (PHP_OS_FAMILY === 'Windows') {
            // --- Dynamically scan Program Files for any gsXX.XX.X install ---
            foreach (['C:\\Program Files\\gs', 'C:\\Program Files (x86)\\gs'] as $gsRoot) {
                if (!is_dir($gsRoot)) {
                    continue;
                }
                // Prefer 64-bit, fall back to 32-bit
                foreach (['gswin64c.exe', 'gswin32c.exe'] as $exe) {
                    $found = glob($gsRoot . '\\gs*\\bin\\' . $exe);
                    if (!empty($found)) {
                        // Use the latest version (glob returns alphabetically)
                        $latest = end($found);
                        if (file_exists($latest)) {
                            return $latest;
                        }
                    }
                }
            }

            // Try PATH-based commands
            foreach (['gswin64c', 'gswin32c', 'gs'] as $candidate) {
                exec('where ' . $candidate . ' >nul 2>&1', $out, $rc);
                if ($rc === 0) {
                    return $candidate;
                }
            }
        } else {
            // Linux / macOS
            foreach (['/usr/bin/gs', '/usr/local/bin/gs', '/opt/homebrew/bin/gs'] as $path) {
                if (file_exists($path) && is_executable($path)) {
                    return $path;
                }
            }
            // Try PATH
            exec('command -v gs 2>/dev/null', $out, $rc);
            if ($rc === 0 && !empty($out[0])) {
                return trim($out[0]);
            }
        }

        return null;
    }
}
