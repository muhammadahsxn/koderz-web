// The sounds of the game. The browser makes them itself, so we need no sound files
let audio; // the browser's sound machine, made when the first sound plays

// Plays one tone. frequency = how high, length and delay in seconds
export function beep(frequency, length = 0.09, delay = 0) {
    if (localStorage.getItem("koderz-sound") === "false") return; // the player turned the sound off
    audio ??= new AudioContext(); // ??= means: only if it does not exist yet
    const at = audio.currentTime + delay;

    const tone = audio.createOscillator(); // makes the tone
    const volume = audio.createGain();     // controls how loud it is
    tone.type = "triangle";
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0.09, at);                             // start soft
    volume.gain.exponentialRampToValueAtTime(0.001, at + length);     // and fade away

    tone.connect(volume).connect(audio.destination); // tone -> volume -> speakers
    tone.start(at);
    tone.stop(at + length);
}
