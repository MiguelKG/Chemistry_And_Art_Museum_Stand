PaintingSync.start(data => {
    const imgElement = document.querySelector('.painting');
    if (imgElement) imgElement.src = data.image_url;
});