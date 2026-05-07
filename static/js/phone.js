const video = document.getElementById('cam_input');
const canvas = document.getElementById('analysis_canvas');
const ctx = canvas.getContext('2d');

let isOpenCvReady = false;
let arucoDetector = null; 
let cw, ch, dpr;

// Reusable color conversion matrix
let frameGray = null;
let lastProcessTime = 0;
const PROCESS_FPS = 25; // How many times per second opencv will search for ArUcos

async function startStream() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: { ideal: "environment" } },
            audio: false 
        });
        video.srcObject = stream;
        
        video.onloadedmetadata = () => {
            video.play();
            processFrame(); 
        };
    } catch (err) {
        console.error("Access denied or error:", err);
    }
}

function startStreamTest() {
    video.play();
    processFrame();
}

function resizeCanvas() {
    const container = canvas.parentElement;

    cw = container.clientWidth;
    ch = container.clientHeight;

    dpr = window.devicePixelRatio || 1;

    canvas.width = cw * dpr;
    canvas.height = ch * dpr;

    canvas.style.width = cw + "px";
    canvas.style.height = ch + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (isOpenCvReady) {
        if (frameGray) frameGray.delete();
        frameGray = new cv.Mat();
    }
}

function detectArucoAndDraw(frame) {
    if (!isOpenCvReady || !arucoDetector) return;

    let markerCorners = new cv.MatVector();
    let markerIds = new cv.Mat();
    let rejectedCandidates = new cv.MatVector(); 

    try {
        // Grayscale conversion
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
            }

            ctx.strokeStyle = "yellow";
            ctx.lineWidth = 4;
            ctx.setLineDash([15, 10]);

            ctx.beginPath();
            // Draw the lines between ArUcos
            if (points.tl && points.tr) {
                ctx.moveTo(points.tl.x, points.tl.y);
                ctx.lineTo(points.tr.x, points.tr.y);
            }
            if (points.tr && points.br) {
                if (!points.tl) ctx.moveTo(points.tr.x, points.tr.y);
                ctx.lineTo(points.br.x, points.br.y);
            }
            if (points.br && points.bl) {
                ctx.lineTo(points.bl.x, points.bl.y);
            }
            if (points.bl && points.tl) {
                ctx.lineTo(points.tl.x, points.tl.y);
            }
            ctx.stroke();
            ctx.setLineDash([]);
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

function processFrame(time) {
    if (!cw || !ch || !video.videoWidth) {
        requestAnimationFrame(processFrame);
        return;
    }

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
        
        let frame = cv.imread(canvas);
        detectArucoAndDraw(frame);
        frame.delete();
    }

    requestAnimationFrame(processFrame);
}

document.addEventListener("DOMContentLoaded", () => {
    const dialog = document.querySelector("dialog");
    const dialogButton = document.getElementById("dialog-button");
    dialog.showModal();
    dialogButton.addEventListener("click", async () => {
        dialog.close();

        try {
            // Toggles between video test mode and webcam
            if (video.src) {
                startStreamTest();
            } else {
                await startStream();
            }
            
            await document.documentElement.requestFullscreen();

            if (screen.orientation && screen.orientation.lock) {
                screen.orientation.lock("landscape").catch(() => {});
            }
        } catch (err) {
            console.log("Landscape/Stream failed:", err);
            startStreamTest();
        }

        resizeCanvas();
        window.addEventListener("resize", resizeCanvas);
        window.addEventListener("orientationchange", resizeCanvas);
    });
});

function onOpenCvReady() {
    console.log("OpenCV.js is ready.");
    try {
        let dictionary = cv.getPredefinedDictionary(cv.DICT_4X4_50);
        let parameters = new cv.aruco_DetectorParameters();
        let refineParams = new cv.aruco_RefineParameters(10.0, 3.0, true);

        arucoDetector = new cv.aruco_ArucoDetector(dictionary, parameters, refineParams);
        
        frameGray = new cv.Mat();
        isOpenCvReady = true;
    } catch (e) {
        console.error("Failed in starting ArUco detection components", e);
    }
}