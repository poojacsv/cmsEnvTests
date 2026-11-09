/**
 * The environment the smoke checks run against, chosen by TARGET_ENV (prod or stg, default prod).
 *
 * The eCourt login uses ECOURT_USERNAME / ECOURT_PASSWORD for whichever environment is chosen.
 * On stg the CMS Portal also needs its own login, with CMS_PORTAL_USERNAME / CMS_PORTAL_PASSWORD.
 */
const { getUrl } = require('./cmsUrls');

const targets = {
  prod: {
    ecourtLoginUrl: getUrl('prod', 'cmsProd'),
    portalUrl: getUrl('prod', 'cmsPortalProd'),
    portalHost: /cmsportal\.courts\.vic\.gov\.au/i,
    portalLogin: false
  },
  stg: {
    ecourtLoginUrl: getUrl('staging', 'cmsStg'),
    portalUrl: getUrl('staging', 'cmsPortalStg'),
    portalHost: /cmsportalstg\.testing\.courts\.vic\.gov\.au/i,
    portalLogin: true
  }
};

function getTarget(name = process.env.TARGET_ENV || 'prod') {
  const target = targets[name.toLowerCase()];

  if (!target) {
    throw new Error(`Unknown TARGET_ENV "${name}". Known environments: ${Object.keys(targets).join(', ')}`);
  }

  return { name: name.toLowerCase(), ...target };
}

module.exports = { targets, getTarget };
