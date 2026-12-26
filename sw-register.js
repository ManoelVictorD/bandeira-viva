// Registro do service worker (ESP-07), sem telemetria.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {
      // Offline é bônus: se o registro falhar (contexto não seguro,
      // navegador sem suporte ou sw.js indisponível), o painel das
      // bandeiras segue online sem mudança para a pessoa. Não registrar
      // no console do produto, que a baseline mantém silencioso (A39).
    });
  });
}
