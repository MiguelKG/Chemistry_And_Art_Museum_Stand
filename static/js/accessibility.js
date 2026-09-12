(function () {
    'use strict';

    const STORAGE_KEY = 'a11y-tts-enabled';
    const PAINTING_INFO_ID = 'painting-info';

    let enabled = localStorage.getItem(STORAGE_KEY) === 'true';
    let lastSpokenPigmentId = null;
    const a11yButton = document.getElementById('a11y-toggle-button');

    function speak(text, force = false) {
        if (!enabled && !force) return;
        if (!('speechSynthesis' in window) || !text) return;

        window.speechSynthesis.cancel();

        const MAX_CHUNK_LENGTH = 200;
        const sentences = text.match(/[^.!?]+[.!?]*\s*/g) || [text];

        const chunks = [];
        let current = '';
        sentences.forEach(sentence => {
            if ((current + sentence).length > MAX_CHUNK_LENGTH && current) {
                chunks.push(current);
                current = sentence;
            } else {
                current += sentence;
            }
        });
        if (current) chunks.push(current);

        chunks.forEach(chunk => {
            const utterance = new SpeechSynthesisUtterance(chunk.trim());
            utterance.lang = 'pt-BR';
            utterance.rate = 1;
            utterance.pitch = 1;
            window.speechSynthesis.speak(utterance);
        });
    }

    function stopSpeaking() {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
    }

    function isVisible(el) {
        return !el.hidden && el.style.display !== 'none';
    }

    function getElementTTSText(node, force = false) {
        if (!enabled && !force) return '';

        if (!isVisible(node)) return '';

        const altText = node.dataset.ttsAlt;

        if (altText) {
            return altText.trim();
        } else if (node.tagName === 'IMG') {
            if (node.alt && node.alt.trim()) return node.alt.trim();
        } else {
            const text = node.textContent.trim();
            if (text) return text;
        }
        return '';
    }

    function readContainer(containerEl) {
        if (!enabled || !containerEl) return;

        const nodes = containerEl.querySelectorAll('[data-tts]');
        const parts = [];

        nodes.forEach(node => {
            const text = (getElementTTSText(node));
            if (text) parts.push(text);
        });

        speak(parts.join('. '));
    }

    function readPaintingInfo() {
        readContainer(document.getElementById(PAINTING_INFO_ID));
    }

    function setEnabled(value) {
        enabled = value;
        localStorage.setItem(STORAGE_KEY, enabled);
        updateToggleButtonLabel();

        if (enabled) {
            readPaintingInfo();
        } else {
            stopSpeaking();
        }

        document.dispatchEvent(new CustomEvent('a11y:toggled', { detail: { enabled } }));
    }

    function toggle() {
        setEnabled(!enabled);
    }

    function isEnabled() {
        return enabled;
    }

    function updateToggleButtonLabel() {
        if (!a11yButton) return;
        a11yButton.textContent = enabled ? '🔊 Áudio' : '🔇 Áudio';
        a11yButton.setAttribute('aria-pressed', String(enabled));
        
        const altText = enabled ? 'Desativar modo de texto para fala' : 'Ativar modo de texto para fala';
        a11yButton.setAttribute('data-tts-alt', altText);
    }

    function handlePigmentSelected(e) {
        if (!enabled) return;

        const { id, container } = e.detail || {};
        if (!container) return;

        if (id !== undefined && id === lastSpokenPigmentId) return;
        lastSpokenPigmentId = id;

        readContainer(container);
    }

    function handleReadContainer(e) {
        const { container } = e.detail || {};
        readContainer(container);
    }

    function resetPigmentMemory() {
        lastSpokenPigmentId = null;
    }

    function setupDialogObservers() {
        const dialogs = document.querySelectorAll('dialog');

        dialogs.forEach(dialog => {
            // close dialog
            dialog.addEventListener('close', () => {
                stopSpeaking();
                Accessibility.resetPigmentMemory();
                
                if (dialog.id === 'molecule-dialog' && document.body.classList.contains('info-expanded')) {
                    readContainer(document.querySelector('.info-container'));
                } else {
                    readPaintingInfo();
                }
            });

            // open dialog
            const observer = new MutationObserver(() => {
                if (dialog.open) {
                    stopSpeaking();
                    readContainer(dialog);
                }
            });

            observer.observe(dialog, { attributes: true, attributeFilter: ['open'] });
        });
    }

    // Initialization

    document.addEventListener('DOMContentLoaded', () => {
        updateToggleButtonLabel();

        if (a11yButton) {
            a11yButton.addEventListener('click', toggle);
        }

        setupDialogObservers();
    });

    document.addEventListener('a11y:pigment-selected', handlePigmentSelected);
    document.addEventListener('a11y:read-container', handleReadContainer);

    window.Accessibility = {
        isEnabled,
        setEnabled,
        toggle,
        speak,
        stopSpeaking,
        readContainer,
        readPaintingInfo,
        resetPigmentMemory
    };

    const buttonsToRead = document.querySelectorAll('button:not(#a11y-toggle-button)');

    buttonsToRead.forEach(button => {
        if (!button) return;

        button.addEventListener('mouseenter', () => {
            speak(getElementTTSText(button));
        });
    });

    a11yButton.addEventListener('mouseenter', () => {
        speak(getElementTTSText(a11yButton, true), true);
    });

})();