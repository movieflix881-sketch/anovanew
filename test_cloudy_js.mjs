async function testCloudyJS() {
  const jsUrl = "https://cloudy.upns.one/assets/index-Dmsf9J4t.js";
  const res = await fetch(jsUrl, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
  });
  const text = await res.text();
  console.log("JS Length:", text.length);
  
  // Search for iframe detection, window.top, sandbox, error, location
  const topMatches = [...text.matchAll(/top\s*!==\s*self|top\s*===\s*self|window\.top|parent\.|sandbox/gi)].map(m => m[0]);
  console.log("Anti-embed references:", topMatches.slice(0, 10));

  // Search for API endpoint where cloudy fetches video stream details
  const apiMatches = [...text.matchAll(/(?:\/api\/|https?:\/\/[^"'\s]+\/api\/)[^"'\s]+/gi)].map(m => m[0]);
  console.log("API endpoints:", apiMatches.slice(0, 10));
}

testCloudyJS();
