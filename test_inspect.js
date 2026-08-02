async function inspectPage(url) {
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" } });
  const html = await res.text();
  const links = [...html.matchAll(/href=["']([^"']+)["']/g)].map(m => m[1]);
  console.log("All links count:", links.length);
  console.log("Sample 20 links:", links.filter(l => !l.endsWith('.css') && !l.endsWith('.js') && !l.endsWith('.png')).slice(0, 30));
}

inspectPage("https://toon-stream.site/?s=Naruto");
