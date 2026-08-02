const testUrls = [
  "https://toon-stream.site/series/one-piece-wano-arc",
  "https://toon-stream.site/series/solo-leveling",
  "https://toon-stream.site/series/fullmetal-alchemist-brotherhood",
  "https://toon-stream.site/series/frieren-beyond-journeys-end",
  "https://toon-stream.site/series/tokyo-ghoul-all"
];

async function testSeriesParsing(urlStr) {
  console.log("\n=======================================================");
  console.log("TESTING SERIES:", urlStr);
  console.log("=======================================================");

  const resUpstream = await fetch(urlStr, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Accept': 'text/html',
      'Referer': urlStr
    }
  });

  const html = await resUpstream.text();
  const origin = new URL(urlStr).origin;

  // Title extraction
  let seriesTitle = '';
  const titleMatch = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) || html.match(/<title[^>]*>([^<]+)<\/title>/i);
  if (titleMatch && titleMatch[1]) {
    seriesTitle = titleMatch[1].replace(/ - ToonStream.*$/i, '').replace(/Watch /i, '').trim();
  }
  console.log("Extracted Title:", seriesTitle);

  // Find season markers & episode links
  const episodeMap = new Map();

  const helperParseEpAndSeason = (url, contextSeason = 1, idx = 0) => {
    let seasonNum = contextSeason;
    let epNum = 0;
    let m = url.match(/(\d+)x(\d+)/i) || url.match(/s(\d+)e(\d+)/i) || url.match(/season[^\d]*(\d+)[^\d]*(?:episode|ep)[^\d]*(\d+)/i) || url.match(/s(\d+)[^\d]*ep(\d+)/i);
    if (m && m[1] && m[2]) {
      seasonNum = parseInt(m[1], 10);
      epNum = parseInt(m[2], 10);
    } else {
      m = url.match(/(?:episode|ep)[^\d]*(\d+)/i) || url.match(/[\/\-_](\d+)(?:[\/\-_.]|$)/);
      if (m && m[1]) {
        epNum = parseInt(m[1], 10);
      } else {
        epNum = idx + 1;
      }
    }
    return { seasonNum, epNum };
  };

  const addEpisodeUrl = (href, contextSeason = 1, defaultIdx = 0) => {
    if (!href || href.startsWith('#') || href.startsWith('javascript:')) return;
    const lower = href.toLowerCase();
    const isEp = lower.includes('/episode/') || lower.includes('/ep-') || lower.includes('-1x') || lower.includes('-2x') || lower.includes('-3x') || lower.includes('-4x') || lower.includes('/watch/') || lower.includes('/ep/');
    if (!isEp) return;

    let fullUrl = href.startsWith('/') ? origin + href : href;
    const cleanKey = fullUrl.split('?')[0].replace(/\/$/, '');
    if (episodeMap.has(cleanKey)) return;

    const { seasonNum, epNum } = helperParseEpAndSeason(fullUrl, contextSeason, defaultIdx);
    episodeMap.set(cleanKey, { seasonNumber: seasonNum, episodeNumber: epNum, url: fullUrl });
  };

  // Season markers
  const seasonMarkers = [];
  const markerRegex = /(?:id=["']season-(\d+)["']|data-season=["'](\d+)["']|data-tab=["'](?:season-?)?(\d+)["']|<div[^>]*id=["']season-(\d+)["']|<span[^>]*class=["'][^"']*se-t[^"']*["'][^>]*>[\s\S]*?Season\s*(\d+))/gi;
  let mMatch;
  while ((mMatch = markerRegex.exec(html)) !== null) {
    const sNumStr = mMatch[1] || mMatch[2] || mMatch[3] || mMatch[4] || mMatch[5];
    if (sNumStr) seasonMarkers.push({ seasonNumber: parseInt(sNumStr, 10), startIndex: mMatch.index });
  }
  seasonMarkers.sort((a, b) => a.startIndex - b.startIndex);

  if (seasonMarkers.length > 0) {
    for (let i = 0; i < seasonMarkers.length; i++) {
      const currentMarker = seasonMarkers[i];
      const nextIndex = (i + 1 < seasonMarkers.length) ? seasonMarkers[i + 1].startIndex : html.length;
      const seasonChunk = html.substring(currentMarker.startIndex, nextIndex);
      const hrefsInChunk = [...seasonChunk.matchAll(/href=["']([^"']+)["']/gi)].map(m => m[1]);
      hrefsInChunk.forEach((h, idx) => addEpisodeUrl(h, currentMarker.seasonNumber, idx));
    }
  } else {
    const hrefs = [...html.matchAll(/href=["']([^"']+)["']/gi)].map(m => m[1]);
    hrefs.forEach((h, i) => addEpisodeUrl(h, 1, i));
  }

  const episodes = Array.from(episodeMap.values());
  console.log(`Parsed ${episodes.length} episodes across seasons:`, [...new Set(episodes.map(e => e.seasonNumber))]);
  if (episodes.length > 0) {
    console.log("Sample Episode 1:", episodes[0]);
  }

  // Pick episode 1 and resolve ToonStream servers
  if (episodes.length > 0) {
    await testResolveToonstream(episodes[0].url);
  }
}

