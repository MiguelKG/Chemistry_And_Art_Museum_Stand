const painting = document.querySelector('.painting');
const others = [...document.querySelectorAll('img:not(.painting)')];

// load_ms: 4 ArUcos + QR code + primeira pintura carregados
let remaining = others.length + 1;
const done = () => { if (--remaining === 0) window.Metrics?.rec('load_ms', 0); };

others.forEach(img =>
    img.complete && img.naturalWidth ? done() : img.addEventListener('load', done, { once: true })
);
painting.addEventListener('load', done, { once: true });

PaintingSync.start(data => {
    painting.src = data.image_url;
});