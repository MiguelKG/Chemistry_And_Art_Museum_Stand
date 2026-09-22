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

        this._updateMoleculeLabel();
    }

    _updateMoleculeLabel() {
        const model = this._viewer.getModel();
        const atoms = model.selectedAtoms({});

        const seen = new Map();
        atoms.forEach(atom => {
            if (!seen.has(atom.elem)) {
                const hex = "#" + (atom.color).toString(16).padStart(6, '0');
                seen.set(atom.elem, hex);
            }
        });

        document.dispatchEvent(new CustomEvent('molecule-label-update', {
            detail: { label: Array.from(seen, ([element, color]) => ({ element, color })) }
        }));
    }

    clear() {
        if (!this._viewer) return;
        this._viewer.spin(false);
        this._viewer.clear();
        this._viewer.render();

        document.dispatchEvent(new CustomEvent('molecule-label-update', { detail: { label: [] } }));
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

    function closeMoleculeDialog() {
        viewer.clear();
        dialog.close();
    }

    closeBtn.addEventListener('click', () => {
        closeMoleculeDialog();
    });

    dialog.addEventListener('cancel', () => {
        viewer.clear();
    });

    dialog.addEventListener('close', () => {
        document.dispatchEvent(new CustomEvent('molecule-close'));

        const isExpanded = document.body.classList.contains('info-expanded');
        Accessibility.setActiveRegion(isExpanded ? 'pigment' : 'painting');
    });

    dialog.addEventListener('click', (e) => {
        if (e.target === dialog) {
            closeMoleculeDialog();
        }
    });

    document.addEventListener('molecule-label-update', (e) => {
        const ELEMENT_NAMES = {
            // Non-metals
            H: 'Hidrogênio',
            C: 'Carbono',
            N: 'Nitrogênio',
            O: 'Oxigênio',
            P: 'Fósforo',
            S: 'Enxofre',
            Se: 'Selênio',
            
            // Halogens
            F: 'Flúor',
            Cl: 'Cloro',
            Br: 'Bromo',
            I: 'Iodo',
            
            // Noble gases
            He: 'Hélio',
            Ne: 'Neônio',
            Ar: 'Argônio',
            Kr: 'Criptônio',
            Xe: 'Xenônio',
            Rn: 'Radônio',
            
            // Alkali metals
            Li: 'Lítio',
            Na: 'Sódio',
            K: 'Potássio',
            Rb: 'Rubídio',
            Cs: 'Césio',
            Fr: 'Frâncio',
            
            // Alkaline earth metals
            Be: 'Berílio',
            Mg: 'Magnésio',
            Ca: 'Cálcio',
            Sr: 'Estrôncio',
            Ba: 'Bário',
            Ra: 'Rádio',
            
            // Common and important transition metals
            Sc: 'Escândio',
            Ti: 'Titânio',
            V: 'Vanádio',
            Cr: 'Cromo',
            Mn: 'Manganês',
            Fe: 'Ferro',
            Co: 'Cobalto',
            Ni: 'Níquel',
            Cu: 'Cobre',
            Zn: 'Zinco',
            Y: 'Ítrio',
            Zr: 'Zircônio',
            Nb: 'Nióbio',
            Mo: 'Molibdênio',
            Tc: 'Tecnécio',
            Ru: 'Rutênio',
            Rh: 'Ródio',
            Pd: 'Paládio',
            Ag: 'Prata',
            Cd: 'Cádmio',
            Hf: 'Háfnio',
            Ta: 'Tântalo',
            W: 'Tungstênio',
            Re: 'Rênio',
            Os: 'Ósmio',
            Ir: 'Irídio',
            Pt: 'Platina',
            Au: 'Ouro',
            Hg: 'Mercúrio',
            
            // Representative / Post-transition metals
            Al: 'Alumínio',
            Ga: 'Gálio',
            In: 'Índio',
            Sn: 'Estanho',
            Tl: 'Tálio',
            Pb: 'Chumbo',
            Bi: 'Bismuto',
            Po: 'Polônio',
            Fl: 'Fleróvio',
            
            // Metalloids
            B: 'Boro',
            Si: 'Silício',
            Ge: 'Germânio',
            As: 'Arsênio',
            Sb: 'Antimônio',
            Te: 'Telúrio',
            At: 'Astato'
        };

        const labelDiv = document.getElementById('molecule-label');
        labelDiv.innerHTML = '';
        e.detail.label.forEach(({ element, color }) => {
            const item = document.createElement('div');
            item.className = 'molecule-label-item';
            item.style.backgroundColor = color;
            const fullName = ELEMENT_NAMES[element] || element;
            item.innerHTML = `<span class="molecule-label-fullname">${fullName}</span> <span class="molecule-label-symbol">(${element})</span>`;
            labelDiv.appendChild(item);
        });

        const names = e.detail.label.map(({ element }) => ELEMENT_NAMES[element] || element);
        if (names.length && window.Accessibility) {
            labelDiv.dataset.ttsAlt = "Modelo 3D de uma molécula formada por átomos de " + names.join(", ") + ".";
            Accessibility.setActiveRegion('molecule');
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