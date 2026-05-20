<?php

namespace App\Services;

class AIService
{
    // This would wrap an API client like OpenAI's
    private string $apiKey;

    public function __construct()
    {
        $this->apiKey = getenv('OPENAI_API_KEY') ?: 'mock-key';
    }

    public function analyzeText(string $text): array
    {
        // Mocking an AI call
        sleep(1); // Simulate network latency

        return [
            'summary' => 'Mock AI Summary of: ' . substr($text, 0, 50) . '...',
            'word_count' => str_word_count($text),
            'sentiment' => 'neutral'
        ];
    }
}
