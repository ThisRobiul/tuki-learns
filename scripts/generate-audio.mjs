// Historical entry point: the eSpeak pack was retired after v0.2.0.
// This guard prevents accidentally replacing the new narration with the old robotic voice.
console.error('Use scripts/generate-neural-audio.py; exact setup and sources are in docs/VOICE-0.3.0.md.');
process.exitCode = 1;
