<?php

namespace Backend\Tools\ExcelToPdf;

use App\Core\Request;
use App\Core\Response;

class ExcelToPdfController
{
    public function process(Request $request, Response $response)
    {
        // TODO: Implement logic using respective libraries
        $response->json(['success' => true, 'message' => 'Processed successfully', 'data' => []])->send();
    }
}
