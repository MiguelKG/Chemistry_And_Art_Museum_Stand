function loadActivePainting() {
    fetch('/api/current-painting-data')
        .then(res => {
            if (!res.ok) throw new Error("Failed to fetch totem data");
            return res.json();
        })
        .then(data => {
            const imgElement = document.querySelector(".painting");
            if (imgElement) {
                imgElement.src = data.image_url;
            }
        })
        .catch(err => console.error("Error fetching active painting data: ", err));
}

loadActivePainting();