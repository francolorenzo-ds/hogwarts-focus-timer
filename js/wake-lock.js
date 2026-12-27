// Keeps the screen on during a session, where the browser allows it.
'use strict';

// ---- Keep the screen on ----
let lock = null,
  asking = false;
async function keepAwake() {
  const want = S.running && S.set.awake && document.visibilityState === 'visible';
  if (!want) {
    if (lock) {
      lock.release().catch(() => {});
      lock = null;
    }
    return;
  }
  if (lock || asking) return;
  if (!('wakeLock' in navigator)) {
    $('awakeHint').hidden = false;
    return;
  }
  asking = true;
  try {
    const got = await navigator.wakeLock.request('screen');
    got.addEventListener('release', () => {
      if (lock === got) lock = null;
    });
    lock = got;
    $('awakeHint').hidden = true;
  } catch {
    if (document.visibilityState === 'visible') $('awakeHint').hidden = false;
  }
  asking = false;
  if (lock && !(S.running && S.set.awake)) keepAwake();
}
