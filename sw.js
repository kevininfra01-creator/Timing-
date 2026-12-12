const C='pair-timer-v2',A=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'],T={},R={};

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(C).then(c=>c.addAll(A)));
  self.skipWaiting();
});

self.addEventListener('activate',e=>
  e.waitUntil(
    caches.keys()
    .then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x))))
    .then(()=>clients.claim())
  )
);

self.addEventListener('fetch',e=>{
  if(e.request.method!='GET')return;
  e.respondWith(
    fetch(e.request).then(r=>{
      const c=r.clone();
      caches.open(C).then(x=>x.put(e.request,c));
      return r;
    }).catch(()=>
      caches.match(e.request).then(m=>m||caches.match('index.html'))
    )
  );
});

self.addEventListener('message',e=>{
  const m=e.data||{};
  clearTimeout(T[m.n]);
  R[m.n]&&R[m.n]();
  delete R[m.n];
  if(m.k!='at')return;

  e.waitUntil(new Promise(res=>{
    R[m.n]=res;
    T[m.n]=setTimeout(()=>{
      self.registration.showNotification(m.n+' ready',{
        body:'Time up. Take the next trade.',
        vibrate:[400,200,400,200,600],
        tag:'pair-'+m.n,
        renotify:true,
        requireInteraction:true,
        icon:'icon-192.png',
        badge:'icon-192.png'
      }).then(res,res);
    },Math.max(0,m.at-Date.now()));
  }));
});

self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(
    clients.matchAll({type:'window',includeUncontrolled:true})
    .then(l=>l.length?l[0].focus():clients.openWindow('./index.html'))
  );
});
