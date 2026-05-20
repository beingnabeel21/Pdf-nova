import fs from 'fs';

async function testViteLock() {
  const fileBytes = fs.readFileSync('gs_test_in.pdf');
  try {
    const res = await fetch('http://localhost:5173/local-api/lock-pdf', {
      method: 'POST',
      headers: { 'x-pdf-password': encodeURIComponent('123') },
      body: fileBytes
    });
    console.log('Status', res.status);
    if (!res.ok) {
       console.log('Error:', await res.text());
    } else {
       const buf = await res.arrayBuffer();
       console.log('Success, response size:', buf.byteLength);
    }
  } catch (e) {
    console.error(e.message);
  }
}
testViteLock();
