import fs from 'fs';

async function testDeobf2() {
  const htmlRes = await fetch("https://gdmirrorbot.nl/embed/chig9sq", {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Referer': 'https://toon-stream.site/'
    }
  });
  const html = await htmlRes.text();

  const script4Match = html.match(/<script>([\s\S]*?function getResponseData[\s\S]*?|\(function\(_0x5c4383[\s\S]*?)<\/script>/gi);
  console.log("Found matches count:", script4Match?.length);

  // Let's print out all script contents in full to inspect
  const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
  scripts.forEach((s, idx) => {
    console.log(`\n=================== SCRIPT #${idx + 1} ===================`);
    console.log(s);
  });
}

testDeobf2();
