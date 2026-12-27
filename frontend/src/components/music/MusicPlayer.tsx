import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import "./MusicPlayer.css";
import { apiRequest } from "../../Services/api";

type RepeatMode = "off" | "all" | "one";
type AudioMode = "original" | "studio" | "hall" | "cathedral" | "orbit" | "immersive";

function createImpulseResponse(context: AudioContext, seconds: number, decay: number): AudioBuffer {
  const length = Math.max(1, Math.floor(context.sampleRate * seconds));
  const impulse = context.createBuffer(2, length, context.sampleRate);

  for (let channel = 0; channel < impulse.numberOfChannels; channel += 1) {
    const data = impulse.getChannelData(channel);
    for (let index = 0; index < length; index += 1) {
      const fade = Math.pow(1 - index / length, decay);
      data[index] = (Math.random() * 2 - 1) * fade;
    }
  }

  return impulse;
}

interface EqualizerBand {
  bass: number;
  lowMid: number;
  mid: number;
  highMid: number;
  treble: number;
}

interface SavedSettings {
  equalizer?: Partial<EqualizerBand>;
}

interface MusicPlayerProps {
  title: string;
  artist: string;
  image: string;
  audioUrl: string;
  onNext: () => void;
  onPrevious: () => void;
  shuffle: boolean;
  repeatMode: RepeatMode;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  autoplay: boolean;
  playRequest?: number;
  onPlaybackStarted: () => void;
  songId: number;
  youtubeVideoId?: string | null;
  onOpenYouTube?: (videoId: string) => void;
}

const defaultEqualizer: EqualizerBand = {
  bass: 0,
  lowMid: 0,
  mid: 0,
  highMid: 0,
  treble: 0,
};

function getSavedEqualizer(): EqualizerBand {
  try {
    const saved = localStorage.getItem("minlightSettings");

    if (saved) {
      const settings = JSON.parse(saved) as SavedSettings;
      return { ...defaultEqualizer, ...settings.equalizer };
    }
  } catch (error) {
    console.error("Could not load equalizer settings:", error);
  }

  return defaultEqualizer;
}

