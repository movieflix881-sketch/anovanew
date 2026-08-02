async function inspectEpisodeHtml(epUrl) {
  console.log("Fetching episode page:", epUrl);
  const res = await fetch(epUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      'Accept': 'text/html',
      'Referer': 'https://toon-stream.site/'
    }
  });
  const html = await res.text();
  console.log("HTML Length:", html.length);

  // Look for player elements or lists
  console.log("\nSearching for 'player' or 'option' or 'server' or 'iframe':");
  const options = [...html.matchAll(/<li[^>]*>(.*?)<\/li>/gis)].map(m => m[0]).filter(b => b.includes('player') || b.includes('option') || b.includes('server') || b.includes('data-post') || b.includes('data-type') || b.includes('data-nume') || b.includes('data-id'));
  console.log("Found LI elements count:", options.length);
  if (options.length > 0) {
    console.log("Sample LI 1:", options[0]);
    console.log("Sample LI 2:", options[1]);
  } else {
    // Look for any elements with data-post or data-type or player
    const players = [...html.matchAll(/<[^>]+(?:data-post|data-id|data-type|data-nume|class=["'][^"']*player[^"']*["'])[^>]*>/gi)].map(m => m[0]);
    console.log("Found player tags count:", players.length);
    console.log("Sample player tags:", players.slice(0, 10));
  }

  // Look for iframe
  const iframes = [...html.matchAll(/<iframe[^>]*>/gi)].map(m => m[0]);
  console.log("Iframes found:", iframes);
}

inspectEpisodeHtml("https://toon-stream.site/episode/one-piece-wano-arc-1x1/");
