// Service worker: guarda os arquivos do app para ele abrir offline.

// Mude o número da versão sempre que alterar algum arquivo do app,
// para o celular baixar a versão nova.
const VERSAO = "pomodoro-v1";

const ARQUIVOS = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
];

// Instalação: baixa e guarda todos os arquivos
self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches.open(VERSAO).then((cache) => cache.addAll(ARQUIVOS))
  );
  self.skipWaiting();
});

// Ativação: apaga caches de versões antigas
self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches.keys().then((nomes) =>
      Promise.all(
        nomes.filter((n) => n !== VERSAO).map((n) => caches.delete(n))
      )
    )
  );
  self.clients.claim();
});

// Toda requisição: usa o arquivo guardado; se não tiver, busca na internet
self.addEventListener("fetch", (evento) => {
  evento.respondWith(
    caches.match(evento.request).then((guardado) => {
      return guardado || fetch(evento.request);
    })
  );
});