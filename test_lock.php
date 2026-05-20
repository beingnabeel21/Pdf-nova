<?php

require_once __DIR__ . '/backend/app/Services/GhostscriptService.php';

use App\Services\GhostscriptService;

$gs = new GhostscriptService();

$dummyPdf = sys_get_temp_dir() . '/dummy.pdf';
// create a minimal dummy pdf
file_put_contents($dummyPdf, "%PDF-1.4\n%âãÏÓ\n1 0 obj\n<</Type/Catalog/Pages 2 0 R>>\nendobj\n2 0 obj\n<</Type/Pages/Count 1/Kids[3 0 R]>>\nendobj\n3 0 obj\n<</Type/Page/MediaBox[0 0 612 792]/Parent 2 0 R/Resources<<>>/Contents 4 0 R>>\nendobj\n4 0 obj\n<</Length 0>>\nstream\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f\n0000000018 00000 n\n0000000067 00000 n\n0000000125 00000 n\n0000000216 00000 n\ntrailer\n<</Size 5/Root 1 0 R>>\nstartxref\n267\n%%EOF");

$res = $gs->lockPdf($dummyPdf, 'testpwd');
print_r($res);
