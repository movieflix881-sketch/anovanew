async function testInterceptorLogic() {
  const testHosts = [
    { name: "RubyStream", url: "https://rubystm.com/e/1tcn36y95s5f.html" },
    { name: "GD Mirror (gdmirrorbot)", url: "https://gdmirrorbot.nl/embed/chig9sq" },
    { name: "Cloudy (UPNS)", url: "https://cloudy.upns.one/#uqbxp1" },
    { name: "Vidmoly", url: "https://vidmoly.net/embed-h56tmkwru2xd.html" },
    { name: "Abyss", url: "https://abyssplayer.com/uMBlE-5UK" },
    { name: "AS-CDN", url: "https://as-cdn21.top/video/e9277b4c7ff99a69b9cc2a7083543612" },
    { name: "EmTurboVid", url: "https://emturbovid.com/t/69b2d17745c5c" }
  ];

  for (const h of testHosts) {
    console.log(`\nTesting Host: ${h.name} (${h.url})`);
    try {
      const res = await fetch(h.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Referer': 'https://toon-stream.site/'
        }
      });
      console.log("  Status:", res.status);
      console.log("  X-Frame-Options:", res.headers.get('x-frame-options'));
      console.log("  Content-Security-Policy:", res.headers.get('content-security-policy'));
    } catch (e) {
      console.log("  Error:", e.message);
    }
  }
}

testInterceptorLogic();
