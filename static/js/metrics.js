(function () {
    const SCAN_DURATION_S = 60;
    const MOLECULE_DURATION_S = 20;
    const FPS_WINDOW_MS = 1000;   // one FPS sample per window

    // Samples grouped by the phase that collects them (ms, except fps)
    const scan = { fps: [], detection_ms: [], touch_to_panel_ms: [] };
    const loading = { load_ms: [] };

    let scanActive = false;
    let scanTimer = null;
    let molecule = null;   // current molecule session, null while the viewer is closed

    // ---------- Statistics and output ----------

    function percentile(sorted, p) {
        return sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
    }

    function describe(values) {
        const sorted = [...values].sort((a, b) => a - b);
        return {
            n: sorted.length,
            mean: sorted.reduce((a, b) => a + b, 0) / sorted.length,
            median: percentile(sorted, 0.5),
            p95: percentile(sorted, 0.95),
            min: sorted[0],
            max: sorted[sorted.length - 1]
        };
    }

    function summarize(groups) {
        const result = {};
        for (const [key, values] of Object.entries(groups)) {
            if (values.length) result[key] = describe(values);
        }
        return result;
    }

    function deviceInfo() {
        return {
            userAgent: navigator.userAgent,
            cores: navigator.hardwareConcurrency,
            screen: `${screen.width}x${screen.height}`,
            dpr: window.devicePixelRatio
        };
    }

    // Prints a table and one JSON line (easy to copy from the Eruda console)
    function report(title, samples, extra = {}) {
        const summary = summarize(samples);
        console.log(`===== ${title} =====`);
        console.table(summary);
        console.log(JSON.stringify({
            title,
            ...extra,
            device: deviceInfo(),
            date: new Date().toISOString(),
            summary,
            samples
        }));
    }

    // ---------- FPS counter ----------

    // tick() is called once per rendered frame; one sample is stored per window
    function createFpsCounter(samples) {
        let frames = 0;
        let windowStart = performance.now();
        return {
            tick() {
                frames++;
                const now = performance.now();
                const elapsed = now - windowStart;
                if (elapsed >= FPS_WINDOW_MS) {
                    samples.push(frames * 1000 / elapsed);
                    frames = 0;
                    windowStart = now;
                }
            },
            reset() {
                frames = 0;
                windowStart = performance.now();
            }
        };
    }

    // ---------- Scan phase: starts when the loading screen disappears ----------

    const scanFps = createFpsCounter(scan.fps);

    function startScan() {
        if (scanTimer) return;
        scanActive = true;
        scanFps.reset();
        scanTimer = setTimeout(finishScan, SCAN_DURATION_S * 1000);
    }

    function finishScan() {
        scanActive = false;
        report('SCAN + LOADING', { ...scan, ...loading }, { durationS: SCAN_DURATION_S });
    }

    // ---------- Molecule phase: starts when the viewer opens ----------

    function startMolecule() {
        finishMolecule(false);   // closes any session still open

        const samples = { molecule_fps: [], molecule_open_ms: [] };
        molecule = {
            samples,
            startTime: performance.now(),
            timer: setTimeout(() => finishMolecule(true), MOLECULE_DURATION_S * 1000),
            rafId: null
        };
        startMoleculeFps(molecule);
    }

    function startMoleculeFps(session) {
        const fps = createFpsCounter(session.samples.molecule_fps);
        const loop = () => {
            fps.tick();
            session.rafId = requestAnimationFrame(loop);
        };
        session.rafId = requestAnimationFrame(loop);
    }

    // completed = false when the viewer was closed before the timer ended
    function finishMolecule(completed) {
        if (!molecule) return;
        const { samples, startTime, timer, rafId } = molecule;
        molecule = null;

        cancelAnimationFrame(rafId);
        clearTimeout(timer);
        report('MOLECULE', samples, {
            durationS: MOLECULE_DURATION_S,
            openSeconds: (performance.now() - startTime) / 1000,
            completed
        });
    }

    document.addEventListener('molecule-open', startMolecule);

    document.addEventListener('molecule-close', () => {
        scanFps.reset();   // the camera loop was paused while the viewer was open
        finishMolecule(false);
    });

    // ---------- Public API ----------

    // Returns the array where a metric must be stored right now, or null to discard it
    function destinationFor(key) {
        if (key in loading) return loading[key];
        if (key in scan) return scanActive ? scan[key] : null;
        if (key === 'molecule_open_ms') return molecule?.samples.molecule_open_ms ?? null;
        return null;
    }

    // startTime = performance.now() captured at the start of the measured section.
    // Passing 0 records the time elapsed since the page started loading.
    function rec(key, startTime) {
        if (key === 'ready') {   // signal only, not a metric
            startScan();
            return;
        }
        
        const dest = destinationFor(key);
        if (!dest) return;
        const value = performance.now() - startTime;
        dest.push(value);

        if (key === 'load_ms') {
            console.log(`LOAD_MS ${value.toFixed(1)}`);
        }
    }

    // Called once per frame by processFrame
    function frame() {
        if (scanActive) scanFps.tick();
    }

    window.Metrics = { frame, rec };
})();