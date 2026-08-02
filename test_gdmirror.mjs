async function inspectGdMirror() {
  const url = "https://gdmirrorbot.nl/embed/chig9sq";
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Referer': 'https://toon-stream.site/'
    }
  });
  const html = await res.text();
  console.log("Full HTML length:", html.length);
  
  // Find script tags
  const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
  scripts.forEach((s, idx) => {
    console.log(`\n--- SCRIPT ${idx + 1} (${s.length} chars) ---`);
    console.log(s.trim().slice(0, 500));
  });
}

inspectGdMirror();
