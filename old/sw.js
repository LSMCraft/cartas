// Solo para los avisos: al tocar uno, vuelve a la partida
addEventListener('install',()=>skipWaiting());
addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(L=>{const c=L.find(c=>c.url.startsWith(registration.scope));return c?c.focus():clients.openWindow(registration.scope)}))});
