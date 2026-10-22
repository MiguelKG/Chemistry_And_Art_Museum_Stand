const video = document.getElementById('cam-input');
const canvas = document.getElementById('analysis-canvas');
const ctx = canvas.getContext('2d');

const maskCanvas = document.getElementById("mask-canvas");
const maskCtx = maskCanvas.getContext('2d');
const maskImage = document.getElementById("mask-image");

const paintingTitleSpan = document.getElementById('painting-title');
const paintingDescriptionParagraph = document.getElementById('painting-description');

let isOpenCvReady = false;
let arucoDetector = null; 
let cw, ch;
let welcomeDismissed = false;

// Reusable color conversion matrix
let frameGray = null;
let lastProcessTime = 0;
let perspectiveMatrix = null;
let polygon = [];
let lastTouchPoint = { x: 0, y: 0, time: 0 };
let isTouching = false;

let cachedPigments = [];
let currentPaintingArtist = null;
let maskLoaded = false;

const infoExpandButton = document.getElementById("info-expand-button")

const infoContainer = document.querySelector(".info-container");
const pigmentNameSpan = document.getElementById("pigment-name");
const pigmentFormulaSpan = document.getElementById("pigment-formula");
const pigmentHistorySpan = document.getElementById("pigment-history");
const pigmentStructureSpan = document.getElementById("pigment-structure");
const pigmentColorExplanationSpan = document.getElementById("pigment-color-explanation");
const pigmentCuriositiesLabel = document.getElementById("pigment-curiosities-label");
const pigmentCuriositiesUl = document.getElementById("pigment-curiosities");
const pigmentReferencesLabel = document.getElementById("pigment-references-label");
const pigmentReferencesUl = document.getElementById("pigment-references");
const moleculeReferencesLabel = document.getElementById("molecule-references-label");
const moleculeReferencesUl = document.getElementById("molecule-references");

const moleculeViewerButton = document.getElementById("molecule-view-button");

const artistNameSpan = document.getElementById('artist-dialog-name');
const artistImage = document.getElementById('artist-dialog-image');
const artistBiographyParagraph = document.getElementById('artist-dialog-biography');
const artistReferenceParagraph = document.getElementById('artist-dialog-reference');

let animationFrameId = null;

const PROCESS_FPS = 30; // How many times per second opencv will search for ArUcos
const COLOR_TOLERANCE = 5; // Tolerance for mask hex color match
const ARTIST_SIGNATURE_COLOR = '#ff00ff'; // Color of artist easter egg

// TTS
let pigmentDebounceTimer = null;
let pendingPigmentHex = null;
let lastRenderedPigmentHex = null;
const PIGMENT_DEBOUNCE_MS = 100;
let lastOutOfBoundsSpoken = false;
let lastNoDetectionSpoken = false;
//

let lastValidPolygonTime = 0;
const POLYGON_TIMEOUT_MS = 2000;

infoExpandButton.addEventListener('click', () => {
    const isExpanded = document.body.classList.toggle('info-expanded');

    if (isExpanded) {
        infoExpandButton.textContent = '→';
        infoExpandButton.setAttribute('data-tts-alt', 'Botão recolher painel');
        Accessibility.setActiveRegion('pigment');
    } else {
        infoExpandButton.textContent = '⛶';
        infoExpandButton.setAttribute('data-tts-alt', 'Botão expandir painel');
        Accessibility.setActiveRegion('painting');
    }
});

document.addEventListener('molecule-open', () => {
    video.pause();
    cancelAnimationFrame(animationFrameId);
});

document.addEventListener('molecule-close', () => {
    startLoop();
});

async function startStream() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: { ideal: "environment" } },
            audio: false 
        });
        video.srcObject = stream;
        
        video.onloadedmetadata = () => {
            startLoop();
        };
    } catch (err) {
        console.error("Access denied or error:", err);
    }
}

function resizeCanvas() {
    const container = canvas.parentElement;

    cw = container.clientWidth;
    ch = container.clientHeight;

    canvas.width = cw;
    canvas.height = ch;

    canvas.style.width = cw + "px";
    canvas.style.height = ch + "px";

    if (isOpenCvReady) {
        if (frameGray) {
            frameGray.delete();
        }
        frameGray = new cv.Mat();
    }
}

