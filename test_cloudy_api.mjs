async function testCloudyApi() {
  const url = "https://cloudy.upns.one/api/v1/info?id=mh3z9z";
  console.log("Fetching Cloudy API:", url);
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      'Referer': 'https://cloudy.upns.one/'
    }
  });
  console.log("Status:", res.status);
  const text = await res.text();
  console.log("Response:", text);
}

testCloudyApi();
