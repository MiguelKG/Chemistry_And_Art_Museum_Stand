class MoleculeViewer extends HTMLElement {
    connectedCallback() {
        this._viewer = null;
        this._currentContent = null;
        this._currentExtension = null;
    }

    init() {
        if (this._viewer) return;
        this._viewer = $3Dmol.createViewer(this, { backgroundColor: '#070a12' });
    }

    load(content, extension) {
        this._currentContent = content;
        this._currentExtension = extension;
        if (!document.getElementById('molecule-dialog').open) {
            return;
        }
        this._loadFile(content, extension);
    }

    _loadFile(content, extension) {
        const format = extension === 'cif' ? 'cif' : 'sdf';

        this._viewer.clear();
        this._viewer.addModel(content, format);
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

    openBtn.addEventListener('click', () => {
        dialog.showModal();
        requestAnimationFrame(() => {
            viewer.init();
            viewer._viewer.resize();
            if (viewer._currentContent) {
                viewer._loadFile(viewer._currentContent, viewer._currentExtension);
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

const moleculeCache = {};

function preloadMolecules(pigments) {
    for (const p of pigments) {
        if (!p.compound?.molecule_filename) continue;
        const filename = p.compound.molecule_filename;
        if (moleculeCache[filename]) continue;
        const path = `/static/molecules/${filename}`;
        fetch(path)
            .then(r => r.text())
            .then(content => { moleculeCache[filename] = content; })
            .catch(err => console.error('Error pre-loading molecule:', err));
    }
}

function loadMolecule(name, filename) {
    const viewer = document.getElementById('molecule-viewer');
    const nameLabel = document.getElementById('molecule-dialog-name');
    const extension = filename.split('.').pop();

    nameLabel.textContent = name;

    if (moleculeCache[filename]) {
        viewer.load(moleculeCache[filename], extension);
        return;
    }

    fetch(`/static/molecules/${filename}`)
        .then(r => r.text())
        .then(content => {
            moleculeCache[filename] = content;
            viewer.load(content, extension);
        })
        .catch(err => console.error('Error loading molecule file:', err));
}