function detectAruco(frame) {
    if (!isOpenCvReady || !arucoDetector) return;

    let markerCorners = new cv.MatVector();
    let markerIds = new cv.Mat();
    let rejectedCandidates = new cv.MatVector(); 

    try {

        cv.cvtColor(frame, frameGray, cv.COLOR_RGBA2GRAY);
        arucoDetector.detectMarkers(frameGray, markerCorners, markerIds, rejectedCandidates);

        let points = { tl: null, tr: null, bl: null, br: null };

        if (markerIds.rows > 0) {
            for (let i = 0; i < markerIds.rows; i++) {
                let id = markerIds.data32S[i];
                let corners = markerCorners.get(i);

                if (id === 0) points.tl = { x: corners.data32F[4], y: corners.data32F[5] };
                if (id === 1) points.tr = { x: corners.data32F[6], y: corners.data32F[7] };
                if (id === 2) points.bl = { x: corners.data32F[2], y: corners.data32F[3] };
                if (id === 3) points.br = { x: corners.data32F[0], y: corners.data32F[1] };

                corners.delete();
            }

            if (points.tl && points.tr && points.bl && points.br) {
                polygon = [points.tl, points.tr, points.br, points.bl];
                lastValidPolygonTime = performance.now();

                const src = cv.matFromArray(4, 1, cv.CV_32FC2, polygon.flatMap(p => [p.x, p.y]));
                const dst = cv.matFromArray(4, 1, cv.CV_32FC2, [0, 0, 1, 0, 1, 1, 0, 1]);

                if (perspectiveMatrix)
                    perspectiveMatrix.delete();

                perspectiveMatrix = cv.getPerspectiveTransform(src, dst);

                src.delete();
                dst.delete();
            }
        }
    } catch (err) {
        console.error("Detection error:", err);
    } finally {
        // Memory cleansing
        markerCorners.delete();
        markerIds.delete();
        rejectedCandidates.delete();
    }
}

