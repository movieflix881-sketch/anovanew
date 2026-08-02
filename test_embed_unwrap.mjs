async function testToonStreamEmbeds(epUrl) {
  console.log("Testing ToonStream Episode Embed Extraction:", epUrl);
  const res = await fetch(epUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Referer': 'https://toon-stream.site/'
    }
  });
  const html = await res.text();

  // Extract option tabs (Server names and container IDs)
  const optionContainers = [...html.matchAll(/<div[^>]+id=["']options-(\d+)["'][^>]*>([\s\S]*?)<\/div>/gi)];
  console.log("Option containers found:", optionContainers.length);

  // Extract all iframe src and data-src
  const iframeMatches = [...html.matchAll(/<iframe[\s\S]*?(?:src|data-src)=["']([^"']+)["']/gi)];
  console.log("Iframe matches found:", iframeMatches.length);

  for (const m of iframeMatches) {
    let embedPath = m[1];
    if (embedPath.includes('youtube.com')) continue;
    if (embedPath.startsWith('/')) embedPath = 'https://toon-stream.site' + embedPath;
    console.log("\nFound ToonStream Embed URL:", embedPath);

    // Now fetch the internal /embed/ page to see what external video player iframe it contains!
    const eRes = await fetch(embedPath, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': epUrl
      }
    });
    console.log("Embed Page Status:", eRes.status);
    const eHtml = await eRes.text();
    console.log("Embed Page HTML Length:", eHtml.length);
    
    // Extract iframe inside this embed page
    const innerIframes = [...eHtml.matchAll(/<iframe[\s\S]*?(?:src|data-src)=["']([^"']+)["']/gi)].map(x => x[1]);
    console.log("Inner Iframes:", innerIframes);

    // Extract any video source or unpacked script
    const scripts = [...eHtml.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)].map(x => x[1]);
    for (const s of scripts) {
      if (s.includes('player') || s.includes('file') || s.includes('src') || s.includes('eval')) {
        console.log("  Script snippet:", s.trim().slice(0, 150));
      }
    }
  }
}

testToonStreamEmbeds("https://toon-stream.site/episode/one-piece-wano-arc-1x1/");
