(function () {
    'use strict';

    const DEFAULT_INTERVAL_MS = 5000;
    const ENDPOINT = '/api/current-painting-data';

    let currentPaintingId = null;

    function check(onChange) {
        return fetch(ENDPOINT)
            .then(res => {
                if (!res.ok) throw new Error('Totem offline or unconfigured');
                return res.json();
            })
            .then(data => {
                if (data.painting_id === currentPaintingId) return;
                currentPaintingId = data.painting_id;
                onChange(data);
            })
            .catch(err => console.error('Error on the painting polling sync', err));
    }

    function start(onChange, intervalMs = DEFAULT_INTERVAL_MS) {
        check(onChange);
        return setInterval(() => check(onChange), intervalMs);
    }

    window.PaintingSync = { start, check };
})();