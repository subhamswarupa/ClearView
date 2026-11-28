// @ts-check

/**
 * Weather disruption thresholds
 */
export const WEATHER_THRESHOLDS = {
  heavyRain: 65,      // mm
  highWind: 40,       // km/h
  extremeHeat: 42,    // °C
  extremeCold: 3,     // °C
  thunderstormCodes: [95, 96, 99],
  fogCodes: [45, 48],
};

/**
 * Get human-readable description for WMO weather code
 * @param {number} code
 * @returns {string}
 */
export function wmoDescription(code) {
  if (code === 0) return 'Clear Sky';
  if (code <= 3)  return 'Partly Cloudy';
  if (code <= 48) return 'Foggy';
  if (code <= 57) return 'Drizzle';
  if (code <= 67) return 'Rain';
  if (code <= 77) return 'Snow';
  if (code <= 82) return 'Rain Showers';
  if (code <= 86) return 'Snow Showers';
  if (code <= 99) return 'Thunderstorm';
  return 'Unknown';
}

/**
 * Check if current weather conditions trigger any disruptions
 * @param {{ precipitation: number, windSpeed: number, temperature: number, weatherCode: number }} cur
 * @returns {string[]}
 */
export function checkDisruptions(cur) {
  const flags = [];
  if (cur.precipitation >= WEATHER_THRESHOLDS.heavyRain)        flags.push('Heavy Rain');
  if (cur.windSpeed >= WEATHER_THRESHOLDS.highWind)              flags.push('High Wind');
  if (cur.temperature >= WEATHER_THRESHOLDS.extremeHeat)         flags.push('Extreme Heat');
  if (cur.temperature <= WEATHER_THRESHOLDS.extremeCold)         flags.push('Extreme Cold');
  if (WEATHER_THRESHOLDS.thunderstormCodes.includes(cur.weatherCode)) flags.push('Thunderstorm');
  if (WEATHER_THRESHOLDS.fogCodes.includes(cur.weatherCode))          flags.push('Dense Fog');
  return flags;
}
