async function decodePiliyer() {
  const url = "https://gdmirrorbot.nl/assets/piliyerxnew.js";
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
  });
  const jsText = await res.text();
  console.log("piliyerxnew.js length:", jsText.length);

  // Look for getResponseData or API calls or fetch/XHR in piliyerxnew.js
  const lines = jsText.split('\n');
  console.log(`Total lines: ${lines.length}`);

  // Let's print out the script or search for keywords
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l.includes('getResponseData') || l.includes('loadFirstAvailableVideo') || l.includes('fetch') || l.includes('XMLHttpRequest') || l.includes('sources') || l.includes('api') || l.includes('.php') || l.includes('iframe')) {
      console.log(`Line ${i + 1}:`, l.slice(0, 300));
    }
  }
}

decodePiliyer();
