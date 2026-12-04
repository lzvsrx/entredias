const message = document.getElementById('communication-message');
const clear = document.getElementById('clear-message');
const say = document.getElementById('say-message');
const stop = document.getElementById('stop-message');
const audio = document.getElementById('communication-audio');
const synthesis = window.speechSynthesis;
const initialMessage = message.textContent;
let voice;
let sentence = '';
let playing;

function stopAudio() {
  if (!playing) return;
  playing = undefined;
  stop.disabled = true;
  synthesis.cancel();
}

function showMessage(value) {
  stopAudio();
  sentence = value;
  message.textContent = sentence || initialMessage;
  clear.disabled = say.disabled = !sentence;
}

for (const button of document.querySelectorAll('[data-phrase]')) {
  button.addEventListener('click', () => showMessage(button.dataset.phrase));
}
clear.addEventListener('click', () => {
  showMessage('');
  document.querySelector('[data-phrase]').focus();
});

if (synthesis) {
  const refreshVoice = () => {
    voice = synthesis.getVoices().find(option => option.localService && /^pt(?:-|$)/i.test(option.lang));
    say.hidden = stop.hidden = !voice;
    audio.hidden = Boolean(voice);
  };
  refreshVoice();
  synthesis.addEventListener('voiceschanged', refreshVoice);
  stop.addEventListener('click', () => {
    stopAudio();
    say.focus();
  });
  say.addEventListener('click', () => {
    if (!voice || !sentence) return;
    stopAudio();
    const speech = new SpeechSynthesisUtterance(sentence);
    speech.lang = voice.lang;
    speech.voice = voice;
    speech.onend = speech.onerror = () => {
      if (playing === speech) {
        playing = undefined;
        if (document.activeElement === stop) say.focus();
        stop.disabled = true;
      }
    };
    playing = speech;
    stop.disabled = false;
    synthesis.speak(speech);
  });
}
window.addEventListener('pagehide', () => showMessage(''));
