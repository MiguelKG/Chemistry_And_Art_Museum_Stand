document.addEventListener('DOMContentLoaded', () => {
    const dialog = document.getElementById('artist-dialog');
    const closeBtn = document.getElementById('artist-dialog-close');

    closeBtn.addEventListener('click', () => {
        dialog.close();
    });
});