function drawOverlay() {

    if (performance.now() - lastValidPolygonTime > POLYGON_TIMEOUT_MS) {
        polygon = [];
    }

    if (!polygon || polygon.length !== 4 || !polygon.every(Boolean)) return;
    
    const [tl, tr, br, bl] = polygon;

    if (!tl && !tr && !br && !bl) return;

    ctx.strokeStyle = "yellow";
    ctx.lineWidth = 4;
    ctx.setLineDash([15, 10]);

    ctx.beginPath();
    // Draw the lines between ArUcos
    if (tl && tr) {
        ctx.moveTo(tl.x, tl.y);
        ctx.lineTo(tr.x, tr.y);
    }
    if (tr && br) {
        if (!tl) ctx.moveTo(tr.x, tr.y);
        ctx.lineTo(br.x, br.y);
    }
    if (br && bl) {
        ctx.lineTo(bl.x, bl.y);
    }
    if (bl && tl) {
        ctx.lineTo(tl.x, tl.y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Touchpoint canvas mark and its fadeout animation
    if (lastTouchPoint && lastTouchPoint.time > 0) {
        const elapsed = performance.now() - lastTouchPoint.time;
        
        if (elapsed < 1000) {
            const opacity = 1 - (elapsed / 1000);

            ctx.save();
            ctx.globalAlpha = opacity;
            ctx.fillStyle = "orange";
            ctx.beginPath();
            ctx.arc(lastTouchPoint.x, lastTouchPoint.y, 20, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        } else {
            lastTouchPoint.time = 0;
        }
    }
}

function startLoop() {
    video.play();
    cancelAnimationFrame(animationFrameId);
    animationFrameId = requestAnimationFrame(processFrame);
}

function processFrame(time) {
    ctx.clearRect(0, 0, cw, ch);

    if (!cw || !ch || !video.videoWidth) {
        animationFrameId = requestAnimationFrame(processFrame);
        return;
    }

    window.Metrics?.frame();

    // Crop and center
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const scale = Math.max(cw / vw, ch / vh);
    const newW = vw * scale;
    const newH = vh * scale;
    const offsetX = (cw - newW) / 2;
    const offsetY = (ch - newH) / 2;

    ctx.drawImage(video, offsetX, offsetY, newW, newH);

    // ArUco processing
    if (isOpenCvReady && time - lastProcessTime > (1000 / PROCESS_FPS)) {
        lastProcessTime = time;
        
        const detectStart = performance.now();
        let frame = cv.imread(canvas);
        detectAruco(frame);
        frame.delete();
        window.Metrics?.rec('detection_ms', detectStart);
    }
    drawOverlay();

    animationFrameId = requestAnimationFrame(processFrame);
}

function startTouch(event) {
    isTouching = true;
    updateTouch(event);
}

function moveTouch(event) {
    if (!isTouching) return;
    updateTouch(event);
}

function endTouch() {
    isTouching = false;
    pendingPigmentHex = null;

    lastOutOfBoundsSpoken = false;
    lastNoDetectionSpoken = false;
}

function colorDistance(hex1, hex2) {
    const parse = hex => [
        parseInt(hex.slice(1, 3), 16),
        parseInt(hex.slice(3, 5), 16),
        parseInt(hex.slice(5, 7), 16)
    ];
    const [r1, g1, b1] = parse(hex1);
    const [r2, g2, b2] = parse(hex2);
    return Math.abs(r1 - r2) + Math.abs(g1 - g2) + Math.abs(b1 - b2);
}

function updateTouch(event) {

    const touchStart = performance.now(); 

    const touch = event.touches?.[0] || event;

    const rect = canvas.getBoundingClientRect();

    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;

    if (polygon.length !== 4 || !polygon.every(Boolean)) {
        console.log("Quadrilateral incomplete.");
        clearTimeout(pigmentDebounceTimer);
        pendingPigmentHex = null;

        if (!lastNoDetectionSpoken) {
            lastNoDetectionSpoken = true;
            Accessibility.speak('Nenhuma pintura detectada.', 1);
        }
        return;
    }

    if (
        !isPointInsidePolygon(x, y, polygon)
    ) {
        console.log("Click out of bounds");
        clearTimeout(pigmentDebounceTimer);
        pendingPigmentHex = null;
        if (!lastOutOfBoundsSpoken) {
            lastOutOfBoundsSpoken = true;
            Accessibility.speak('Toque fora da área da pintura.', 1);
        }
        return;
    }

    lastOutOfBoundsSpoken = false;
    lastNoDetectionSpoken = false;

    lastTouchPoint = {
        x,
        y,
        time: performance.now()
    };

    const uv = transformPointToArtworkSpace(x, y);

    uv.u = Math.min(Math.max(uv.u, 0), 1);
    uv.v = Math.min(Math.max(uv.v, 0), 1);

    const color = getMaskColor(uv.u, uv.v);

    // Converts color to hex
    const hexColor = "#" + ((1 << 24) + (color.r << 16) + (color.g << 8) + color.b).toString(16).slice(1);

    if (colorDistance(hexColor, ARTIST_SIGNATURE_COLOR) < COLOR_TOLERANCE) {
        clearTimeout(pigmentDebounceTimer);
        pendingPigmentHex = null;
        
        document.getElementById('artist-dialog').showModal();
        Accessibility.setActiveRegion("artist");
        return;
    }

    // Searches for hex in the pigments array
    let match = null;

    for (const p of cachedPigments) {
        const dist = colorDistance(p.mask_color_hex, hexColor);
        if (dist < COLOR_TOLERANCE && (!match || dist < match.dist)) {
            match = { pigment: p, dist };
        }
    }

    match = match?.pigment;

    if (match && match.compound) {
        const comp = match.compound;

        if (hexColor !== lastRenderedPigmentHex) {
            lastRenderedPigmentHex = hexColor;

            moleculeViewerButton.style.display = 'block';

            pigmentNameSpan.textContent = comp.name;
            infoContainer.style.borderTop = "var(--default-gap) solid " + comp.color_hex;
            pigmentFormulaSpan.textContent = comp.formula;
            pigmentHistorySpan.innerHTML = comp.history ? ("<b>Contexto Histórico</b>: " + comp.history) : "";
            pigmentStructureSpan.innerHTML = comp.structure ? ("<b>Estrutura</b>: " + comp.structure) : "";
            pigmentColorExplanationSpan.innerHTML = comp.color_explanation ? ("<b>Por que essa cor?</b>: " + comp.color_explanation) : "";

            // Add curiosities to HTML
            pigmentCuriositiesUl.innerHTML = '';
            const curiosities = comp.curiosities || [];
            pigmentCuriositiesLabel.style.display = curiosities.length ? 'block' : 'none';
            curiosities.forEach(item => {
                const li = document.createElement('li');
                li.textContent = item;
                li.setAttribute('data-tts', '');
                pigmentCuriositiesUl.appendChild(li);
            });

            // Add references to HTML
            pigmentReferencesUl.innerHTML = '';
            const references = comp.references || [];
            pigmentReferencesLabel.style.display = references.length ? 'block' : 'none';
            references.forEach(item => {
                const li = document.createElement('li');
                li.textContent = item;
                li.setAttribute('data-tts', '');
                pigmentReferencesUl.appendChild(li);
            });

            // Add molecule references to HTML
            moleculeReferencesUl.innerHTML = '';
            const moleculeReferences = comp.molecule_references || [];
            moleculeReferencesLabel.style.display = references.length ? 'block' : 'none';
            moleculeReferences.forEach(item => {
                const li = document.createElement('li');
                li.textContent = item;
                li.setAttribute('data-tts', '');
                moleculeReferencesUl.appendChild(li);
            });

            if (comp.molecule_filename) {
                loadMolecule(comp.name, comp.molecule_filename);
                moleculeViewerButton.style.display = 'block';
            } else {
                moleculeViewerButton.style.display = 'none';
            }
        }

        if (hexColor !== pendingPigmentHex) {
            pendingPigmentHex = hexColor;
            clearTimeout(pigmentDebounceTimer);

            pigmentDebounceTimer = setTimeout(() => {
                Accessibility.setActiveRegion('pigment');
            }, PIGMENT_DEBOUNCE_MS);
        }

        window.Metrics?.rec('touch_to_panel_ms', touchStart);
    } else {
        clearTimeout(pigmentDebounceTimer);
        pendingPigmentHex = null;
    }
}

function isPointInsidePolygon(x, y, polygon) {

    let inside = false;

    for (
        let i = 0, j = polygon.length - 1;
        i < polygon.length;
        j = i++
    ) {

        const a = polygon[i];
        const b = polygon[j];

        const intersect =
            ((a.y > y) !== (b.y > y)) &&
            (
                x <
                ((b.x - a.x) * (y - a.y)) /
                (b.y - a.y) +
                a.x
            );

        if (intersect)
            inside = !inside;
    }

    return inside;
}

// Fixes image distortion coordinates
function transformPointToArtworkSpace(x, y) {

    const point = cv.matFromArray(
        1,
        1,
        cv.CV_32FC2,
        [x, y]
    );

    const transformed = new cv.Mat();

    cv.perspectiveTransform(
        point,
        transformed,
        perspectiveMatrix
    );

    const uv = {
        u: transformed.data32F[0],
        v: transformed.data32F[1]
    };

    point.delete();
    transformed.delete();

    return uv;
}

function getMaskColor(u, v) {

    const x =
        Math.floor(
            u * maskCanvas.width
        );

    const y =
        Math.floor(
            v * maskCanvas.height
        );

    if (!maskLoaded) {
        console.warn("Mask not loaded yet");
        return { r: 0, g: 0, b: 0 };
    }

    const pixel =
        maskCtx.getImageData(
            x,
            y,
            1,
            1
        ).data;

    return {
        r: pixel[0],
        g: pixel[1],
        b: pixel[2]
    };
}

function loadMask() {

    maskCanvas.width = maskImage.naturalWidth;
    maskCanvas.height = maskImage.naturalHeight;

    maskCtx.drawImage(maskImage, 0, 0);

    maskLoaded = true;
    markLoadProgress();
    console.log("Mask loaded");
}

function applyPaintingData(data) {
    cachedPigments = data.pigments || [];
    preloadMolecules(cachedPigments);
    currentPaintingArtist = data.artist || null;

    paintingTitleSpan.textContent = data.title;
    paintingDescriptionParagraph.textContent = data.description || '';

    maskLoaded = false;
    maskImage.onload = loadMask;
    maskImage.src = data.mask_url;

    if (currentPaintingArtist) {
        artistNameSpan.textContent = currentPaintingArtist.name;
        artistImage.src = currentPaintingArtist.photo_url;
        artistBiographyParagraph.textContent = currentPaintingArtist.biography;
        artistReferenceParagraph.textContent = currentPaintingArtist.reference;
    }

    if (welcomeDismissed
        && Accessibility.getActiveRegion() !== 'loading'
        && Accessibility.getActiveRegion() !== 'welcome') {
        Accessibility.setActiveRegion('painting');
    }
}

PaintingSync.start(applyPaintingData);

document.addEventListener("DOMContentLoaded", () => {
    const welcomeBackdrop = document.getElementById("welcome-backdrop");
    const welcomeDialog = document.getElementById("welcome-dialog");
    const welcomeDialogButton = document.getElementById("welcome-dialog-button");

    if (!Accessibility.getActiveRegion()) {
        Accessibility.setActiveRegion('welcome');
    }

    welcomeDialogButton.addEventListener("click", async () => {
        welcomeBackdrop.style.display = "none";
        welcomeDialog.style.display = "none";
        welcomeDismissed = true;

        const loadingOverlay = document.getElementById('loading-overlay');
        loadingOverlay.style.display = "flex";

        Accessibility.setActiveRegion('loading');

        try {
            // Toggles between video test mode and webcam
            if (video.src) {
                startLoop();
            } else {
                await startStream();
            }
            
            await document.documentElement.requestFullscreen();

            if (screen.orientation && screen.orientation.lock) {
                screen.orientation.lock("landscape").catch(() => {});
            }
        } catch (err) {
            console.log("Fullscreen/orientation not available:", err);
        }

        resizeCanvas();

        canvas.addEventListener("mousedown", startTouch);
        canvas.addEventListener("mousemove", moveTouch);
        canvas.addEventListener("mouseup", endTouch);
        canvas.addEventListener("mouseleave", endTouch);

        canvas.addEventListener("touchstart", startTouch);
        canvas.addEventListener("touchmove", moveTouch);
        canvas.addEventListener("touchend", endTouch);
        
        window.addEventListener("resize", resizeCanvas);
        window.addEventListener("orientationchange", resizeCanvas);

        waitUntilReady();
    });
});

let loadRecorded = false;

function markLoadProgress() {
    if (loadRecorded) return;
    if (isOpenCvReady && cachedPigments.length > 0 && maskLoaded) {
        loadRecorded = true;
        window.Metrics?.rec('load_ms', 0);   // time since page start
    }
}

function waitUntilReady() {
    const loadingOverlay = document.getElementById('loading-overlay');
    const checkInterval = setInterval(() => {
        if (
            video.videoWidth > 0
            && isOpenCvReady
            && cachedPigments.length > 0
            && maskLoaded
        ) {
            clearInterval(checkInterval);
            loadingOverlay.style.display = "none";
            window.Metrics?.rec('ready', 0);
            Accessibility.setActiveRegion('painting');
        }
    }, 100);
}

function onOpenCvReady() {
    console.log("OpenCV.js is ready.");
    try {
        let dictionary = cv.getPredefinedDictionary(cv.DICT_4X4_50);
        let parameters = new cv.aruco_DetectorParameters();
        let refineParams = new cv.aruco_RefineParameters(10.0, 3.0, true);

        arucoDetector = new cv.aruco_ArucoDetector(dictionary, parameters, refineParams);
        
        frameGray = new cv.Mat();
        isOpenCvReady = true;
        markLoadProgress();
    } catch (e) {
        console.error("Failed in starting ArUco detection components", e);
    }
}