function formatTime(time: number): string {
  if (!Number.isFinite(time) || time < 0) return "0:00";

  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);

  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function MusicPlayer({
  title,
  artist,
  image,
  audioUrl,
  onNext,
  onPrevious,
  shuffle,
  repeatMode,
  onToggleShuffle,
  onCycleRepeat,
  autoplay,
  playRequest = 0,
  onPlaybackStarted,
  songId,
  youtubeVideoId,
  onOpenYouTube,
}: MusicPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const filtersRef = useRef<BiquadFilterNode[]>([]);
  const pannerRef = useRef<PannerNode | null>(null);
  const convolverRef = useRef<ConvolverNode | null>(null);
  const dryGainRef = useRef<GainNode | null>(null);
  const wetGainRef = useRef<GainNode | null>(null);
  const impulseResponsesRef = useRef<Record<string, AudioBuffer>>({});
  const equalizerRef = useRef<EqualizerBand>(defaultEqualizer);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.6);
  const [expanded, setExpanded] = useState(false);
  
  // Mobile/tablet swipe gestures for the music player.
  const touchStartY = useRef<number | null>(null);

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStartY.current = event.touches[0].clientY;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartY.current === null) return;
    const difference = touchStartY.current - event.changedTouches[0].clientY;

    if (Math.abs(difference) > 60) {
      setExpanded(difference > 0);
    }

    touchStartY.current = null;
  };

  const [equalizer, setEqualizer] = useState<EqualizerBand>(getSavedEqualizer);

  // Spatial audio and room simulation settings.
  const [audioMode, setAudioMode] = useState<AudioMode>("original");
  const [spatialSpeed, setSpatialSpeed] = useState(0.12);
  const [audioGraphReady, setAudioGraphReady] = useState(false);

  const [lyrics, setLyrics] = useState("");
  const [lyricsDraft, setLyricsDraft] = useState("");
  const [editingLyrics, setEditingLyrics] = useState(false);
  const [savingLyrics, setSavingLyrics] = useState(false);
  const [lyricsMessage, setLyricsMessage] = useState("");

  const [attachedYoutubeId, setAttachedYoutubeId] = useState<string | null>(
    youtubeVideoId ?? null,
  );

  // Initialize the audio equalizer and stereo panner.
  const initializeAudio = useCallback(async () => {
    const audio = audioRef.current;

    if (!audio) return;

    if (!audioContextRef.current) {
      const AudioContextClass =
        window.AudioContext ||
        (
          window as typeof window & {
            webkitAudioContext?: typeof AudioContext;
          }
        ).webkitAudioContext;

      if (!AudioContextClass) {
        throw new Error("Web Audio API is not supported in this browser.");
      }

      const context = new AudioContextClass();
      const source = context.createMediaElementSource(audio);

      const frequencies = [
        { type: "lowshelf" as BiquadFilterType, frequency: 60 },
        { type: "peaking" as BiquadFilterType, frequency: 230, q: 1 },
        { type: "peaking" as BiquadFilterType, frequency: 910, q: 1 },
        { type: "peaking" as BiquadFilterType, frequency: 3600, q: 1 },
        { type: "highshelf" as BiquadFilterType, frequency: 14000 },
      ];

      const filters = frequencies.map((band) => {
        const filter = context.createBiquadFilter();

        filter.type = band.type;
        filter.frequency.value = band.frequency;

        if (band.q !== undefined) {
          filter.Q.value = band.q;
        }

        return filter;
      });

      const convolver = context.createConvolver();
      const dryGain = context.createGain();
      const wetGain = context.createGain();
      const panner = context.createPanner();

      // HRTF spatialization creates front/back and depth cues on headphones.
      panner.panningModel = "HRTF";
      panner.distanceModel = "inverse";
      panner.refDistance = 1;
      panner.maxDistance = 10000;
      panner.rolloffFactor = 0;
      panner.setPosition(0, 0, -1);

      impulseResponsesRef.current = {
        studio: createImpulseResponse(context, 0.75, 3.2),
        hall: createImpulseResponse(context, 2.8, 2.1),
        cathedral: createImpulseResponse(context, 5.5, 1.55),
        immersive: createImpulseResponse(context, 3.2, 1.9),
      };

      source.connect(filters[0]);

      for (let index = 0; index < filters.length - 1; index += 1) {
        filters[index].connect(filters[index + 1]);
      }

      // Equalizer -> dry signal + convolution reverb -> HRTF spatializer -> output.
      const equalizedOutput = filters[filters.length - 1];
      equalizedOutput.connect(dryGain);
      equalizedOutput.connect(convolver);
      convolver.connect(wetGain);
      dryGain.connect(panner);
      wetGain.connect(panner);
      panner.connect(context.destination);

      audioContextRef.current = context;
      filtersRef.current = filters;
      pannerRef.current = panner;
      convolverRef.current = convolver;
      dryGainRef.current = dryGain;
      wetGainRef.current = wetGain;
      setAudioGraphReady(true);

      equalizerRef.current = getSavedEqualizer();

      filters.forEach((filter, index) => {
        const bands: (keyof EqualizerBand)[] = [
          "bass",
          "lowMid",
          "mid",
          "highMid",
          "treble",
        ];

        filter.gain.value = equalizerRef.current[bands[index]];
      });
    }

    if (audioContextRef.current.state === "suspended") {
      await audioContextRef.current.resume();
    }
  }, []);

  const applyAudioMode = useCallback((mode: AudioMode) => {
    const context = audioContextRef.current;
    const dry = dryGainRef.current;
    const wet = wetGainRef.current;
    const convolver = convolverRef.current;
    const panner = pannerRef.current;

    if (!context || !dry || !wet || !convolver || !panner) return;

    const presets: Record<AudioMode, { dry: number; wet: number; impulse: string; spatial: boolean }> = {
      original: { dry: 1, wet: 0, impulse: "studio", spatial: false },
      studio: { dry: 0.88, wet: 0.2, impulse: "studio", spatial: false },
      hall: { dry: 0.7, wet: 0.42, impulse: "hall", spatial: false },
      cathedral: { dry: 0.55, wet: 0.58, impulse: "cathedral", spatial: false },
      orbit: { dry: 1, wet: 0, impulse: "studio", spatial: true },
      immersive: { dry: 0.68, wet: 0.4, impulse: "immersive", spatial: true },
    };
    const preset = presets[mode];
    const now = context.currentTime;

    dry.gain.setTargetAtTime(preset.dry, now, 0.08);
    wet.gain.setTargetAtTime(preset.wet, now, 0.08);
    convolver.buffer = impulseResponsesRef.current[preset.impulse] ?? null;

    if (!preset.spatial) {
      panner.setPosition(0, 0, -1);
    }
  }, []);

  // Apply equalizer settings.
  const applyEqualizer = useCallback((values: EqualizerBand) => {
    const filters = filtersRef.current;
    const context = audioContextRef.current;

    if (!context || filters.length !== 5) return;

    const bands: (keyof EqualizerBand)[] = [
      "bass",
      "lowMid",
      "mid",
      "highMid",
      "treble",
    ];

    bands.forEach((band, index) => {
      filters[index].gain.setTargetAtTime(
        values[band],
        context.currentTime,
        0.02,
      );
    });
  }, []);

  // Load lyrics for the selected song.
  useEffect(() => {
    let active = true;

    void Promise.resolve().then(async () => {
      if (!active) return;

      setLyrics("");
      setLyricsDraft("");
      setEditingLyrics(false);
      setLyricsMessage("");
      setAttachedYoutubeId(youtubeVideoId ?? null);

      if (songId <= 0) {
        setLyricsMessage("Lyrics are available for Minlight releases.");
        return;
      }

      try {
        const response = await apiRequest<{
          lyrics?: string | null;
          youtubeVideoId?: string | null;
        }>(`/songs/${songId}`);

        if (!active) return;

        const savedLyrics = response.data?.lyrics ?? "";

        setLyrics(savedLyrics);
        setLyricsDraft(savedLyrics);
        setAttachedYoutubeId(
          response.data?.youtubeVideoId ?? youtubeVideoId ?? null,
        );
      } catch {
        if (active) {
          setLyricsMessage("Lyrics are not available for this track yet.");
        }
      }
    });

    return () => {
      active = false;
    };
  }, [songId, youtubeVideoId]);

  // Save lyrics.
  const saveLyrics = async () => {
    if (songId <= 0) return;

    try {
      setSavingLyrics(true);
      setLyricsMessage("");

      const response = await apiRequest<{ lyrics?: string | null }>(
        `/songs/${songId}/lyrics`,
        {
          method: "PUT",
          body: JSON.stringify({ lyrics: lyricsDraft }),
        },
      );

      const savedLyrics = response.data?.lyrics ?? lyricsDraft;

      setLyrics(savedLyrics);
      setLyricsDraft(savedLyrics);
      setEditingLyrics(false);
      setLyricsMessage("Lyrics saved.");
    } catch (error) {
      setLyricsMessage(
        error instanceof Error
          ? error.message
          : "Only the song uploader or an admin can save lyrics.",
      );
    } finally {
      setSavingLyrics(false);
    }
  };

  // Listen for equalizer updates from Settings.
  useEffect(() => {
    const handleSettingsUpdate = (event: Event) => {
      const customEvent = event as CustomEvent<Partial<EqualizerBand>>;

      const next = {
        ...defaultEqualizer,
        ...customEvent.detail,
      };

      setEqualizer(next);
    };

    window.addEventListener("minlight-equalizer-update", handleSettingsUpdate);

    return () => {
      window.removeEventListener(
        "minlight-equalizer-update",
        handleSettingsUpdate,
      );
    };
  }, []);

  useEffect(() => {
    equalizerRef.current = equalizer;
    applyEqualizer(equalizer);
  }, [equalizer, applyEqualizer]);

  // Apply room presets whenever the selected mode changes.
  useEffect(() => {
    applyAudioMode(audioMode);
  }, [audioMode, applyAudioMode]);

  // HRTF orbit: move the virtual source around the listener in 3D space.
  // This is more than left/right panning; headphones provide the clearest cues.
  useEffect(() => {
    const spatialMode = audioMode === "orbit" || audioMode === "immersive";
    const context = audioContextRef.current;
    const panner = pannerRef.current;

    if (!spatialMode || !audioGraphReady || !context || !panner) return;

    let animationFrame = 0;
    const startTime = context.currentTime;
    const radius = 1.7;

    const animate = () => {
      const activeContext = audioContextRef.current;
      const activePanner = pannerRef.current;
      if (!activeContext || !activePanner) return;

      const elapsed = activeContext.currentTime - startTime;
      const angle = elapsed * spatialSpeed * Math.PI * 2;
      const x = Math.sin(angle) * radius;
      const z = -Math.cos(angle) * radius;
      const y = Math.sin(angle * 2) * 0.35;
      activePanner.setPosition(x, y, z);

      animationFrame = window.requestAnimationFrame(animate);
    };

    animationFrame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(animationFrame);
  }, [audioMode, spatialSpeed, audioGraphReady]);

  // Clean up audio context.
  useEffect(() => {
    return () => {
      if (audioContextRef.current) {
        void audioContextRef.current.close();
      }
    };
  }, []);

  // Lock background scrolling when expanded.
  useEffect(() => {
    if (!expanded) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setExpanded(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [expanded]);

  const togglePlay = async () => {
    const audio = audioRef.current;

    if (!audio) return;

    if (audio.paused) {
      try {
        await initializeAudio();
        applyAudioMode(audioMode);
        await audio.play();
      } catch (error) {
        console.error("Playback error:", error);
      }
    } else {
      audio.pause();
    }
  };

  // Load and play the selected song.
  useEffect(() => {
    const audio = audioRef.current;

    if (!audio) return;

    audio.pause();
    audio.load();

    setCurrentTime(0);
    setDuration(0);

    if (playRequest === 0) return;

    let cancelled = false;

    const startPlayback = async () => {
      try {
        await initializeAudio();
        applyAudioMode(audioMode);

        if (cancelled) return;

        await audio.play();
      } catch (error) {
        if (!cancelled) {
          console.error("Playback error:", error);
          setIsPlaying(false);
        }
      }
    };

    void startPlayback();

    return () => {
      cancelled = true;
    };
  }, [audioUrl, playRequest, initializeAudio, applyAudioMode, audioMode]);

  const handleSongEnded = () => {
    const audio = audioRef.current;

    if (repeatMode === "one") {
      if (audio) {
        audio.currentTime = 0;
        void audio.play().catch(console.error);
      }
    } else if (repeatMode === "all" || autoplay) {
      onNext();
    } else {
      setIsPlaying(false);
    }
  };

  const handleSeek = (event: ChangeEvent<HTMLInputElement>) => {
    const nextTime = Number(event.target.value);

    if (audioRef.current) {
      audioRef.current.currentTime = nextTime;
      setCurrentTime(nextTime);
    }
  };

  const handleVolumeChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextVolume = Number(event.target.value);

    setVolume(nextVolume);

    if (audioRef.current) {
      audioRef.current.volume = nextVolume;
    }
  };

  const handleLoadedMetadata = () => {
    if (!audioRef.current) return;

    setDuration(
      Number.isFinite(audioRef.current.duration)
        ? audioRef.current.duration
        : 0,
    );

    audioRef.current.volume = volume;
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      className={expanded ? "music-player player-expanded" : "music-player"}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <audio
        ref={audioRef}
        crossOrigin="anonymous"
        src={audioUrl}
        preload="metadata"
        onTimeUpdate={() => {
          if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime);
          }
        }}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleSongEnded}
        onPlay={() => {
          setIsPlaying(true);
          onPlaybackStarted();
        }}
        onPause={() => setIsPlaying(false)}
      />

      {/* COMPACT PLAYER */}
  <div
  className="player-song-info"
  onClick={() => setExpanded(true)}
  role="button"
  tabIndex={0}
  aria-label="Open expanded music player"
  onKeyDown={(event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setExpanded(true);
    }
  }}
