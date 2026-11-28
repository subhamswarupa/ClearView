// @ts-check
/**
 * scripts/build-districts.mjs
 * 
 * Source: Official Government of India Local Government Directory (LGD) / 
 *         Curated Indian States & Districts Dataset (KTBsomen/Indian-state-district-json)
 * Date: 2026-11-28
 *
 * Generates data/districts.json with coordinates resolved via Open-Meteo Geocoding API.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const CACHE_DIR = path.join(__dirname, '.cache');
if (!fs.existsSync(CACHE_DIR)) fs.mkdirSync(CACHE_DIR, { recursive: true });

const DATA_DIR = path.join(ROOT_DIR, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const SOURCE_DATA_URL = 'https://raw.githubusercontent.com/KTBsomen/Indian-state-district-json/main/india-states-districts-latest.json';
const OVERRIDES_FILE = path.join(DATA_DIR, 'districts.overrides.json');
const OUTPUT_FILE = path.join(DATA_DIR, 'districts.json');

// Map dataset state names to our standardized slugs in config/locations.js
const STATE_NAME_TO_SLUG = {
  'Andaman and Nicobar Islands': 'andaman-nicobar',
  'Andhra Pradesh': 'andhra-pradesh',
  'Arunachal Pradesh': 'arunachal-pradesh',
  'Assam': 'assam',
  'Bihar': 'bihar',
  'Chandigarh': 'chandigarh',
  'Chhattisgarh': 'chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu': 'dadra-nagar-haveli',
  'Delhi': 'delhi',
  'Goa': 'goa',
  'Gujarat': 'gujarat',
  'Haryana': 'haryana',
  'Himachal Pradesh': 'himachal-pradesh',
  'Jammu and Kashmir': 'jammu-kashmir',
  'Jharkhand': 'jharkhand',
  'Karnataka': 'karnataka',
  'Kerala': 'kerala',
  'Ladakh': 'ladakh',
  'Lakshadweep': 'lakshadweep',
  'Madhya Pradesh': 'madhya-pradesh',
  'Maharashtra': 'maharashtra',
  'Manipur': 'manipur',
  'Meghalaya': 'meghalaya',
  'Mizoram': 'mizoram',
  'Nagaland': 'nagaland',
  'Odisha': 'odisha',
  'Puducherry': 'puducherry',
  'Punjab': 'punjab',
  'Rajasthan': 'rajasthan',
  'Sikkim': 'sikkim',
  'Tamil Nadu': 'tamil-nadu',
  'Telangana': 'telangana',
  'Tripura': 'tripura',
  'Uttar Pradesh': 'uttar-pradesh',
  'Uttarakhand': 'uttarakhand',
  'West Bengal': 'west-bengal'
};

// Aliases for admin1 matching
const STATE_ALIASES = {
  'odisha': ['odisha', 'orissa'],
  'puducherry': ['puducherry', 'pondicherry'],
  'delhi': ['delhi', 'nct of delhi', 'national capital territory of delhi'],
  'uttarakhand': ['uttarakhand', 'uttaranchal'],
  'jammu-kashmir': ['jammu and kashmir', 'jammu & kashmir', 'jammu kashmir'],
  'andaman-nicobar': ['andaman and nicobar islands', 'andaman and nicobar', 'andaman & nicobar', 'andaman'],
  'dadra-nagar-haveli': ['dadra and nagar haveli and daman and diu', 'dadra and nagar haveli', 'daman and diu', 'daman & diu']
};

// Known District Headquarters and Alternate Names mapping (for Geonames matching)
const DISTRICT_HQ_ALIASES = {
  // Odisha
  'odisha:gajapati': 'Paralakhemundi',
  'odisha:kandhamal': 'Phulbani',
  'odisha:malkangiri': 'Malakanagiri',
  'odisha:sundargarh': 'Sundergarh',
  'odisha:boudh': 'Baudh',
  'odisha:subarnapur': 'Sonepur',
  'odisha:kendujhar': 'Keonjhar',
  'odisha:mayurbhanj': 'Baripada',
  // Andhra Pradesh
  'andhra-pradesh:alluri-sitharama-raju': 'Paderu',
  'andhra-pradesh:anakapalli': 'Anakapalle',
  'andhra-pradesh:ananthapuramu': 'Anantapur',
  'andhra-pradesh:annamayya': 'Rayachoti',
  'andhra-pradesh:bapatla': 'Bapatla',
  'andhra-pradesh:dr-b-r-ambedkar-konaseema': 'Amalapuram',
  'andhra-pradesh:east-godavari': 'Rajahmundry',
  'andhra-pradesh:eluru': 'Eluru',
  'andhra-pradesh:kakinada': 'Kakinada',
  'andhra-pradesh:ntr': 'Vijayawada',
  'andhra-pradesh:palnadu': 'Narasaraopet',
  'andhra-pradesh:parvathipuram-manyam': 'Parvathipuram',
  'andhra-pradesh:sri-potti-sriramulu-nellore': 'Nellore',
  'andhra-pradesh:sri-sathya-sai': 'Puttaparthi',
  'andhra-pradesh:tirupati': 'Tirupati',
  'andhra-pradesh:west-godavari': 'Bhimavaram',
  'andhra-pradesh:ysr': 'Kadapa',
  // Andaman & Nicobar
  'andaman-nicobar:nicobars': 'Nicobar Islands',
  'andaman-nicobar:north-and-middle-andaman': 'Mayabunder',
  'andaman-nicobar:south-andamans': 'Port Blair',
  // Assam
  'assam:cachar': 'Silchar',
  'assam:kamrup': 'Amingaon',
  'assam:kamrup-metro': 'Guwahati',
  'assam:karbi-anglong': 'Diphu',
  'assam:west-karbi-anglong': 'Hamren',
  'assam:dima-hasao': 'Haflong',
  'assam:south-salmara-mancachar': 'Hatsingimari',
  'assam:charaideo': 'Sonari',
  'assam:chirang': 'Kajalgaon',
  'assam:baksa': 'Mushalpur',
  'assam:bajali': 'Pathsala',
  'assam:marigaon': 'Morigaon',
  'assam:sivasagar': 'Sibsagar',
  'assam:sribhumi': 'Karimganj',
  // Delhi
  'delhi:central': 'Daryaganj',
  'delhi:central-north': 'Civil Lines',
  'delhi:east': 'Preet Vihar',
  'delhi:new-delhi': 'New Delhi',
  'delhi:north': 'Narela',
  'delhi:north-east': 'Seelampur',
  'delhi:north-west': 'Kanjhawala',
  'delhi:shahdara': 'Shahdara',
  'delhi:south': 'Saket',
  'delhi:south-east': 'Defence Colony',
  'delhi:south-west': 'Dwarka',
  'delhi:west': 'Rajouri Garden',
  'delhi:headquarters': 'Delhi',
  // Dadra & Nagar Haveli
  'dadra-nagar-haveli:dadra-and-nagar-haveli': 'Silvassa',
  'dadra-nagar-haveli:daman': 'Daman',
  'dadra-nagar-haveli:diu': 'Diu',
  // Himachal Pradesh
  'himachal-pradesh:lahul-and-spiti': 'Keylong',
  // Jammu & Kashmir
  'jammu-kashmir:shopian': 'Shupiyan',
  // Ladakh
  'ladakh:leh': 'Leh',
  'ladakh:kargil': 'Kargil',
  // Lakshadweep
  'lakshadweep:lakshadweep': 'Kavaratti',
  // West Bengal
  'west-bengal:paschim-medinipur': 'Midnapore',
  'west-bengal:purba-medinipur': 'Tamluk',
  'west-bengal:paschim-bardhaman': 'Asansol',
  'west-bengal:purba-bardhaman': 'Bardhaman',
  'west-bengal:south-24-parganas': 'Alipore',
  'west-bengal:north-24-parganas': 'Barasat',
  'west-bengal:jhargram': 'Jhargram',
  'west-bengal:kalimpong': 'Kalimpong',
  // Bihar
  'bihar:kaimur-bhabua': 'Bhabua',
  'bihar:purnia': 'Purnea',
  'bihar:purba-champaran': 'Motihari',
  'bihar:paschim-champaran': 'Bettiah',
  // Chhattisgarh
  'chhattisgarh:dantewada': 'Dantewada',
  'chhattisgarh:kanker': 'Kanker',
  'chhattisgarh:koriya': 'Baikunthpur',
  'chhattisgarh:manendragarh-chirmiri-bharatpur': 'Manendragarh',
  'chhattisgarh:mohla-manpur-amba-garh-chouki': 'Mohla',
  'chhattisgarh:sarangarh-bilaigarh': 'Sarangarh',
  'chhattisgarh:gaurela-pendra-marwahi': 'Gaurella',
  'chhattisgarh:khairagarh-chhuikhadan-gandai': 'Khairagarh',
  // Gujarat
  'gujarat:chhotaudepur': 'Chhota Udepur',
  'gujarat:gir-somnath': 'Veraval',
  'gujarat:mahisagar': 'Lunawada',
  'gujarat:devbhumi-dwarka': 'Khambhalia',
  'gujarat:banas-kantha': 'Palanpur',
  'gujarat:sabar-kantha': 'Himatnagar',
  'gujarat:panch-mahals': 'Godhra',
  'gujarat:dangs': 'Ahwa',
  // Haryana
  'haryana:nuh': 'Nuh',
  'haryana:charkhi-dadri': 'Charkhi Dadri',
  // Jharkhand
  'jharkhand:seraikela-kharsawan': 'Saraikela',
  'jharkhand:east-singhbhum': 'Jamshedpur',
  'jharkhand:west-singhbhum': 'Chaibasa',
  // Karnataka
  'karnataka:bengaluru-urban': 'Bengaluru',
  'karnataka:bengaluru-rural': 'Bengaluru',
  'karnataka:chikkamagaluru': 'Chikmagalur',
  'karnataka:dakshina-kannada': 'Mangaluru',
  'karnataka:uttara-kannada': 'Karwar',
  'karnataka:vijayanagara': 'Hosapete',
  // Kerala
  'kerala:ernakulam': 'Kochi',
  'kerala:wayanad': 'Kalpetta',
  // Madhya Pradesh
  'madhya-pradesh:agar-malwa': 'Agar',
  'madhya-pradesh:mauganj': 'Mauganj',
  'madhya-pradesh:maiyhar': 'Maihar',
  'madhya-pradesh:pandhurna': 'Pandhurna',
  'madhya-pradesh:niwari': 'Niwari',
  // Maharashtra
  'maharashtra:mumbai-suburban': 'Bandra',
  'maharashtra:mumbai-city': 'Mumbai',
  'maharashtra:chhatrapati-sambhajinagar': 'Aurangabad',
  'maharashtra:dharashiv': 'Osmanabad',
  // Manipur
  'manipur:imphal-east': 'Porompat',
  'manipur:imphal-west': 'Lamphelpat',
  'manipur:kangpokpi': 'Kangpokpi',
  'manipur:kamjong': 'Kamjong',
  'manipur:noney': 'Longmai',
  'manipur:pherzawl': 'Pherzawl',
  'manipur:tengnoupal': 'Tengnoupal',
  'manipur:kakching': 'Kakching',
  // Meghalaya
  'meghalaya:eastern-west-khasi-hills': 'Mairang',
  'meghalaya:east-khasi-hills': 'Shillong',
  'meghalaya:west-khasi-hills': 'Nongstoin',
  'meghalaya:south-west-khasi-hills': 'Mawkyrwat',
  'meghalaya:ri-bhoi': 'Nongpoh',
  'meghalaya:east-garo-hills': 'Williamnagar',
  'meghalaya:west-garo-hills': 'Tura',
  'meghalaya:south-garo-hills': 'Baghmara',
  'meghalaya:north-garo-hills': 'Resubelpara',
  'meghalaya:south-west-garo-hills': 'Ampati',
  'meghalaya:west-jaintia-hills': 'Jowai',
  'meghalaya:east-jaintia-hills': 'Khliehriat',
  // Mizoram
  'mizoram:hnahthial': 'Hnahthial',
  'mizoram:saitual': 'Saitual',
  'mizoram:khawzawl': 'Khawzawl',
  // Nagaland
  'nagaland:chumoukedima': 'Chumoukedima',
  'nagaland:niuland': 'Niuland',
  'nagaland:shamator': 'Shamator',
  'nagaland:noklak': 'Noklak',
  'nagaland:tsuminyu': 'Tseminyu',
  // Punjab
  'punjab:malerkotla': 'Malerkotla',
  'punjab:s-a-s-nagar': 'Mohali',
  'punjab:shaheed-bhagat-singh-nagar': 'Nawanshahr',
  // Rajasthan
  'rajasthan:anupgarh': 'Anupgarh',
  'rajasthan:balotra': 'Balotra',
  'rajasthan:beawar': 'Beawar',
  'rajasthan:deeg': 'Deeg',
  'rajasthan:didwana-kuchaman': 'Didwana',
  'rajasthan:dudu': 'Dudu',
  'rajasthan:gangapur-city': 'Gangapur',
  'rajasthan:jaipur-rural': 'Jaipur',
  'rajasthan:jodhpur-rural': 'Jodhpur',
  'rajasthan:kekri': 'Kekri',
  'rajasthan:kotputli-behror': 'Kotputli',
  'rajasthan:khairthal-tijara': 'Tijara',
  'rajasthan:neem-ka-thana': 'Neem Ka Thana',
  'rajasthan:phalodi': 'Phalodi',
  'rajasthan:salumber': 'Salumber',
  'rajasthan:sanchore': 'Sanchore',
  'rajasthan:shahpura': 'Shahpura',
  // Sikkim
  'sikkim:gangtok': 'Gangtok',
  'sikkim:gyalshing': 'Geyzing',
  'sikkim:pakyong': 'Pakyong',
  'sikkim:namchi': 'Namchi',
  'sikkim:mangan': 'Mangan',
  'sikkim:soreng': 'Soreng',
  // Tamil Nadu
  'tamil-nadu:chengalpattu': 'Chengalpattu',
  'tamil-nadu:kallakurichi': 'Kallakkurichi',
  'tamil-nadu:ranipet': 'Ranipettai',
  'tamil-nadu:tenkasi': 'Tenkasi',
  'tamil-nadu:tirupathur': 'Tirupattur',
  'tamil-nadu:mayiladuthurai': 'Mayiladuthurai',
  // Telangana
  'telangana:bhadradri-kothagudem': 'Kothagudem',
  'telangana:hanumakonda': 'Hanamkonda',
  'telangana:jayashankar-bhupalpally': 'Bhupalpally',
  'telangana:jogulamba-gadwal': 'Gadwal',
  'telangana:komaram-bheem-asifabad': 'Asifabad',
  'telangana:medchal-malkajgiri': 'Secunderabad',
  'telangana:mulugu': 'Mulugu',
  'telangana:rajanna-sircilla': 'Sircilla',
  'telangana:yadadri-bhuvanagiri': 'Bhongir',
  // Tripura
  'tripura:dhalai': 'Ambassa',
  'tripura:gomati': 'Udaipur',
  'tripura:khowai': 'Khowai',
  'tripura:sepahijala': 'Bishramganj',
  'tripura:unakoti': 'Kailashahar',
  // Uttarakhand
  'uttarakhand:udham-singh-nagar': 'Rudrapur',
  // Uttar Pradesh
  'uttar-pradesh:amethi': 'Gauriganj',
  'uttar-pradesh:hapur': 'Hapur',
  'uttar-pradesh:sambhal': 'Bahjoi',
  'uttar-pradesh:shamli': 'Shamli',
  'uttar-pradesh:sant-kabir-nagar': 'Khalilabad',
  'uttar-pradesh:bhadohi': 'Gyanpur',
  'uttar-pradesh:kasganj': 'Kasganj',
  'uttar-pradesh:lakhimpur-kheri': 'Lakhimpur',
  'uttar-pradesh:shrawasti': 'Bhinga',
  'uttar-pradesh:siddharthnagar': 'Navgarh',
  'uttar-pradesh:kanpur-dehat': 'Akbarpur'
};

function normalize(str) {
  if (!str) return '';
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/district/gi, '')
    .replace(/[^a-z0-9]/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

function slugify(str) {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

async function fetchSourceData() {
  const cacheFile = path.join(CACHE_DIR, 'source-data.json');
  if (fs.existsSync(cacheFile)) {
    return JSON.parse(fs.readFileSync(cacheFile, 'utf-8'));
  }
  console.log(`[build-districts] Fetching district list from ${SOURCE_DATA_URL}...`);
  const res = await fetch(SOURCE_DATA_URL);
  if (!res.ok) throw new Error(`Failed to fetch source dataset: ${res.statusText}`);
  const data = await res.json();
  fs.writeFileSync(cacheFile, JSON.stringify(data, null, 2));
  return data;
}

async function queryOpenMeteo(query) {
  const cacheKey = `q_${slugify(query)}.json`;
  const cacheFile = path.join(CACHE_DIR, cacheKey);
  if (fs.existsSync(cacheFile)) {
    return JSON.parse(fs.readFileSync(cacheFile, 'utf-8'));
  }

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=10&language=en&countryCode=IN&format=json`;

  let attempts = 0;
  let results = [];
  while (attempts < 3) {
    attempts++;
    try {
      const res = await fetch(url);
      if (res.ok) {
        const json = await res.json();
        results = json.results || [];
        break;
      }
      console.warn(`[geocode retry ${attempts}] HTTP ${res.status} for ${query}`);
    } catch (e) {
      console.warn(`[geocode retry ${attempts}] Network error for ${query}: ${e.message}`);
    }
    await new Promise(r => setTimeout(r, 400 * attempts));
  }

  fs.writeFileSync(cacheFile, JSON.stringify(results, null, 2));
  await new Promise(r => setTimeout(r, 160)); // ~160ms politeness delay
  return results;
}

function matchCandidate(candidates, targetName, stateSlug) {
  if (!candidates || candidates.length === 0) return { candidate: null, ambiguous: false };

  const normTarget = normalize(targetName);
  const allowedAdmin1 = STATE_ALIASES[stateSlug] || [normalize(stateSlug.replace(/-/g, ' '))];

  // Filter: country must be IN and admin1 must match the state
  const matching = candidates.filter(c => {
    if (c.country_code !== 'IN') return false;
    const normAdmin1 = normalize(c.admin1);
    return allowedAdmin1.some(alias => normAdmin1.includes(alias) || alias.includes(normAdmin1));
  });

  if (matching.length === 0) return { candidate: null, ambiguous: false };

  // Score candidates
  const scored = matching.map(c => {
    let score = 0;
    const normName = normalize(c.name);
    const normAdmin2 = normalize(c.admin2);

    if (normName === normTarget) score += 50;
    else if (normName.includes(normTarget) || normTarget.includes(normName)) score += 30;

    if (normAdmin2 === normTarget) score += 40;
    else if (normAdmin2.includes(normTarget)) score += 20;

    // Feature code preference: Administrative centers
    if (['PPLA', 'PPLA2', 'PPLA3', 'PPLC', 'ADM2'].includes(c.feature_code)) score += 25;
    else if (c.feature_code === 'PPL') score += 10;

    if (c.population) score += Math.min(15, Math.log10(c.population));

    return { candidate: c, score };
  });

  scored.sort((a, b) => b.score - a.score);

  const best = scored[0].candidate;
  const isAmbiguous = scored.length > 1 && (scored[0].score - scored[1].score < 15);

  return { candidate: best, ambiguous: isAmbiguous };
}

async function geocodeDistrict(districtName, stateName, stateSlug) {
  const distKey = `${stateSlug}:${slugify(districtName)}`;
  const hqName = DISTRICT_HQ_ALIASES[distKey];

  // Step 1: If known HQ, query that first
  if (hqName) {
    const hqResults = await queryOpenMeteo(`${hqName}, ${stateName}`);
    const match = matchCandidate(hqResults, hqName, stateSlug);
    if (match.candidate) return match;

    const hqSoloResults = await queryOpenMeteo(hqName);
    const soloMatch = matchCandidate(hqSoloResults, hqName, stateSlug);
    if (soloMatch.candidate) return soloMatch;
  }

  // Step 2: Search with "{District}, {State}"
  const pairResults = await queryOpenMeteo(`${districtName}, ${stateName}`);
  const pairMatch = matchCandidate(pairResults, districtName, stateSlug);
  if (pairMatch.candidate) return pairMatch;

  // Step 3: Search with "{District}" solo
  const soloResults = await queryOpenMeteo(districtName);
  const soloMatch = matchCandidate(soloResults, districtName, stateSlug);
  if (soloMatch.candidate) return soloMatch;

  // Step 4: Try stripped/phonetic variants
  const cleaned = districtName
    .replace(/^Dr\.\s*B\.?\s*R\.?\s*Ambedkar\s+/i, '')
    .replace(/^Sri\s+/i, '')
    .replace(/\s+District$/i, '');
  if (cleaned !== districtName) {
    const cleanedResults = await queryOpenMeteo(`${cleaned}, ${stateName}`);
    const cleanMatch = matchCandidate(cleanedResults, cleaned, stateSlug);
    if (cleanMatch.candidate) return cleanMatch;
  }

  return { candidate: null, ambiguous: false };
}

async function main() {
  console.log('═══════════════════════════════════════════════════════════════════');
  console.log(' CLEARVIEW DISTRICT DATA BUILDER (Open-Meteo Geocoding API)');
  console.log('═══════════════════════════════════════════════════════════════════\n');

  const sourceData = await fetchSourceData();

  let overrides = {};
  if (fs.existsSync(OVERRIDES_FILE)) {
    try { overrides = JSON.parse(fs.readFileSync(OVERRIDES_FILE, 'utf-8')); } catch {}
  }

  const output = {
    source: 'Official Government of India Local Government Directory (LGD) / Curated Datasets',
    generatedAt: new Date().toISOString(),
    states: {}
  };

  const report = {
    totalDistricts: 0,
    resolved: 0,
    overrides: 0,
    unresolved: 0,
    ambiguous: [],
    stateCounts: {},
    sourceStateCounts: {}
  };

  for (const stateItem of sourceData) {
    const rawStateName = stateItem.state;
    const stateSlug = STATE_NAME_TO_SLUG[rawStateName];
    if (!stateSlug) {
      console.warn(`[build-districts] Skipping unknown state: "${rawStateName}"`);
      continue;
    }

    const stateName = rawStateName.replace(/\s*\(UT\)/gi, '').trim();
    const districts = stateItem.districts || [];
    report.sourceStateCounts[stateName] = districts.length;
    report.stateCounts[stateName] = 0;

    output.states[stateSlug] = {
      name: stateName,
      districts: []
    };

    const usedCoords = new Set();
    const usedDistrictNames = new Set();

    console.log(`Processing ${stateName} (${districts.length} districts)...`);

    for (const rawDistName of districts) {
      const distName = rawDistName.trim();
      const distId = slugify(distName);
      report.totalDistricts++;

      // Check uniqueness in state
      if (usedDistrictNames.has(distId)) {
        console.warn(`[Duplicate District Name] ${distName} in ${stateName}`);
      }
      usedDistrictNames.add(distId);

      const overrideKey = `${stateSlug}:${distId}`;
      let lat = null;
      let lon = null;
      let coordSource = 'geocoder';

      if (overrides[overrideKey]) {
        lat = overrides[overrideKey].lat;
        lon = overrides[overrideKey].lon;
        coordSource = 'override';
        report.overrides++;
      } else {
        const { candidate, ambiguous } = await geocodeDistrict(distName, stateName, stateSlug);

        if (candidate) {
          lat = candidate.latitude;
          lon = candidate.longitude;
          report.resolved++;
          if (ambiguous) {
            report.ambiguous.push({ state: stateName, district: distName, matched: candidate.name, lat, lon });
          }
        } else {
          report.unresolved++;
          console.warn(`  [UNRESOLVED] ${distName}, ${stateName}`);
        }
      }

      if (lat !== null && lon !== null) {
        // Validation: India Bounding Box (Lat 6.0 to 37.5, Lon 68.0 to 98.0)
        if (lat < 6.0 || lat > 37.5 || lon < 68.0 || lon > 98.0) {
          throw new Error(`Coordinates out of India bounding box for ${distName}, ${stateName}: ${lat}, ${lon}`);
        }

        const coordKey = `${lat.toFixed(2)},${lon.toFixed(2)}`;
        if (usedCoords.has(coordKey)) {
          console.warn(`  [Notice: Nearby Coords] ${distName} coords near another district in ${stateName}: ${coordKey}`);
        }
        usedCoords.add(coordKey);

        output.states[stateSlug].districts.push({
          id: distId,
          name: distName,
          lat: Number(lat.toFixed(5)),
          lon: Number(lon.toFixed(5)),
          coordSource
        });
        report.stateCounts[stateName]++;
      }
    }
  }

  // Write finalized districts.json
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(output, null, 2));
  console.log(`\nSaved output to: ${OUTPUT_FILE}`);

  // Print full build report
  console.log('\n═══════════════════════════════════════════════════════════════════');
  console.log(' DISTRICT BUILD REPORT');
  console.log('═══════════════════════════════════════════════════════════════════');
  console.log(`Total Districts Processed: ${report.totalDistricts}`);
  console.log(`Resolved by Geocoder:      ${report.resolved}`);
  console.log(`Supplied by Overrides:     ${report.overrides}`);
  console.log(`Unresolved:                ${report.unresolved}`);
  console.log(`Ambiguities Flagged:       ${report.ambiguous.length}`);
  console.log('───────────────────────────────────────────────────────────────────');
  console.log('Per-State Counts (Built vs Source):');
  for (const [st, count] of Object.entries(report.stateCounts)) {
    const srcCount = report.sourceStateCounts[st] || 0;
    const diff = count === srcCount ? '✓' : `MISMATCH (${count}/${srcCount})`;
    console.log(` - ${st.padEnd(35)}: ${String(count).padStart(3)} districts ${diff}`);
  }
  console.log('───────────────────────────────────────────────────────────────────');
  if (report.ambiguous.length > 0) {
    console.log('Sample Flagged Ambiguities (first 5):');
    report.ambiguous.slice(0, 5).forEach(a => {
      console.log(` • ${a.district} (${a.state}) -> matched "${a.matched}" at [${a.lat}, ${a.lon}]`);
    });
  }
  console.log('═══════════════════════════════════════════════════════════════════\n');
}

main().catch(err => {
  console.error('[build-districts ERROR]', err);
  process.exit(1);
});
