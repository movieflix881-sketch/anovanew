async function inspectHome() {
  const res = await fetch("https://toon-stream.site/home", { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" } });
  const html = await res.text();
  console.log("HTML length:", html.length);
  console.log("Snippet:", html.slice(0, 1000));
}

inspectHome();
