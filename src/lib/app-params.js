// Bootstrap values the auth pages read. The app now runs entirely on its own
// Worker: there is no platform app id, token or functions version to carry, and
// the session is an HttpOnly cookie the browser never reads.
const PLACEHOLDER_APP_ID = "000000000000000000000000";

export function getAppParams() {
  return {
    appId: PLACEHOLDER_APP_ID,
    token: null,
    functionsVersion: null,
    appBaseUrl: "",
  };
}
