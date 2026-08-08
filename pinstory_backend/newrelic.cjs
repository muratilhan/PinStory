'use strict'

/**
 * New Relic Node agent (ESM projesi → .cjs uzantısı zorunlu).
 * License key yoksa agent kapalı kalır; local dev etkilenmez.
 *
 * Env:
 *   NEW_RELIC_LICENSE_KEY  (zorunlu production için)
 *   NEW_RELIC_APP_NAME     (varsayılan: newrelic_pinstory)
 *   NEW_RELIC_LOG_LEVEL    (varsayılan: info)
 */
const licenseKey = process.env.NEW_RELIC_LICENSE_KEY || ''

exports.config = {
  app_name: [process.env.NEW_RELIC_APP_NAME || 'newrelic_pinstory'],
  license_key: licenseKey,
  agent_enabled: Boolean(licenseKey),
  logging: {
    level: process.env.NEW_RELIC_LOG_LEVEL || 'info',
    // docker compose logs api ile görünsün
    filepath: 'stdout',
  },
  /** console / stdout loglarını New Relic Logs'a ilet */
  application_logging: {
    forwarding: {
      enabled: true,
    },
  },
  instrumentation: {
    timers: {
      enabled: false,
    },
  },
  allow_all_headers: true,
  attributes: {
    exclude: [
      'request.headers.cookie',
      'request.headers.authorization',
      'request.headers.proxyAuthorization',
      'request.headers.setCookie*',
      'request.headers.x*',
      'response.headers.cookie',
      'response.headers.authorization',
      'response.headers.proxyAuthorization',
      'response.headers.setCookie*',
      'response.headers.x*',
    ],
  },
}
