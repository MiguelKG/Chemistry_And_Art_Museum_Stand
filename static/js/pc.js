function positionArucos() {
    const img = document.querySelector(".painting");
    const rect = img.getBoundingClientRect();

    const markers = {
        tl: document.querySelector(".aruco.tl"),
        tr: document.querySelector(".aruco.tr"),
        bl: document.querySelector(".aruco.bl"),
        br: document.querySelector(".aruco.br"),
    };

    const aruco_size = 30;

    // top-left
    markers.tl.style.left = rect.left - aruco_size + "px";
    markers.tl.style.top = rect.top - aruco_size + "px";

    // top-right
    markers.tr.style.left = rect.right + "px";
    markers.tr.style.top = rect.top - aruco_size + "px";

    // bottom-left
    markers.bl.style.left = rect.left - aruco_size + "px";
    markers.bl.style.top = rect.bottom + "px";

    // bottom-right
    markers.br.style.left = rect.right + "px";
    markers.br.style.top = rect.bottom + "px";
}

window.addEventListener("resize", positionArucos);
window.addEventListener("load", positionArucos);

setInterval(positionArucos, 50); // garante estabilidade em animações