>
        <img src={image} alt={`${title} cover`} />

        
  <div className="player-song-copy">
    <h4>{title}</h4>
    <p>{artist}</p>
  </div>
</div>

      <div className="player-controls">
        <div className="control-buttons">
          <button
            type="button"
            onClick={onToggleShuffle}
            className={shuffle ? "active-control" : ""}
            aria-label="Toggle shuffle"
            aria-pressed={shuffle}
          >
            ⇄
          </button>

          <button type="button" onClick={onPrevious} aria-label="Previous song">
            ⏮
          </button>

          <button
            type="button"
            onClick={() => void togglePlay()}
            className="main-play-button"
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? "Ⅱ" : "▶"}
          </button>

          <button type="button" onClick={onNext} aria-label="Next song">
            ⏭
          </button>

          <button
            type="button"
            onClick={onCycleRepeat}
            className={repeatMode !== "off" ? "active-control" : ""}
            aria-label={`Repeat ${repeatMode}`}
            aria-pressed={repeatMode !== "off"}
          >
            {repeatMode === "one" ? "↻¹" : "↻"}
          </button>
        </div>

        <div className="player-progress">
          <span>{formatTime(currentTime)}</span>

          <input
            type="range"
            min="0"
            max={duration || 0}
            step="0.1"
            value={Math.min(currentTime, duration || 0)}
            onChange={handleSeek}
            className="progress-slider"
            aria-label="Song progress"
            style={
              {
                "--player-progress": `${progress}%`,
              } as React.CSSProperties
            }
          />

          <span>{formatTime(duration)}</span>
        </div>
      </div>

      <div className="player-volume">
        <span aria-hidden="true">🔊</span>

        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={handleVolumeChange}
          className="volume-slider"
          aria-label="Volume"
        />
      </div>

      <button
        type="button"
        className="mobile-player-play"
        onClick={() => void togglePlay()}
        aria-label={isPlaying ? "Pause" : "Play"}
      >
        {isPlaying ? "Ⅱ" : "▶"}
      </button>

      {/* EXPANDED PLAYER */}
      {expanded && (
        <section className="player-expanded-content" aria-label="Now playing">
          <div className="player-expanded-topbar">
            <span>SWIPE DOWN TO CLOSE</span>

            <span className="player-topbar-spacer" aria-hidden="true" />
          </div>

          <div className="player-expanded-layout">
            <div className="player-expanded-artwork">
              <div className="player-artwork-glow" />

              <img src={image} alt={`${title} album artwork`} />

              <div className="player-expanded-song-details">
                <div>
                  <span className="player-eyebrow">PLAYING FROM MINLIGHT</span>

                  <h2>{title}</h2>
                  <p>{artist}</p>
                </div>
              </div>
            </div>

            <div className="player-expanded-controls">
              <div className="player-expanded-progress">
                <input
                  type="range"
                  min="0"
                  max={duration || 0}
                  step="0.1"
                  value={Math.min(currentTime, duration || 0)}
                  onChange={handleSeek}
                  className="progress-slider"
                  aria-label="Song progress"
                  style={
                    {
                      "--player-progress": `${progress}%`,
                    } as React.CSSProperties
                  }
                />

                <div className="player-time-labels">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              <div className="player-expanded-main-controls">
                <button
                  type="button"
                  onClick={onToggleShuffle}
                  className={shuffle ? "active-control" : ""}
                  aria-label="Toggle shuffle"
                  aria-pressed={shuffle}
                >
                  ⇄
                </button>

                <button
                  type="button"
                  onClick={onPrevious}
                  aria-label="Previous song"
                >
                  ⏮
                </button>

                <button
                  type="button"
                  onClick={() => void togglePlay()}
                  className="player-expanded-play"
                  aria-label={isPlaying ? "Pause" : "Play"}
                >
                  {isPlaying ? "Ⅱ" : "▶"}
                </button>

                <button type="button" onClick={onNext} aria-label="Next song">
                  ⏭
                </button>

                <button
                  type="button"
                  onClick={onCycleRepeat}
                  className={repeatMode !== "off" ? "active-control" : ""}
                  aria-label={`Repeat ${repeatMode}`}
                  aria-pressed={repeatMode !== "off"}
                >
                  {repeatMode === "one" ? "↻¹" : "↻"}
                </button>
              </div>

              <div className="player-expanded-volume">
                <span aria-hidden="true">−</span>

                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={volume}
                  onChange={handleVolumeChange}
                  className="volume-slider"
                  aria-label="Volume"
                />

                <span aria-hidden="true">+</span>
              </div>

              {/* IMMERSIVE AUDIO CONTROLS */}
              <div className="eightd-panel">
                <div className="eightd-header">
                  <div className="eightd-title">
                    <span className="eightd-icon">◉</span>
                    <div>
                      <h3>Immersive Audio</h3>
                      <p>Room acoustics and 3D headphone spatialization</p>
                    </div>
                  </div>
                  <span className={`audio-mode-status ${audioMode !== "original" ? "is-active" : ""}`}>
                    {audioMode === "original" ? "OFF" : "ON"}
                  </span>
                </div>

                <div className={`eightd-visualizer ${audioMode === "orbit" || audioMode === "immersive" ? "eightd-active" : ""}`}>
                  <span className="eightd-side-label">FRONT</span>
                  <div className="eightd-orbit">
                    <div className="eightd-orbit-ring" />
                    <div className="eightd-orbit-ring inner" />
                    <span className="eightd-orbit-dot" />
                    <span className="eightd-orbit-center">3D</span>
                  </div>
                  <span className="eightd-side-label">BEHIND</span>
                </div>

                <div className="audio-mode-grid" role="group" aria-label="Audio environment">
                  <button type="button" className={`audio-mode-button ${audioMode === "original" ? "selected" : ""}`} onClick={() => setAudioMode("original")} aria-pressed={audioMode === "original"}>
                    <strong>Original</strong><span>Clean sound</span>
                  </button>
                  <button type="button" className={`audio-mode-button ${audioMode === "studio" ? "selected" : ""}`} onClick={() => setAudioMode("studio")} aria-pressed={audioMode === "studio"}>
                    <strong>Studio Room</strong><span>Short reflections</span>
                  </button>
                  <button type="button" className={`audio-mode-button ${audioMode === "hall" ? "selected" : ""}`} onClick={() => setAudioMode("hall")} aria-pressed={audioMode === "hall"}>
                    <strong>Large Hall</strong><span>Wide, open reverb</span>
                  </button>
                  <button type="button" className={`audio-mode-button ${audioMode === "cathedral" ? "selected" : ""}`} onClick={() => setAudioMode("cathedral")} aria-pressed={audioMode === "cathedral"}>
                    <strong>Cathedral</strong><span>Long, deep tail</span>
                  </button>
                  <button type="button" className={`audio-mode-button ${audioMode === "orbit" ? "selected" : ""}`} onClick={() => setAudioMode("orbit")} aria-pressed={audioMode === "orbit"}>
                    <strong>8D Orbit</strong><span>Moves around you</span>
                  </button>
                  <button type="button" className={`audio-mode-button ${audioMode === "immersive" ? "selected" : ""}`} onClick={() => setAudioMode("immersive")} aria-pressed={audioMode === "immersive"}>
                    <strong>8D Immersive</strong><span>Orbit + large space</span>
                  </button>
                </div>

                {(audioMode === "orbit" || audioMode === "immersive") && (
                  <div className="spatial-speed-control">
                    <div className="eightd-speed-heading">
                      <span>Orbit speed</span>
                      <strong>{spatialSpeed.toFixed(2)} rotations/sec</strong>
                    </div>
                    <input
                      type="range"
                      className="eightd-speed-slider"
                      min="0.04"
                      max="0.3"
                      step="0.01"
                      value={spatialSpeed}
                      onChange={(event) => setSpatialSpeed(Number(event.target.value))}
                      aria-label="3D orbit speed"
                    />
                  </div>
                )}

                <p className="eightd-description">
                  {audioMode === "original" && "Original playback with no added room or spatial effect."}
                  {audioMode === "studio" && "A close studio sound with subtle early reflections."}
                  {audioMode === "hall" && "A spacious hall ambience with a longer, wider reverb tail."}
                  {audioMode === "cathedral" && "A deep, long-decay reverberation inspired by a large cathedral."}
                  {audioMode === "orbit" && "The virtual sound source travels around your head in 3D space. Stereo headphones are recommended."}
                  {audioMode === "immersive" && "3D orbit movement blended with a spacious hall-like reverb. Headphones give the best result."}
                </p>
              </div>

              {(attachedYoutubeId || youtubeVideoId) && onOpenYouTube && (
                <button
                  type="button"
                  className="player-youtube-button"
                  onClick={() =>
                    onOpenYouTube(attachedYoutubeId || youtubeVideoId || "")
                  }
                >
                  ▶ Watch attached YouTube video
                </button>
              )}
            </div>
          </div>

          {/* LYRICS */}
          <div className="player-lyrics-panel">
            <div className="player-lyrics-heading">
              <div>
                <span className="player-eyebrow">WORDS &amp; MEANING</span>

                <h3>Lyrics</h3>
              </div>

              {!editingLyrics && songId > 0 && (
                <button type="button" onClick={() => setEditingLyrics(true)}>
                  {lyrics ? "Edit lyrics" : "Add lyrics"}
                </button>
              )}
            </div>

            {editingLyrics ? (
              <>
                <textarea
                  value={lyricsDraft}
                  onChange={(event) => setLyricsDraft(event.target.value)}
                  maxLength={100000}
                  placeholder="Write or paste your song lyrics here..."
                  aria-label="Song lyrics editor"
                />

                <div className="player-lyrics-actions">
                  <button
                    type="button"
                    onClick={() => {
                      setLyricsDraft(lyrics);
                      setEditingLyrics(false);
                    }}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={() => void saveLyrics()}
                    disabled={savingLyrics}
                  >
                    {savingLyrics ? "Saving..." : "Save lyrics"}
                  </button>
                </div>
              </>
            ) : (
              <pre className="player-lyrics-text">
                {lyrics || "No lyrics have been added to this song yet."}
              </pre>
            )}

            {lyricsMessage && (
              <p className="player-lyrics-message" role="status">
                {lyricsMessage}
              </p>
            )}

            <small>
              Lyrics can be edited by the song uploader or an administrator.
            </small>
          </div>
        </section>
      )}
    </div>
  );
}

export default MusicPlayer;
