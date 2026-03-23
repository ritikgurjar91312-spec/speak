const synth = window.speechSynthesis;
const status = document.getElementById('tts-status');
const rateInput = document.getElementById('rate');
const voiceSelect = document.getElementById('voice-select');
let voices = [];

// ── Voice Selector ──
function loadVoices() {
    voices = synth.getVoices();
    voiceSelect.innerHTML = '';
    voices.forEach((v, i) => {
        const opt = document.createElement('option');
        opt.value = i;
        opt.textContent = `${v.name} (${v.lang})`;
        voiceSelect.appendChild(opt);
    });
}
loadVoices();
speechSynthesis.onvoiceschanged = loadVoices;

// ── Highlight helpers ──
let activeSection = null;

function highlightSection(id) {
    clearHighlight();
    if (!id) return;
    activeSection = document.getElementById(id);
    if (activeSection) activeSection.classList.add('tts-highlight');
}

function clearHighlight() {
    if (activeSection) activeSection.classList.remove('tts-highlight');
    activeSection = null;
}

// ── Speak ──
function speak(text, sectionId = null) {
    synth.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.rate = parseFloat(rateInput.value);
    if (voices[voiceSelect.value]) utt.voice = voices[voiceSelect.value];
    utt.onstart = () => { status.textContent = '▶ Speaking...'; highlightSection(sectionId); };
    utt.onend   = () => { status.textContent = ''; clearHighlight(); };
    utt.onerror = () => { status.textContent = '⚠ Error'; clearHighlight(); };
    synth.speak(utt);
}

function sectionText(id) {
    return document.getElementById(id).innerText;
}

// ── Controls ──
document.getElementById('btn-read-all').addEventListener('click', () => {
    const sections = ['about', 'skills', 'education', 'projects', 'certifications', 'contact'];
    const text = sections.map(sectionText).join('. ');
    speak(text, null);
});

document.getElementById('btn-pause').addEventListener('click', () => {
    if (synth.paused) {
        synth.resume();
        status.textContent = '▶ Speaking...';
    } else if (synth.speaking) {
        synth.pause();
        status.textContent = '⏸ Paused';
    }
});

document.getElementById('btn-stop').addEventListener('click', () => {
    synth.cancel();
    status.textContent = '';
    clearHighlight();
});

// Per-section buttons
document.querySelectorAll('.read-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const id = btn.dataset.section;
        speak(sectionText(id), id);
    });
});

// ── Dark / Light Theme Toggle ──
const themeBtn = document.getElementById('theme-toggle');
themeBtn.addEventListener('click', () => {
    const html = document.documentElement;
    const isDark = html.getAttribute('data-theme') === 'dark';
    html.setAttribute('data-theme', isDark ? 'light' : 'dark');
    themeBtn.textContent = isDark ? '🌙' : '☀️';
});
