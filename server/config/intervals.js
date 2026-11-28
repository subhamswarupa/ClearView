// @ts-check

/**
 * Cache and rate limit intervals configuration
 */
export const INTERVALS = {
  WEATHER_DETAIL_MS: 10 * 60_000,      // 10 minutes cache per location
  WEATHER_ALERTS_MS: 15 * 60_000,      // 15 minutes cache for lazy alerts batch
  NEWS_TTL: 3 * 60_000,                // 3 minutes cache for Google News
  FORCE_COOLDOWN: 20_000,              // 20s rate limit for news force refresh
  ALERT_STRIP_ENABLED: true,           // Controls whether disruption alert strip is active
  MAX_UPSTREAM_CALLS_PER_MINUTE: 20,   // Quota protection: max 20 upstream calls per minute
  CACHE_LRU_CAP: 200,                  // Max cached detail locations in persistent storage
};
