<?php

namespace App\Services;

class PDFService
{
    public function extractText(string $filePath): string
    {
        if (!file_exists($filePath)) {
            throw new \Exception("File not found");
        }

        // Mock PDF parsing
        // In reality, use a library like smalot/pdfparser
        return "Simulated extracted text from PDF at $filePath.";
    }

    public function getPageCount(string $filePath): int
    {
        // Mock page count
        return rand(1, 50);
    }
}
