async function testFullmetalEmbeds() {
  const embeds = [
    { name: "RubyStream", url: "https://rubystm.com/e/1tcn36y95s5f.html" },
    { name: "GD Mirror (gdmirrorbot 1)", url: "https://gdmirrorbot.nl/embed/chig9sq" },
    { name: "GD Mirror (gdmirrorbot 2)", url: "https://gdmirrorbot.nl/embed/x8je7qi" },
    { name: "GD Mirror (gdmirrorbot 3)", url: "https://gdmirrorbot.nl/embed/q51bwpj" },
    { name: "Cloudy (UPNS)", url: "https://cloudy.upns.one/#uqbxp1" },
    { name: "Vidmoly", url: "https://vidmoly.net/embed-h56tmkwru2xd.html" },
    { name: "Abyss", url: "https://abyssplayer.com/uMBlE-5UK" },
    { name: "AS-CDN", url: "https://as-cdn21.top/video/e9277b4c7ff99a69b9cc2a7083543612" },
    { name: "EmTurboVid", url: "https://emturbovid.com/t/69b2d17745c5c" }
  ];

  for (const item of embeds) {
    console.log("\n----------------------------------------------------");
    console.log(`SERVER: ${item.name}`);
    console.log(`URL: ${item.url}`);
    try {
      const res = await fetch(item.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Referer': 'https://toon-stream.site/'
        }
      });
      console.log(`HTTP Status: ${res.status}`);
      console.log(`Content-Type: ${res.headers.get('content-type')}`);
      const text = await res.text();
      console.log(`HTML Length: ${text.length}`);
      console.log(`Snippet (first 250 chars):`, text.slice(0, 250).replace(/\s+/g, ' '));

      // Check for X-Frame-Options or CSP frame-ancestors headers
      console.log(`X-Frame-Options: ${res.headers.get('x-frame-options')}`);
      console.log(`Content-Security-Policy: ${res.headers.get('content-security-policy')}`);
    } catch (err) {
      console.log(`Fetch Error: ${err.message}`);
    }
  }
}

testFullmetalEmbeds();
