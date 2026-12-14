import { getSession, getAccessToken, signOut } from '@/lib/auth';

const ALARM_NAME = 'token-refresh';
const CHECK_INTERVAL_MINUTES = 10;

export default defineBackground(() => {
  // Schedule a recurring alarm to keep the token fresh.
  browser.alarms.create(ALARM_NAME, { periodInMinutes: CHECK_INTERVAL_MINUTES });

  browser.alarms.onAlarm.addListener(async (alarm) => {
    if (alarm.name !== ALARM_NAME) return;

    const session = await getSession();
    if (!session) return; // not logged in, nothing to do

    // getAccessToken() auto-refreshes when within 60 s of expiry and
    // calls signOut() if the refresh fails (revoked / network error).
    const token = await getAccessToken();
    if (!token) {
      // Refresh failed — session was already cleared by getAccessToken.
      console.warn('[relearn] token refresh failed; user signed out.');
    }
  });
});
