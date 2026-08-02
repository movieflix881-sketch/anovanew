const searchQueries = ["Naruto", "One Piece", "Demon Slayer", "Attack on Titan", "Jujutsu Kaisen"];

async function searchToonStream(query) {
  const url = "https://toon-stream.site/?s=" + encodeURIComponent(query);
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  const html = await res.text();
  const matches = [...html.matchAll(/<a[^>]+href=["'](https?:\/\/toon-stream\.site\/(?:series|anime|movies|tvshows)\/[^"']+)["'][^>]*>(.*?)<\/a>/gi)];
  const results = [];
  const seen = new Set();
  for (const m of matches) {
    if (!seen.has(m[1]) && !m[1].includes("/season/")) {
      seen.add(m[1]);
      results.push({ url: m[1], title: m[2].replace(/<[^>]+>/g, "").trim() });
    }
  }
  return results;
}

(async () => {
  for (const q of searchQueries) {
    console.log("=== SEARCH:", q, "===");
    const res = await searchToonStream(q);
    console.log(res.slice(0, 3));
  }
})();
