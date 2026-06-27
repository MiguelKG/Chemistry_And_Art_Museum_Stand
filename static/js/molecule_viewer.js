class MoleculeViewer extends HTMLElement {
    connectedCallback() {
        this._viewer = null;
        this._pendingSdf = null;
    }

    init() {
        if (this._viewer) return;
        this._viewer = $3Dmol.createViewer(this, { backgroundColor: '#111111' });
    }

    load(sdf) {
        if (!document.getElementById('molecule-dialog').open) {
            this._pendingSdf = sdf;
            return;
        }
        this._loadSdf(sdf);
    }

    _loadSdf(sdf) {
        this._viewer.clear();
        this._viewer.addModel(sdf, 'sdf');
        this._viewer.setStyle({}, { stick: { radius: 0.15 }, sphere: { scale: 0.25 } });
        this._viewer.zoomTo();
        this._viewer.render();
        this._viewer.spin(true);
    }


    clear() {
        if (!this._viewer) return;
        this._viewer.clear();
        this._viewer.render();
        this._viewer.spin(false);
    }
}

customElements.define('molecule-viewer', MoleculeViewer);

document.addEventListener('DOMContentLoaded', () => {
    const dialog = document.getElementById('molecule-dialog');
    const viewer = document.getElementById('molecule-viewer');
    const closeBtn = document.getElementById('molecule-dialog-close');
    const openBtn = document.getElementById('molecule-view-button');
    const nameLabel = document.getElementById('molecule-dialog-name');

    openBtn.addEventListener('click', () => {
        dialog.showModal();
        requestAnimationFrame(() => {
            viewer.init();
            viewer._viewer.resize();
            if (viewer._pendingSdf) {
                viewer._loadSdf(viewer._pendingSdf);
                viewer._pendingSdf = null;
            }
        });
        document.dispatchEvent(new CustomEvent('molecule-open'));
    });

    closeBtn.addEventListener('click', () => {
        dialog.close();
        viewer.clear();
        document.dispatchEvent(new CustomEvent('molecule-close'));
    });

    dialog.addEventListener('click', (e) => {
        if (e.target === dialog) {
            dialog.close();
            viewer.clear();
            document.dispatchEvent(new CustomEvent('molecule-close'));
        }
    });
});


function loadMolecule(name, sdfPath) {
    const viewer = document.getElementById('molecule-viewer');
    const nameLabel = document.getElementById('molecule-dialog-name');
    const openBtn = document.getElementById('molecule-view-button');

    nameLabel.textContent = name;
    openBtn.removeAttribute('hidden');

    fetch(sdfPath)
        .then(r => r.text())
        .then(sdf => viewer.load(sdf))
        .catch(err => console.error('Erro ao carregar SDF:', err));
}