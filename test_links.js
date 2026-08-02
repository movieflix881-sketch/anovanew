async function testLinks() {
  const res = await fetch("https://toon-stream.site/home", { headers: { "User-Agent": "Mozilla/5.0" } });
  const html = await res.text();
  const matches = [...html.matchAll(/href=["'](https?:\/\/toon-stream\.site\/[^"']+|(?:\/[a-zA-Z0-9_-]+)+)["']/g)].map(m => m[1]);
  console.log("Found links:", matches.filter(m => !m.includes('.css') && !m.includes('.js') && !m.includes('.png')).slice(0, 40));
}

testLinks();