async function testResolveToonstream(epUrl) {
  console.log("\n  --- Resolving Episode Servers for:", epUrl, "---");
  const upstream = await fetch(epUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Referer': 'https://toon-stream.site/'
    }
  });

  if (!upstream.ok) {
    console.log("  Failed fetching episode page! Status:", upstream.status);
    return;
  }

  const html = await upstream.text();
  const targetOrigin = new URL(epUrl).origin;
  const availableServerObjs = [];
  const seenUrls = new Set();

  const addServerObj = (sUrl, rawName) => {
    let cleanUrl = sUrl.trim();
    if (cleanUrl.startsWith('/')) cleanUrl = targetOrigin + cleanUrl;
    if (!cleanUrl || seenUrls.has(cleanUrl) || cleanUrl.includes('youtube.com')) return;
    seenUrls.add(cleanUrl);
    availableServerObjs.push({ url: cleanUrl, rawName });
  };

  // 1. Extract Dooplay player options
  const fullOptionRegex = /<li[^>]*id=["']player-option-(\d+)["'][^>]*>(.*?)<\/li>/gis;
  let optMatch;
  const ajaxPromises = [];

  while ((optMatch = fullOptionRegex.exec(html)) !== null) {
    const fullTag = optMatch[0] || '';
    const optNum = optMatch[1];
    const block = optMatch[2] || '';
    const titleM = block.match(/<span[^>]*class=["'](?:title|server)["'][^>]*>([^<]+)<\/span>/i);
    const serverName = titleM ? titleM[1].trim() : `SERVER ${optNum}`;

    const urlM = fullTag.match(/(?:src|data-src|data-link)=["']([^"']+)["']/i) || block.match(/href=["']([^"']+)["']/i);
    if (urlM && urlM[1] && !urlM[1].includes('youtube.com') && !urlM[1].startsWith('javascript:')) {
      addServerObj(urlM[1], serverName);
    } else {
      const postIdM = fullTag.match(/data-post=["'](\d+)["']/i) || fullTag.match(/data-id=["'](\d+)["']/i) || html.match(/data-post=["'](\d+)["']/i);
      const typeM = fullTag.match(/data-type=["']([^"']+)["']/i);
      const numeM = fullTag.match(/data-nume=["']([^"']+)["']/i) || [null, optNum];

      if (postIdM && postIdM[1]) {
        const pId = postIdM[1];
        const pType = typeM ? typeM[1] : 'tv';
        const pNume = numeM && numeM[1] ? numeM[1] : optNum;
        const ajaxUrl = `${targetOrigin}/wp-admin/admin-ajax.php`;

        ajaxPromises.push((async () => {
          const bodyParams = new URLSearchParams();
          bodyParams.append('action', 'doo_player_dooplay');
          bodyParams.append('post', pId);
          bodyParams.append('type', pType);
          bodyParams.append('nume', pNume);

          try {
            const aRes = await fetch(ajaxUrl, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                'X-Requested-With': 'XMLHttpRequest',
                'Referer': epUrl,
                'User-Agent': 'Mozilla/5.0'
              },
              body: bodyParams.toString()
            });

            if (aRes.ok) {
              const resText = await aRes.text();
              let embedSrc = '';
              if (resText.trim().startsWith('{')) {
                try {
                  const parsed = JSON.parse(resText);
                  embedSrc = parsed.embed_url || parsed.url || parsed.embed || parsed.html;
                } catch (_) {}
              }
              if (!embedSrc) {
                const frameM = resText.match(/<iframe[^>]+(?:src|data-src)=["']([^"']+)["']/i) || resText.match(/(https?:\/\/[^\s"']+\/embed\/[^\s"']+)/i) || resText.match(/(https?:\/\/[^\s"']+)/i);
                if (frameM && frameM[1]) embedSrc = frameM[1];
              }
              if (embedSrc) addServerObj(embedSrc, serverName);
            }
          } catch (e) {
            console.log("    AJAX Error:", e.message);
          }
        })());
      }
    }
  }

  await Promise.all(ajaxPromises);

  console.log("  Extracted raw server objects:", availableServerObjs);

  // Unwrap internal ToonStream embeds
  for (const srv of availableServerObjs) {
    let finalUrl = srv.url;
    if (finalUrl.includes('toon-stream.site') || finalUrl.includes('toonstream')) {
      try {
        const uRes = await fetch(finalUrl, {
          headers: { 'User-Agent': 'Mozilla/5.0', 'Referer': epUrl }
        });
        if (uRes.ok) {
          const uHtml = await uRes.text();
          const frameM = uHtml.match(/<iframe[^>]+(?:src|data-src)=["']([^"']+)["']/i) || uHtml.match(/(https?:\/\/(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}\/[^\s"']+)/i);
          if (frameM && frameM[1] && !frameM[1].includes('youtube.com') && !frameM[1].includes('toon-stream')) {
            finalUrl = frameM[1].trim();
          }
        }
      } catch (e) {}
    }
    console.log(`    Server [${srv.rawName}]: ${srv.url}  ==> Final Unwrapped Embed: ${finalUrl}`);
    
    // Test the Final Unwrapped Embed URL with Proxy!
    await testEmbedProxy(finalUrl);
  }
}

async function testEmbedProxy(embedUrl) {
  try {
    const proxyUrl = "http://localhost:3000/api/embed-proxy?url=" + encodeURIComponent(embedUrl);
    const pRes = await fetch(proxyUrl, { headers: { "User-Agent": "Mozilla/5.0" } });
    console.log(`      Proxy Test [${embedUrl.slice(0, 45)}...]: Status ${pRes.status}, Content-Type: ${pRes.headers.get('content-type')}`);
  } catch (err) {
    console.log(`      Proxy Test Error:`, err.message);
  }
}

(async () => {
  for (const u of testUrls) {
    await testSeriesParsing(u);
  }
})();
