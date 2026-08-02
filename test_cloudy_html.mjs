async function inspectCloudyHTML() {
  const res = await fetch("https://cloudy.upns.one/#mh3z9z", {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
  });
  const text = await res.text();
  console.log("HTML:", text);
}
inspectCloudyHTML();
