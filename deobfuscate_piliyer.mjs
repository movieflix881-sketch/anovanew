import fs from 'fs';

async function deobfuscate() {
  const url = "https://gdmirrorbot.nl/assets/piliyerxnew.js";
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
  });
  const jsText = await res.text();

  // Also fetch embed HTML for script #4 which had obfuscated code
  const htmlRes = await fetch("https://gdmirrorbot.nl/embed/chig9sq", {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
  });
  const htmlText = await htmlRes.text();

  // We can execute script block #4 and piliyerxnew.js in a jsdom or node mock env to intercept fetch/XHR calls or extract getResponseData!
  console.log("Analyzing script functions in node environment...");
}

deobfuscate();
