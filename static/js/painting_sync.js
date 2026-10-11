(function () {
    'use strict';

    const DEFAULT_INTERVAL_MS = 5000;
    const TIMEOUT_MS = 4000;
    const ENDPOINT = '/api/current-painting-data';

    let currentPaintingId = null;
    let inFlight = false;

    async function check(onChange) {
        if (inFlight) return;
        inFlight = true;

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

        try {
            const res = await fetch(ENDPOINT, { signal: controller.signal, cache: 'no-store' });
            if (!res.ok) throw new Error('HTTP ' + res.status);
            const data = await res.json();

            if (data.painting_id === currentPaintingId) return;

            onChange(data);
            currentPaintingId = data.painting_id;
        } catch (err) {
            console.error('Painting sync failed, keeping previous data:', err);
        } finally {
            clearTimeout(timer);
            inFlight = false;
        }
    }

    function start(onChange, intervalMs = DEFAULT_INTERVAL_MS) {
        check(onChange);
        return setInterval(() => check(onChange), intervalMs);
    }

    window.PaintingSync = { start, check };
})();