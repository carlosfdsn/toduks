// Loaded by Workbox's generated service worker.
self.addEventListener('notificationclick', event => {
  if (!event.notification.tag?.startsWith('toduks:')) return;
  const data = event.notification.data;
  event.notification.close();
  event.waitUntil((async () => {
    const clients = await self.clients.matchAll({type:'window', includeUncontrolled:true});
    const app = clients.find(client => new URL(client.url).origin === self.location.origin);
    if (app) {
      await app.focus();
      app.postMessage({type:'TODUKS_OPEN_TASK', ...data});
    } else await self.clients.openWindow('/');
  })());
});
