import fs from 'fs';

async function testLock() {
  const formData = new FormData();
  // Provide a dummy PDF
  const pdfBytes = Buffer.from("%PDF-1.4\n%âãÏÓ\n1 0 obj\n<</Type/Catalog/Pages 2 0 R>>\nendobj\n2 0 obj\n<</Type/Pages/Count 1/Kids[3 0 R]>>\nendobj\n3 0 obj\n<</Type/Page/MediaBox[0 0 612 792]/Parent 2 0 R/Resources<<>>/Contents 4 0 R>>\nendobj\n4 0 obj\n<</Length 0>>\nstream\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f\n0000000018 00000 n\n0000000067 00000 n\n0000000125 00000 n\n0000000216 00000 n\ntrailer\n<</Size 5/Root 1 0 R>>\nstartxref\n267\n%%EOF");
  formData.append('pdf', new Blob([pdfBytes], { type: 'application/pdf' }), 'dummy.pdf');
  formData.append('password', 'secret');

  try {
    const res = await fetch('http://localhost:8000/api/tools/lock-pdf', {
      method: 'POST',
      body: formData
    });
    console.log('Status:', res.status);
    const text = await res.text();
    console.log('Response:', text);
  } catch (err) {
    console.error('Fetch error:', err);
  }
}

testLock();
