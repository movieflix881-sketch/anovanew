async function searchToonStream(query) {
  const url = "https://toon-stream.site/home";
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    }
  });
  const html = await res.text();
  const matches = [...html.matchAll(/href=["'](https?:\/\/toon-stream\.site\/series\/[^"']+|\/series\/[^"']+)["']/gi)].map(m => m[1]);
  const unique = [...new Set(matches.map(m => m.startsWith('/') ? 'https://toon-stream.site' + m : m))];
  return unique.filter(u => u.toLowerCase().includes(query.toLowerCase().replace(/\s+/g, '-')));
}

async function inspectSeries(seriesUrl) {
  console.log("\n=======================================================");
  console.log("INSPECTING SERIES:", seriesUrl);
  console.log("=======================================================");

  const res = await fetch(seriesUrl, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
  });
  const html = await res.text();

  // Find episodes
  const epMatches = [...html.matchAll(/href=["'](https?:\/\/toon-stream\.site\/episode\/[^"']+|\/episode\/[^"']+)["']/gi)].map(m => m[1]);
  const uniqueEps = [...new Set(epMatches.map(m => m.startsWith('/') ? 'https://toon-stream.site' + m : m))];
  console.log(`Found ${uniqueEps.length} episodes for ${seriesUrl}`);

  if (uniqueEps.length > 0) {
    const firstEp = uniqueEps[0];
    console.log("Inspecting Episode 1:", firstEp);

    const epRes = await fetch(firstEp, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
    });
    const epHtml = await epRes.text();

    // Extract all embeds inside episode page
    const iframeSrcs = [...epHtml.matchAll(/<iframe[\s\S]*?(?:src|data-src)=["']([^"']+)["']/gi)].map(m => m[1]);
    console.log("Iframe sources in episode HTML:", iframeSrcs);

    // For each iframe src, unwrap internal /embed/
    for (const src of iframeSrcs) {
      if (src.includes('youtube.com')) continue;
      let fullEmbed = src.startsWith('/') ? 'https://toon-stream.site' + src : src;

      if (fullEmbed.includes('toon-stream.site/embed/')) {
        try {
          const uRes = await fetch(fullEmbed, {
            headers: { 'User-Agent': 'Mozilla/5.0', 'Referer': firstEp }
          });
          const uHtml = await uRes.text();
          const innerIframe = uHtml.match(/<iframe[\s\S]*?(?:src|data-src)=["']([^"']+)["']/i);
          const unwrapped = innerIframe ? innerIframe[1] : 'NONE';
          console.log(`  ToonStream Embed Wrapper [${fullEmbed.split('/').pop()}] ===> Real Embed URL: ${unwrapped}`);
        } catch (e) {
          console.log(`  Error unwrapping ${fullEmbed}:`, e.message);
        }
      } else {
        console.log(`  Direct Embed URL: ${fullEmbed}`);
      }
    }
  }
}

(async () => {
  const animeQueries = ["one-piece", "solo-leveling", "fullmetal-alchemist", "frieren", "tokyo-ghoul"];
  for (const q of animeQueries) {
    const found = await searchToonStream(q);
    if (found.length > 0) {
      await inspectSeries(found[0]);
    } else {
      console.log(`No series link found for query slug: ${q}`);
    }
  }
})();
