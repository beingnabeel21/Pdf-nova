<?php

namespace Backend\Tools\HtmlToPdf;

use App\Core\Request;
use App\Core\Response;

class HtmlToPdfController
{
    public function process(Request $request, Response $response)
    {
        // TODO: Implement logic using respective libraries
        $response->json(['success' => true, 'message' => 'Processed successfully', 'data' => []])->send();
    }
}
