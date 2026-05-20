<?php

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;

class ToolController
{
    public function processPdf(Request $request, Response $response): Response
    {
        // Since we are mocking file uploads via JSON/Ajax for now
        $data = $request->all();

        if (empty($data['file_id']) && empty($_FILES)) {
            return $response->json(['error' => 'No file provided'], 400);
        }

        // Simulate PDF processing (e.g., text extraction, OCR)
        $pageCount = 12;
        $extractedText = "Sample extracted text from PDF...";

        return $response->json([
            'message' => 'PDF Processed Successfully',
            'data' => [
                'pages' => $pageCount,
                'preview' => substr($extractedText, 0, 50) . '...'
            ]
        ]);
    }
}
