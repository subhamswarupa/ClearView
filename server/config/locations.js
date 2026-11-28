// @ts-check

/**
 * Static locations configured in ClearView
 * Each location has an id, name, slug, lat, lon, and type ('factory' | 'state' | 'ut')
 */

export const FACTORIES = [
  { id: 'factory:chennai',  slug: 'chennai',  name: 'Chennai Factory', lat: 13.0827, lon: 80.2707, type: 'factory' },
  { id: 'factory:paradip',  slug: 'paradip',  name: 'Paradip Port',    lat: 20.3165, lon: 86.6114, type: 'factory' },
  { id: 'factory:cuttack',  slug: 'cuttack',  name: 'Cuttack Plant',   lat: 20.4625, lon: 85.8830, type: 'factory' },
  { id: 'factory:haldia',   slug: 'haldia',   name: 'Haldia Terminal', lat: 22.0629, lon: 88.0772, type: 'factory' },
  { id: 'factory:mumbai',   slug: 'mumbai',   name: 'Mumbai Port',     lat: 18.9438, lon: 72.8354, type: 'factory' },
];

export const STATES = [
  { id: 'state:andhra-pradesh',    slug: 'andhra-pradesh',    name: 'Andhra Pradesh',    lat: 15.9129, lon: 79.7400, type: 'state' },
  { id: 'state:arunachal-pradesh', slug: 'arunachal-pradesh', name: 'Arunachal Pradesh', lat: 28.2180, lon: 94.7278, type: 'state' },
  { id: 'state:assam',             slug: 'assam',             name: 'Assam',             lat: 26.2006, lon: 92.9376, type: 'state' },
  { id: 'state:bihar',             slug: 'bihar',             name: 'Bihar',             lat: 25.0961, lon: 85.3131, type: 'state' },
  { id: 'state:chhattisgarh',      slug: 'chhattisgarh',      name: 'Chhattisgarh',      lat: 21.2787, lon: 81.8661, type: 'state' },
  { id: 'state:goa',               slug: 'goa',               name: 'Goa',               lat: 15.2993, lon: 74.1240, type: 'state' },
  { id: 'state:gujarat',           slug: 'gujarat',           name: 'Gujarat',           lat: 22.2587, lon: 71.1924, type: 'state' },
  { id: 'state:haryana',           slug: 'haryana',           name: 'Haryana',           lat: 29.0588, lon: 76.0856, type: 'state' },
  { id: 'state:himachal-pradesh',  slug: 'himachal-pradesh',  name: 'Himachal Pradesh',  lat: 31.1048, lon: 77.1734, type: 'state' },
  { id: 'state:jharkhand',         slug: 'jharkhand',         name: 'Jharkhand',         lat: 23.6102, lon: 85.2799, type: 'state' },
  { id: 'state:karnataka',         slug: 'karnataka',         name: 'Karnataka',         lat: 15.3173, lon: 75.7139, type: 'state' },
  { id: 'state:kerala',            slug: 'kerala',            name: 'Kerala',            lat: 10.8505, lon: 76.2711, type: 'state' },
  { id: 'state:madhya-pradesh',    slug: 'madhya-pradesh',    name: 'Madhya Pradesh',    lat: 22.9734, lon: 78.6569, type: 'state' },
  { id: 'state:maharashtra',       slug: 'maharashtra',       name: 'Maharashtra',       lat: 19.7515, lon: 75.7139, type: 'state' },
  { id: 'state:manipur',           slug: 'manipur',           name: 'Manipur',           lat: 24.6637, lon: 93.9063, type: 'state' },
  { id: 'state:meghalaya',         slug: 'meghalaya',         name: 'Meghalaya',         lat: 25.4670, lon: 91.3662, type: 'state' },
  { id: 'state:mizoram',           slug: 'mizoram',           name: 'Mizoram',           lat: 23.1645, lon: 92.9376, type: 'state' },
  { id: 'state:nagaland',          slug: 'nagaland',          name: 'Nagaland',          lat: 26.1584, lon: 94.5624, type: 'state' },
  { id: 'state:odisha',            slug: 'odisha',            name: 'Odisha',            lat: 20.9517, lon: 85.0985, type: 'state' },
  { id: 'state:punjab',            slug: 'punjab',            name: 'Punjab',            lat: 31.1471, lon: 75.3412, type: 'state' },
  { id: 'state:rajasthan',         slug: 'rajasthan',         name: 'Rajasthan',         lat: 27.0238, lon: 74.2179, type: 'state' },
  { id: 'state:sikkim',            slug: 'sikkim',            name: 'Sikkim',            lat: 27.5330, lon: 88.5122, type: 'state' },
  { id: 'state:tamil-nadu',        slug: 'tamil-nadu',        name: 'Tamil Nadu',        lat: 11.1271, lon: 78.6569, type: 'state' },
  { id: 'state:telangana',         slug: 'telangana',         name: 'Telangana',         lat: 18.1124, lon: 79.0193, type: 'state' },
  { id: 'state:tripura',           slug: 'tripura',           name: 'Tripura',           lat: 23.9408, lon: 91.9882, type: 'state' },
  { id: 'state:uttar-pradesh',     slug: 'uttar-pradesh',     name: 'Uttar Pradesh',     lat: 26.8467, lon: 80.9462, type: 'state' },
  { id: 'state:uttarakhand',       slug: 'uttarakhand',       name: 'Uttarakhand',       lat: 30.0668, lon: 79.0193, type: 'state' },
  { id: 'state:west-bengal',       slug: 'west-bengal',       name: 'West Bengal',       lat: 22.9868, lon: 87.8550, type: 'state' },
];

