// Web Audio API 기반 파스텔 효과음 & 멜로디 합성기 (외부 파일 불필요)

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  setEnabled(val) {
    this.enabled = Boolean(val);
  }

  ensureCtx() {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, startOffset = 0, duration = 0.16, type = 'sine', volume = 0.16) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /** 아이가 이름 터치 시 통통 튀는 실로폰 등원음 */
  playCheckIn() {
    this.playTone(523.25, 0, 0.14, 'triangle', 0.18); // C5
    this.playTone(659.25, 0.08, 0.14, 'triangle', 0.18); // E5
    this.playTone(783.99, 0.16, 0.24, 'triangle', 0.2); // G5
  }

  /** 준비물 체크 톡! 소리 */
  playItemPop() {
    this.playTone(698.46, 0, 0.1, 'sine', 0.16); // F5
    this.playTone(880.0, 0.06, 0.14, 'sine', 0.16); // A5
  }

  /** 해제/취소 부드러운 소리 */
  playUncheck() {
    this.playTone(440, 0, 0.09, 'sine', 0.1);
    this.playTone(349.23, 0.05, 0.11, 'sine', 0.09);
  }

  /** 뽑기 드럼롤 틱 */
  playTick(pitchBoost = 0) {
    this.playTone(420 + pitchBoost * 22, 0, 0.05, 'triangle', 0.1);
  }

  /** 뽑기 당첨 팡파레 */
  playFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, i * 0.09, i === notes.length - 1 ? 0.42 : 0.18, 'triangle', 0.2);
    });
  }

  /** 타이머 종료 따뜻한 실로폰 멜로디 */
  playTimerDone() {
    const melody = [
      [523.25, 0, 0.18],
      [659.25, 0.18, 0.18],
      [783.99, 0.36, 0.18],
      [1046.5, 0.54, 0.36],
      [783.99, 0.92, 0.18],
      [1046.5, 1.1, 0.48],
    ];
    melody.forEach(([f, t, d]) => this.playTone(f, t, d, 'triangle', 0.22));
  }

  /** 소음 경고 부드러운 종소리 */
  playGentleBell() {
    this.playTone(880, 0, 0.35, 'sine', 0.15);
    this.playTone(659.25, 0.22, 0.4, 'sine', 0.12);
  }
}

export const soundEngine = new SoundEngine();
