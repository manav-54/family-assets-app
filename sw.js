// Shows the IPO alerts that are sent to this device, also when the app is
// closed. It keeps no copy of the app and answers none of its requests: the
// app loads from the network as it always did.

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let alert = {};
  try {
    alert = event.data ? event.data.json() : {};
  } catch {
    // Words that are not in the usual form are shown as they are.
    alert = { body: event.data ? event.data.text() : '' };
  }
  const title = typeof alert.title === 'string' && alert.title !== '' ? alert.title : 'Family Assets';
  event.waitUntil(
    self.registration.showNotification(title, {
      body: typeof alert.body === 'string' ? alert.body : '',
      // A later word on the same IPO takes the place of the earlier one.
      tag: typeof alert.tag === 'string' && alert.tag !== '' ? alert.tag : undefined,
      icon: new URL('icon-192.png', self.registration.scope).href,
    }),
  );
});

// A tap on an alert brings the app forward, or opens it.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const home = self.registration.scope;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
      const open = windows.find((w) => w.url.startsWith(home));
      return open ? open.focus() : self.clients.openWindow(home);
    }),
  );
});
