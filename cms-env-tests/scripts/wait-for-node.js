/**
 * Step 4 of the rolling restart: poll a restarted node until eCourt serves its login page.
 *
 * A node counts as up once its login page answers 200 with the login form (j_security_check and
 * j_password) on two polls in a row, so a Tomcat still deploying eCourt is not taken for ready.
 * Exits 0 when the node is up and 1 when it is not up within the time allowed.
 *
 *   NODE_NAME                  node from config/nodes.js (default MCVECAPPPRDCMS1)
 *   NODE_URL                   overrides the node's login page address
 *   NODE_WAIT_TIMEOUT_MIN      how long to wait (default 40)
 *   NODE_POLL_INTERVAL_SEC     time between polls (default 30)
 */
const { getNode } = require('../config/nodes');

const node = getNode();
const timeoutMs = Number(process.env.NODE_WAIT_TIMEOUT_MIN || 40) * 60000;
const intervalMs = Number(process.env.NODE_POLL_INTERVAL_SEC || 30) * 1000;
const healthyPollsNeeded = 2;

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function poll() {
  try {
    const response = await fetch(node.loginUrl, { redirect: 'follow', signal: AbortSignal.timeout(30000) });
    const body = await response.text();
    const loginForm = body.includes('j_security_check') && body.includes('j_password');

    return { healthy: response.status === 200 && loginForm, detail: `HTTP ${response.status}${loginForm ? ', login form served' : ', no login form'}` };
  } catch (error) {
    // fetch reports a refused or dropped connection as "fetch failed" with the reason in `cause`.
    const cause = error.cause?.code || error.cause?.message || error.cause?.errors?.[0]?.code;
    return { healthy: false, detail: cause ? `${error.message}: ${cause}` : error.message };
  }
}

(async () => {
  const started = Date.now();
  let healthyInARow = 0;

  console.log(`Waiting up to ${timeoutMs / 60000} min for ${node.name} (${node.loginUrl}), polling every ${intervalMs / 1000} s`);

  while (Date.now() - started < timeoutMs) {
    const { healthy, detail } = await poll();
    const elapsed = Math.round((Date.now() - started) / 1000);

    healthyInARow = healthy ? healthyInARow + 1 : 0;
    console.log(`[${elapsed}s] ${node.name}: ${detail}${healthy ? ` (${healthyInARow}/${healthyPollsNeeded})` : ''}`);

    if (healthyInARow >= healthyPollsNeeded) {
      console.log(`${node.name} is up after ${elapsed} s`);
      process.exit(0);
    }

    await sleep(intervalMs);
  }

  console.error(`${node.name} did not come up within ${timeoutMs / 60000} min`);
  process.exit(1);
})();
