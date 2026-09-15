(function () {
    'use strict';

    const STORAGE_KEY = 'a11y-tts-enabled';

    let enabled = localStorage.getItem(STORAGE_KEY) === 'true';
    let activeRegion = null;
    const a11yButton = document.getElementById('a11y-toggle-button');

    const SPEAK_PRIORITY = {
        pigment: 2,
        painting: 2,
        molecule: 3,
        artist: 3,
        portrait: 4,
        welcome: 1,
        loading: 1
    };
    const DEFAULT_PRIORITY = 1;

    let speakDelayTimer = null;
    let activeSpeakPriority = 0;
    let activeSpeakEndTime = 0;
    const MIN_SPEAK_HOLD_MS = 1000;

    function speak(text, priority = DEFAULT_PRIORITY, force = false) {

        console.log("TESTE PRIORIDADE SP = " + priority);

        if (!enabled && !force) return;
        if (!('speechSynthesis' in window) || !text) return;

        const now = performance.now();

        if (priority < activeSpeakPriority && now < activeSpeakEndTime) {
            console.log('[speak] BLOQUEADO por prioridade', { text: text.slice(0, 30), priority, activeSpeakPriority, now, activeSpeakEndTime });
            return;
        }

        const wasSpeaking = window.speechSynthesis.speaking || window.speechSynthesis.pending;
        console.log('[speak] chamando', { text: text.slice(0, 30), priority, wasSpeaking, speaking: window.speechSynthesis.speaking, pending: window.speechSynthesis.pending });
        window.speechSynthesis.cancel();
        clearTimeout(speakDelayTimer);

        activeSpeakPriority = priority;
        activeSpeakEndTime = now + MIN_SPEAK_HOLD_MS;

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

        const enqueue = () => {
            chunks.forEach((chunk, i) => {
                const utterance = new SpeechSynthesisUtterance(chunk.trim());
                utterance.lang = 'pt-BR';
                utterance.rate = 1;
                utterance.pitch = 1;
                utterance.onstart = () => console.log('[speak] utterance INICIOU', i, chunk.slice(0, 30), performance.now());
                utterance.onerror = (e) => console.log('[speak] utterance ERRO', i, chunk.slice(0, 30), e.error);
                utterance.onend = () => console.log('[speak] utterance TERMINOU', i, chunk.slice(0, 30));
                window.speechSynthesis.speak(utterance);
            });
        };

        if (wasSpeaking) {
            speakDelayTimer = setTimeout(enqueue, 50);
        } else {
            enqueue();
        }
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

    function readContainer(containerEl, priority = DEFAULT_PRIORITY, force = false) {
        if (!enabled || !containerEl) return;

        const nodes = containerEl.matches('[data-tts]')
            ? [containerEl, ...containerEl.querySelectorAll('[data-tts]')]
            : containerEl.querySelectorAll('[data-tts]');

        const parts = [];
        nodes.forEach(node => {
            const text = getElementTTSText(node);
            if (text) parts.push(text);
        });

        console.log("TESTE PRIORIDADE RC = " + priority);
        speak(parts.join('. '), priority, force);
    }

    // State machine for what is currently on screen
    function findRegion(regionName) {
        return document.querySelector(`[data-a11y-region="${regionName}"]`);
    }

    function setActiveRegion(regionName) {
        activeRegion = regionName;

        if (!regionName) {
            stopSpeaking();
            return;
        }

        const el = findRegion(regionName);

        console.log("TESTE PRIORIDADE AR = " + (SPEAK_PRIORITY[regionName] ?? DEFAULT_PRIORITY));
        if (el) readContainer(el, SPEAK_PRIORITY[regionName] ?? DEFAULT_PRIORITY);
    }

    function getActiveRegion() {
        return activeRegion;
    }

    function setEnabled(value) {
        enabled = value;
        localStorage.setItem(STORAGE_KEY, enabled);
        updateToggleButtonLabel();

        if (enabled) {
            const el = activeRegion && findRegion(activeRegion);
            if (el) readContainer(el, SPEAK_PRIORITY[activeRegion] ?? DEFAULT_PRIORITY, true);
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

    // Read orientation change message  
    function setupOrientationWatcher() {
        function isPortrait() {
            return window.matchMedia('(orientation: portrait)').matches;
        }

        let lastRegionBeforePortrait = null;
        let wasPortrait = isPortrait();

        if (wasPortrait) {
            lastRegionBeforePortrait = activeRegion ?? 'welcome';
            setActiveRegion('portrait');
        }

        function checkOrientationChange() {
            const nowPortrait = isPortrait();
            if (nowPortrait === wasPortrait) return;
            wasPortrait = nowPortrait;

            if (nowPortrait) {
                lastRegionBeforePortrait = activeRegion;
                setActiveRegion('portrait');
            } else {
                setActiveRegion(lastRegionBeforePortrait);
            }
        }

        window.addEventListener('orientationchange', checkOrientationChange);
        window.addEventListener('resize', checkOrientationChange);
    }

    // Read button on hover
    function setupButtonHints() {
        const buttonsToRead = document.querySelectorAll('button:not(#a11y-toggle-button)');
        const allButtons = document.querySelectorAll('button');

        const BUTTON_SPEAK_COOLDOWN_MS = 500;
        let lastButtonClickTime = 0;

        allButtons.forEach(button => {
            button.addEventListener('click', () => {
                lastButtonClickTime = performance.now();
            });
        });

        function speakButtonHint(button, force = false) {
            const now = performance.now();
            if (now - lastButtonClickTime < BUTTON_SPEAK_COOLDOWN_MS) return;

            speak(getElementTTSText(button, force), DEFAULT_PRIORITY, force);
        }

        buttonsToRead.forEach(button => {
            button.addEventListener('mouseenter', () => {
                speakButtonHint(button);
            });
        });

        if (a11yButton) {
            a11yButton.addEventListener('mouseenter', () => {
                speakButtonHint(a11yButton, true);
            });
        }

        let lastTouchedButton = null;

        document.addEventListener('touchmove', (e) => {
            const touch = e.touches[0];
            if (!touch) return;

            const elAtPoint = document.elementFromPoint(touch.clientX, touch.clientY);
            const button = elAtPoint?.closest('button');

            if (button !== lastTouchedButton) {
                lastTouchedButton = button;
                if (button) {
                    const force = (button.id === 'a11y-toggle-button');
                    speakButtonHint(button, force);
                }
            }
        }, { passive: true });

        document.addEventListener('touchend', () => {
            lastTouchedButton = null;
        });
    }

    // Mobile autoplay unlock: speechSynthesis needs a user gesture before it can speak
    function setupAudioUnlock() {
        document.addEventListener('touchstart', () => {
            if (!enabled || !activeRegion) return;
            const el = findRegion(activeRegion);
            if (el) readContainer(el, SPEAK_PRIORITY[activeRegion] ?? DEFAULT_PRIORITY);
        }, { once: true });
    }

    // Initialization

    document.addEventListener('DOMContentLoaded', () => {
        updateToggleButtonLabel();

        if (a11yButton) {
            a11yButton.addEventListener('click', toggle);
        }

        setupOrientationWatcher();
        setupButtonHints();
        setupAudioUnlock();
    });

    window.Accessibility = {
        isEnabled,
        setEnabled,
        toggle,
        speak,
        stopSpeaking,
        readContainer,
        setActiveRegion,
        getActiveRegion
    };
})();