// Saves points and the goal to the account when the page runs as a Claude artifact.
'use strict';

// Each device keeps its own document, history/<device>, so two devices never overwrite each other.
let account = null,
  sending = Promise.resolve(),
  sent = '';
if (!S.device) {
  S.device = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  save();
}
function sendDays() {
  if (!account || !Object.keys(S.days).length) return;
  sending = sending.then(async () => {
    const text = JSON.stringify(S.days);
    if (text === sent) return;
    try {
      await account.doc('history/' + S.device).set({ days: JSON.parse(text) });
      sent = text;
    } catch {}
  });
}
function connectHistory(db) {
  let first = true;
  db.collection('history').onSnapshot(
    (s) => {
      const sum = {};
      for (const doc of s.docs) {
        const days = (doc.data() || {}).days || {};
        if (doc.id === S.device) continue;
        for (const [k, v] of Object.entries(days)) {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !(v.n > 0)) continue;
          const t = sum[k] || (sum[k] = { n: 0, min: 0 });
          t.n += +v.n;
          t.min += +v.min || 0;
        }
      }
      others = S.others = sum;
      save();
      renderProgress();
      if (first && !s.metadata.fromCache) {
        first = false;
        account = db;
        sendDays();
      }
    },
    () => {},
  );
}

if (window.claude && typeof window.claude.use === 'function') {
  window.claude
    .use('db')
    .then((db) => {
      if (!db) return;
      connectHistory(db);
      connectGoal(db);
    })
    .catch(() => {});
}
