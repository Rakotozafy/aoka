// src/utils/soundHelper.ts
export function playSound(type: 'QUINE' | 'DOUBLE_QUINE' | 'CARTON_PLEIN') {
    try {
        // Optionnel : Utiliser un contexte audio Web API pour générer un son de victoire sans fichier externe
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContext) return;
        const ctx = new AudioContext();

        const playTone = (freq: number, start: number, duration: number) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.1, ctx.currentTime + start);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(ctx.currentTime + start);
            osc.stop(ctx.currentTime + start + duration);
        };

        if (type === 'QUINE') {
            // Son court de succès (2 notes)
            playTone(523.25, 0, 0.15); // Do
            playTone(659.25, 0.15, 0.25); // Mi
        } else if (type === 'DOUBLE_QUINE') {
            // Son plus dynamique (3 notes)
            playTone(523.25, 0, 0.15);
            playTone(659.25, 0.15, 0.15);
            playTone(783.99, 0.3, 0.3); // Sol
        } else if (type === 'CARTON_PLEIN') {
            // Fanfare triomphante (4 notes)
            playTone(523.25, 0, 0.12);
            playTone(659.25, 0.12, 0.12);
            playTone(783.99, 0.24, 0.12);
            playTone(1046.50, 0.36, 0.4); // Do aigu
        }
    } catch (e) {
        console.error("Erreur lecture audio:", e);
    }
}