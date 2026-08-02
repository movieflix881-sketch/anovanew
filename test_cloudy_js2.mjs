async function testCloudyJS2() {
  const jsUrl = "https://cloudy.upns.one/assets/index-CwoczUxv.js";
  const res = await fetch(jsUrl, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
  });
  const text = await res.text();
  console.log("JS Length:", text.length);
  
  // Search for API endpoints, video player init, hash handling
  const matches = [...text.matchAll(/https?:\/\/[^"'\s)]+/gi)].map(m => m[0]);
  console.log("URLs found in JS:", matches);

  const fetchCalls = [...text.matchAll(/fetch\s*\([^)]+\)/gi)].map(m => m[0]);
  console.log("Fetch calls in JS:", fetchCalls.slice(0, 10));

  // Check how it gets the video ID from URL hash or path
  const hashMatches = [...text.matchAll(/location\.hash|location\.pathname|hash\.slice/gi)].map(m => m[0]);
  console.log("Hash references:", hashMatches);
}

testCloudyJS2();
