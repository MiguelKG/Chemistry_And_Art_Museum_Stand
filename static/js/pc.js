function positionArucos() {
    const img = document.querySelector(".painting");
    
    if (!img || img.clientWidth === 0) return;

    const rect = img.getBoundingClientRect();

    const markers = {
        tl: document.querySelector(".aruco.tl"),
        tr: document.querySelector(".aruco.tr"),
        bl: document.querySelector(".aruco.bl"),
        br: document.querySelector(".aruco.br"),
    };

    const aruco_percent = 0.08; // 4% of screen width
    const vmin = Math.min(window.innerWidth, window.innerHeight);
    const aruco_size = vmin * aruco_percent;

    // ALTERAÇÃO: Aplicação dinâmica do tamanho calculado aos marcadores
    Object.values(markers).forEach(marker => {
        if (marker) {
            marker.style.width = aruco_size + "px";
            marker.style.height = aruco_size + "px";
        }
    });

    const scrollX = window.scrollX;
    const scrollY = window.scrollY;

    // top-left
    markers.tl.style.left = (rect.left + scrollX - aruco_size) + "px";
    markers.tl.style.top = (rect.top + scrollY - aruco_size) + "px";

    // top-right
    markers.tr.style.left = (rect.right + scrollX) + "px";
    markers.tr.style.top = (rect.top + scrollY - aruco_size) + "px";

    // bottom-left
    markers.bl.style.left = (rect.left + scrollX - aruco_size) + "px";
    markers.bl.style.top = (rect.bottom + scrollY) + "px";

    // bottom-right
    markers.br.style.left = (rect.right + scrollX) + "px";
    markers.br.style.top = (rect.bottom + scrollY) + "px";
}
/*
window.addEventListener("resize", positionArucos);
window.addEventListener("load", positionArucos);

setInterval(positionArucos, 50); // garante estabilidade em animações
*/