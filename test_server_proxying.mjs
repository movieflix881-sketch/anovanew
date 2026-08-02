async function testServerProxying() {
  const servers = [
    { name: "Ruby", url: "https://rubystm.com/e/3hklgq1uj9i6.html" },
    { name: "Cloudy (GD Mirror)", url: "https://cloudy.upns.one/#mh3z9z" },
    { name: "Vidmoly", url: "https://vidmoly.net/embed-vz1m7a4x988b.html" },
    { name: "Abyss", url: "https://abyssplayer.com/A1JwbC_8e" },
    { name: "AS-CDN", url: "https://as-cdn21.top/video/8757150decbd89b0f5442ca3db4d0e0e" },
    { name: "Strmup", url: "https://strmup.to/LqPhEZKgk3jda" },
    { name: "TurboVid", url: "https://emturbovid.com/t/69575eb54ea8e" }
  ];

  for (const s of servers) {
    console.log("\n==========================================");
    console.log(`Testing Server: ${s.name} (${s.url})`);
    try {
      const res = await fetch(s.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          'Referer': 'https://toon-stream.site/'
        }
      });
      console.log("Status:", res.status);
      console.log("Content-Type:", res.headers.get('content-type'));
      const text = await res.text();
      console.log("HTML length:", text.length);
      console.log("Snippet:", text.slice(0, 300));
      
      // Check for redirects, iframes, or video tags in response
      const iframes = [...text.matchAll(/<iframe[^>]+src=["']([^"']+)["']/gi)].map(m => m[1]);
      if (iframes.length > 0) console.log("  Contains nested iframes:", iframes);

      const videoSources = [...text.matchAll(/(?:file|src|url)["']?\s*:\s*["']([^"']+\.(?:m3u8|mp4)[^"']*)["']/gi)].map(m => m[1]);
      if (videoSources.length > 0) console.log("  Contains direct video sources:", videoSources);
    } catch (e) {
      console.log("FETCH ERROR:", e.message);
    }
  }
}

testServerProxying();
