import fs from 'node:fs';

async function runTests() {
  console.log('=== TEST 1: Default Factory Detail ===');
  const dFactory = await fetch('http://localhost:4000/api/weather/detail?id=factory:chennai').then(r => r.json());
  console.log(`Default Factory: ${dFactory.label} | Type: ${dFactory.type} | Temp: ${dFactory.current.temperature}°C | Lat/Lon: ${dFactory.lat}, ${dFactory.lon} | Time: ${dFactory.current.time}`);

  console.log('\n=== TEST 2: Districts Endpoint (Odisha) ===');
  const dDistricts = await fetch('http://localhost:4000/api/districts?state=odisha').then(r => r.json());
  console.log(`Odisha District Count: ${dDistricts.count} | Sample 3: ${dDistricts.districts.slice(0, 3).map(d => d.name).join(', ')}`);

  console.log('\n=== TEST 2b: District Weather Detail (Khordha, Odisha) ===');
  const dKhordha = await fetch('http://localhost:4000/api/weather/detail?id=district:odisha:khordha').then(r => r.json());
  console.log(`Khordha Detail: ${dKhordha.label} | Type: ${dKhordha.type} | Temp: ${dKhordha.current.temperature}°C | Lat/Lon: ${dKhordha.lat}, ${dKhordha.lon} | Trend30: ${dKhordha.trend30}`);

  console.log('\n=== TEST 3: Homonym Disambiguation Check ===');
  const homonyms = [
    { id: 'district:chhattisgarh:bilaspur', name: 'Bilaspur (Chhattisgarh)' },
    { id: 'district:himachal-pradesh:bilaspur', name: 'Bilaspur (Himachal Pradesh)' },
    { id: 'district:maharashtra:aurangabad', name: 'Aurangabad (Maharashtra)' },
    { id: 'district:bihar:aurangabad', name: 'Aurangabad (Bihar)' },
    { id: 'district:himachal-pradesh:hamirpur', name: 'Hamirpur (Himachal Pradesh)' },
    { id: 'district:uttar-pradesh:hamirpur', name: 'Hamirpur (Uttar Pradesh)' },
    { id: 'district:uttar-pradesh:pratapgarh', name: 'Pratapgarh (Uttar Pradesh)' },
    { id: 'district:rajasthan:pratapgarh', name: 'Pratapgarh (Rajasthan)' }
  ];
  for (const h of homonyms) {
    const res = await fetch('http://localhost:4000/api/weather/detail?id=' + h.id).then(r => r.json());
    console.log(` • ${h.name.padEnd(35)} -> Label: ${res.label.padEnd(38)} | Lat/Lon: [${res.lat}, ${res.lon}]`);
  }

  console.log('\n=== TEST 4: Spot-check 10 Random Districts from districts.json ===');
  const districtsData = JSON.parse(fs.readFileSync('data/districts.json', 'utf-8'));
  const allDistList = [];
  for (const [stSlug, stObj] of Object.entries(districtsData.states)) {
    for (const d of stObj.districts) {
      allDistList.push({ name: d.name, state: stObj.name, lat: d.lat, lon: d.lon, coordSource: d.coordSource });
    }
  }
  const sampleIndices = [15, 88, 172, 255, 330, 415, 510, 600, 690, 775];
  sampleIndices.forEach(idx => {
    const s = allDistList[idx % allDistList.length];
    console.log(` • ${s.name.padEnd(25)} (${s.state.padEnd(20)}) -> [${s.lat}, ${s.lon}] (source: ${s.coordSource})`);
  });

  console.log('\n=== TEST 6: Rapid Switch Test (10 requests) ===');
  const switchIds = [
    'factory:mumbai', 'state:kerala', 'district:kerala:kollam',
    'state:punjab', 'district:punjab:amritsar', 'state:rajasthan',
    'district:rajasthan:jaipur', 'ut:delhi', 'state:odisha', 'district:odisha:cuttack'
  ];
  const t0 = Date.now();
  const results = await Promise.all(switchIds.map(id => fetch('http://localhost:4000/api/weather/detail?id=' + id).then(r => r.json())));
  console.log(`Rapid switch completed in ${Date.now() - t0}ms for ${results.length} requests.`);
  console.log(`Final selection result: ${results[results.length - 1].label} -> ${results[results.length - 1].current.temperature}°C`);

  console.log('\n=== TEST 7: Failure & Validation Tests ===');
  const badIdRes = await fetch('http://localhost:4000/api/weather/detail?id=invalid:unknown:location');
  console.log(`Unknown ID HTTP status: ${badIdRes.status}`, await badIdRes.json());
  const badStateRes = await fetch('http://localhost:4000/api/districts?state=nonexistent-state');
  console.log(`Unknown State HTTP status: ${badStateRes.status}`, await badStateRes.json());

  console.log('\n=== TEST 8: Health Endpoint with Cache Stats ===');
  const health = await fetch('http://localhost:4000/api/health').then(r => r.json());
  console.log('Health stats:', JSON.stringify(health, null, 2));

  console.log('\n=== TEST 9: Vite Proxy to API Test ===');
  const viteProxy = await fetch('http://localhost:3000/api/districts?state=odisha').then(r => r.json());
  console.log(`Vite Proxy working: state ${viteProxy.stateName} has ${viteProxy.count} districts.`);
}

runTests().catch(err => console.error('Tests failed:', err));
