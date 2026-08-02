async function testEmbedHelper2() {
  const sid = "cqf45wq";
  console.log(`=== CALLING /embedhelper2.php FOR sid: ${sid} ===`);

  const params = new URLSearchParams({
    'sid': sid,
    'UserFavSite': '',
    'currentDomain': '[]'
  });

  try {
    const res = await fetch("https://gdmirrorbot.nl/embedhelper2.php", {
      method: "POST",
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Content-Type': 'application/x-www-form-urlencoded',
        'Referer': `https://gdmirrorbot.nl/embed/${sid}`,
        'Origin': 'https://gdmirrorbot.nl'
      },
      body: params.toString()
    });

    console.log("Status:", res.status);
    const json = await res.json();
    console.log("JSON RESPONSE FROM /embedhelper2.php:");
    console.dir(json, { depth: null });
  } catch (e) {
    console.log("Error:", e.message);
  }
}

testEmbedHelper2();
