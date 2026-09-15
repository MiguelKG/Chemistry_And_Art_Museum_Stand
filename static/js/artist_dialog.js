document.addEventListener('DOMContentLoaded', () => {
    const dialog = document.getElementById('artist-dialog');
    const closeBtn = document.getElementById('artist-dialog-close');

    dialog.addEventListener('close', () => {
        Accessibility.setActiveRegion('painting');
    });

    closeBtn.addEventListener('click', () => {
        dialog.close();
    });
});