const video = document.getElementById('cam_input');
const canvas = document.getElementById('analysis_canvas');
const ctx = canvas.getContext('2d');

document.addEventListener("DOMContentLoaded", () => {
    const dialog = document.querySelector("dialog");
    const dialogButton = document.getElementById("dialog-button");
    dialog.showModal()
    dialogButton.addEventListener("click", async () => {
        dialog.close();

        try {
            await document.documentElement.requestFullscreen();
            if (screen.orientation && screen.orientation.lock) {
                screen.orientation.lock("landscape").catch(() => {});
            }
            await startStream();
        } catch (err) {
            console.log("Lanscape failed:", err);
            await startStream();
        }
    });
});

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

function processFrame() {
    const container = canvas.parentElement;

    const cw = container.clientWidth;
    const ch = container.clientHeight;

    const dpr = window.devicePixelRatio || 1;

    canvas.width = cw * dpr;
    canvas.height = ch * dpr;

    canvas.style.width = cw + "px";
    canvas.style.height = ch + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const vw = video.videoWidth;
    const vh = video.videoHeight;

    const scale = Math.max(cw / vw, ch / vh);

    const newW = vw * scale;
    const newH = vh * scale;

    const offsetX = (cw - newW) / 2;
    const offsetY = (ch - newH) / 2;

    ctx.drawImage(video, offsetX, offsetY, newW, newH);

    requestAnimationFrame(processFrame);
}