export const UNION_TERRITORIES = [
  { id: 'ut:delhi',                slug: 'delhi',                name: 'Delhi',                                     lat: 28.7041, lon: 77.1025, type: 'ut' },
  { id: 'ut:chandigarh',           slug: 'chandigarh',           name: 'Chandigarh',                                lat: 30.7333, lon: 76.7794, type: 'ut' },
  { id: 'ut:puducherry',           slug: 'puducherry',           name: 'Puducherry',                                lat: 11.9416, lon: 79.8083, type: 'ut' },
  { id: 'ut:jammu-kashmir',        slug: 'jammu-kashmir',        name: 'Jammu & Kashmir',                           lat: 33.7782, lon: 76.5762, type: 'ut' },
  { id: 'ut:ladakh',               slug: 'ladakh',               name: 'Ladakh',                                    lat: 34.1526, lon: 77.5771, type: 'ut' },
  { id: 'ut:andaman-nicobar',      slug: 'andaman-nicobar',      name: 'Andaman & Nicobar',                         lat: 11.7401, lon: 92.6586, type: 'ut' },
  { id: 'ut:lakshadweep',          slug: 'lakshadweep',          name: 'Lakshadweep',                               lat: 10.5667, lon: 72.6417, type: 'ut' },
  { id: 'ut:dadra-nagar-haveli',   slug: 'dadra-nagar-haveli',   name: 'Dadra and Nagar Haveli and Daman and Diu',   lat: 20.1809, lon: 73.0169, type: 'ut' },
];

export const ALL_CONFIG_LOCATIONS = [
  ...FACTORIES,
  ...STATES,
  ...UNION_TERRITORIES,
];

/**
 * Fast lookup by id (e.g. 'factory:chennai', 'state:odisha', 'ut:delhi')
 */
export const LOCATIONS_BY_ID = new Map(ALL_CONFIG_LOCATIONS.map(l => [l.id, l]));

/**
 * Fast lookup by slug for state/UT
 */
export const STATES_AND_UTS_BY_SLUG = new Map(
  [...STATES, ...UNION_TERRITORIES].map(l => [l.slug, l])
);
