(function () {
  const G = (window.OurGame = window.OurGame || {});

  class AudioManager {
    constructor() {
      this.tracks = G.MUSIC_TRACKS;
      this.trackById = new Map(this.tracks.map((t) => [t.id, t]));
      this.musicAudio = new Audio();
      this.musicAudio.preload = 'auto';
      this.voiceAudio = new Audio();
      this.voiceAudio.preload = 'metadata';

      this.unlocked = false;
      this.muted = false;
      this.baseMusicVolume = 0.34;
      this.currentVolume = this.baseMusicVolume;
      this.targetVolume = this.baseMusicVolume;
      this.fadeTimer = null;

      this.currentPlaylist = ['t01', 't02', 't03'];
      this.currentTrackId = 't01';
      this.isMusicPlaying = false;
      this.musicPausedForVoice = false;

      this.activeVoiceId = null;
      this.voiceListeners = new Set();
      this.musicListeners = new Set();

      this.canControlVolume = true;
      try {
        const probe = new Audio();
        probe.volume = 0.42;
        this.canControlVolume = Math.abs(probe.volume - 0.42) < 0.05;
      } catch (_) {
        this.canControlVolume = false;
      }

      this.sfxCtx = null;
      this.lastStepAt = 0;
      this._bindEvents();
    }

    _bindEvents() {
      this.musicAudio.addEventListener('ended', () => {
        this.nextTrack();
      });

      this.musicAudio.addEventListener('play', () => {
        this.isMusicPlaying = true;
        this._emitMusic();
      });

      this.musicAudio.addEventListener('pause', () => {
        this.isMusicPlaying = false;
        this._emitMusic();
      });

      const emitVoice = () => this._emitVoice();
      this.voiceAudio.addEventListener('timeupdate', emitVoice);
      this.voiceAudio.addEventListener('play', () => {
        this._duckMusic(true);
        emitVoice();
      });
      this.voiceAudio.addEventListener('pause', () => {
        this._duckMusic(false);
        emitVoice();
      });
      this.voiceAudio.addEventListener('ended', () => {
        this.activeVoiceId = null;
        this._duckMusic(false);
        emitVoice();
      });
    }

    onMusicChange(fn) {
      this.musicListeners.add(fn);
      return () => this.musicListeners.delete(fn);
    }

    onVoiceChange(fn) {
      this.voiceListeners.add(fn);
      return () => this.voiceListeners.delete(fn);
    }

    _emitMusic() {
      const t = this.getCurrentTrack();
      this.musicListeners.forEach((fn) => fn(t, this.isMusicPlaying, this.muted));
    }

    _emitVoice() {
      const state = {
        id: this.activeVoiceId,
        playing: !this.voiceAudio.paused && !this.voiceAudio.ended && !!this.activeVoiceId,
        currentTime: this.voiceAudio.currentTime || 0,
        duration: Number.isFinite(this.voiceAudio.duration) && this.voiceAudio.duration > 0
          ? this.voiceAudio.duration
          : (G.VOICES[this.activeVoiceId]?.duration || 0)
      };
      this.voiceListeners.forEach((fn) => fn(state));
    }

    getCurrentTrack() {
      return this.trackById.get(this.currentTrackId) || this.tracks[0];
    }

    unlockAndStart() {
      this.unlocked = true;
      if (!this.sfxCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) {
          try {
            this.sfxCtx = new Ctx();
            if (this.sfxCtx.state === 'suspended') this.sfxCtx.resume();
          } catch (_) {}
        }
      }
      if (!this.muted && !this.isMusicPlaying && !this.musicPausedForVoice) {
        this.playTrack(this.currentTrackId, true);
      }
    }

    setChapterPlaylist(playlistIds, autoSwitch = true) {
      if (!playlistIds || !playlistIds.length) return;
      this.currentPlaylist = playlistIds.slice();
      if (autoSwitch && !this.currentPlaylist.includes(this.currentTrackId)) {
        this.switchTrackSmooth(this.currentPlaylist[0]);
      }
    }

    playTrack(trackId, fadeIn = false) {
      const track = this.trackById.get(trackId) || this.tracks[0];
      if (!track) return;
      const sameSrc = this.currentTrackId === track.id && this.musicAudio.src && this.musicAudio.src.endsWith(track.src.replace('./', ''));
      this.currentTrackId = track.id;
      if (!sameSrc) {
        this.musicAudio.src = track.src;
      }
      if (this.muted) {
        this.musicAudio.pause();
        this._emitMusic();
        return;
      }
      if (fadeIn && this.canControlVolume) {
        this.currentVolume = 0.02;
        this.musicAudio.volume = 0.02;
        this._rampVolume(this.baseMusicVolume, 900);
      } else {
        this.currentVolume = this.baseMusicVolume;
        this.musicAudio.volume = this.baseMusicVolume;
      }
      const p = this.musicAudio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
      this._emitMusic();
    }

    switchTrackSmooth(trackId) {
      const track = this.trackById.get(trackId);
      if (!track) return;
      if (!this.unlocked || this.muted || this.musicAudio.paused || !this.canControlVolume) {
        this.currentTrackId = track.id;
        if (this.unlocked && !this.muted) {
          this.playTrack(track.id, true);
        } else {
          this._emitMusic();
        }
        return;
      }
      this._rampVolume(0.01, 450, () => {
        this.playTrack(track.id, true);
      });
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.muted) {
        this.musicAudio.pause();
        this.stopVoice();
      } else {
        this.unlocked = true;
        this.playTrack(this.currentTrackId, true);
      }
      this._emitMusic();
      return this.muted;
    }

    toggleMusicPlayPause() {
      this.unlocked = true;
      if (this.muted) {
        this.muted = false;
      }
      if (this.musicAudio.paused) {
        this.playTrack(this.currentTrackId, true);
      } else {
        this.musicAudio.pause();
      }
      this._emitMusic();
    }

    nextTrack() {
      const list = this.currentPlaylist.length ? this.currentPlaylist : this.tracks.map((t) => t.id);
      const idx = list.indexOf(this.currentTrackId);
      const nextId = list[(idx + 1) % list.length];
      this.switchTrackSmooth(nextId);
    }

    prevTrack() {
      const list = this.currentPlaylist.length ? this.currentPlaylist : this.tracks.map((t) => t.id);
      const idx = list.indexOf(this.currentTrackId);
      const prevId = list[(idx - 1 + list.length) % list.length];
      this.switchTrackSmooth(prevId);
    }

    _rampVolume(target, durationMs, onDone) {
      if (!this.canControlVolume) {
        if (onDone) onDone();
        return;
      }
      if (this.fadeTimer) clearInterval(this.fadeTimer);
      this.targetVolume = target;
      const start = this.musicAudio.volume;
      const steps = Math.max(1, Math.round(durationMs / 40));
      let step = 0;
      this.fadeTimer = setInterval(() => {
        step++;
        const t = Math.min(1, step / steps);
        this.currentVolume = start + (target - start) * t;
        this.musicAudio.volume = Math.max(0, Math.min(1, this.currentVolume));
        if (t >= 1) {
          clearInterval(this.fadeTimer);
          this.fadeTimer = null;
          if (onDone) onDone();
        }
      }, 40);
    }

    _duckMusic(duck) {
      if (duck) {
        if (!this.canControlVolume) {
          if (!this.musicAudio.paused) {
            this.musicPausedForVoice = true;
            this.musicAudio.pause();
          }
        } else if (!this.musicAudio.paused) {
          this._rampVolume(0.06, 260);
        }
      } else {
        if (this.musicPausedForVoice) {
          this.musicPausedForVoice = false;
          if (!this.muted) {
            const p = this.musicAudio.play();
            if (p && p.catch) p.catch(() => {});
          }
        } else if (this.canControlVolume && !this.musicAudio.paused && !this.muted) {
          this._rampVolume(this.baseMusicVolume, 450);
        }
      }
    }

    toggleVoice(voiceId) {
      const v = G.VOICES[voiceId];
      if (!v) return;
      this.unlocked = true;
      if (this.muted) {
        this.muted = false;
      }
      if (this.activeVoiceId === voiceId) {
        if (this.voiceAudio.paused) {
          this.voiceAudio.play().catch(() => {});
        } else {
          this.voiceAudio.pause();
        }
        return;
      }
      this.activeVoiceId = voiceId;
      this.voiceAudio.src = v.src;
      this.voiceAudio.currentTime = 0;
      this.voiceAudio.play().catch(() => {});
      this._emitVoice();
    }

    seekVoice(voiceId, ratio) {
      const v = G.VOICES[voiceId];
      if (!v) return;
      const clamped = Math.max(0, Math.min(0.99, ratio));
      if (this.activeVoiceId !== voiceId) {
        this.activeVoiceId = voiceId;
        this.voiceAudio.src = v.src;
      }
      const dur = Number.isFinite(this.voiceAudio.duration) && this.voiceAudio.duration > 0
        ? this.voiceAudio.duration
        : v.duration;
      this.voiceAudio.currentTime = clamped * dur;
      this._emitVoice();
    }

    stopVoice() {
      if (!this.voiceAudio.paused) {
        this.voiceAudio.pause();
      }
      this.activeVoiceId = null;
      this._duckMusic(false);
      this._emitVoice();
    }

    playStep() {
      const nowMs = performance.now();
      if (nowMs - this.lastStepAt < 280) return;
      this.lastStepAt = nowMs;
      this.playSfx('step');
    }

    playSfx(type) {
      if (this.muted || !this.sfxCtx) return;
      try {
        if (this.sfxCtx.state === 'suspended') this.sfxCtx.resume();
        const now = this.sfxCtx.currentTime;

        const playTone = (freqStart, freqEnd, dur, wave = 'triangle', vol = 0.06, delay = 0) => {
          const osc = this.sfxCtx.createOscillator();
          const gain = this.sfxCtx.createGain();
          osc.type = wave;
          osc.frequency.setValueAtTime(freqStart, now + delay);
          if (freqEnd !== freqStart) {
            osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + delay + dur);
          }
          gain.gain.setValueAtTime(0.0001, now + delay);
          gain.gain.linearRampToValueAtTime(vol, now + delay + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
          osc.connect(gain);
          gain.connect(this.sfxCtx.destination);
          osc.start(now + delay);
          osc.stop(now + delay + dur + 0.02);
        };

        if (type === 'click') {
          playTone(620, 480, 0.055, 'triangle', 0.04);
        } else if (type === 'step') {
          playTone(170 + Math.random() * 35, 110, 0.045, 'triangle', 0.022);
        } else if (type === 'open') {
          playTone(523.25, 783.99, 0.14, 'triangle', 0.065);
        } else if (type === 'chest') {
          playTone(440, 440, 0.07, 'square', 0.035, 0);
          playTone(554.37, 554.37, 0.07, 'square', 0.035, 0.07);
          playTone(659.25, 659.25, 0.14, 'square', 0.035, 0.14);
        } else if (type === 'meow') {
          playTone(680, 960, 0.09, 'sine', 0.07, 0);
          playTone(960, 520, 0.16, 'sine', 0.06, 0.08);
        } else if (type === 'heart' || type === 'hug') {
          playTone(659.25, 880, 0.12, 'sine', 0.06, 0);
          playTone(880, 1046.5, 0.15, 'triangle', 0.05, 0.09);
        } else if (type === 'collect') {
          playTone(740, 1046.5, 0.1, 'triangle', 0.055, 0);
        } else if (type === 'hit') {
          playTone(210, 95, 0.18, 'sawtooth', 0.05, 0);
        } else if (type === 'win') {
          playTone(523.25, 523.25, 0.1, 'triangle', 0.06, 0);
          playTone(659.25, 659.25, 0.1, 'triangle', 0.06, 0.09);
          playTone(783.99, 783.99, 0.1, 'triangle', 0.06, 0.18);
          playTone(1046.5, 1046.5, 0.25, 'triangle', 0.07, 0.27);
        } else if (type === 'chime') {
          playTone(987.77, 1318.5, 0.14, 'sine', 0.035, 0);
        }
      } catch (_) {}
    }
  }

  G.AudioManager = AudioManager;
})();
