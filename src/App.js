import React, { useState, useEffect, useRef } from 'react';
import * as Tone from 'tone';

const OracleApp = () => {
  const [activeOrb, setActiveOrb] = useState(null);
  const [glitchActive, setGlitchActive] = useState(false);
  const [currentPrediction, setCurrentPrediction] = useState('');
  const [isRevealing, setIsRevealing] = useState(false);
  const [selectedAspect, setSelectedAspect] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [chromaticAberration, setChromaticAberration] = useState(false);
  const [scanlines, setScanlines] = useState(true);
  const [glitchText, setGlitchText] = useState('');
  const [dataCorruption, setDataCorruption] = useState(false);
  const [staticNoise, setStaticNoise] = useState(false);
  const [terminalGlitch, setTerminalGlitch] = useState(false);
  const [audioInitialized, setAudioInitialized] = useState(false);
  const containerRef = useRef(null);

  // Audio references
  const synthRef = useRef(null);
  const noiseRef = useRef(null);
  const reverbRef = useRef(null);
  const filterRef = useRef(null);
  const ambientRef = useRef(null);

  // Initialize audio context and synthesizers
  const initAudio = async () => {
    try {
      await Tone.start();
      
      // Create main synth for UI sounds
      synthRef.current = new Tone.PolySynth({
        oscillator: { type: "sawtooth" },
        envelope: {
          attack: 0.02,
          decay: 0.3,
          sustain: 0.2,
          release: 1.2
        }
      });

      // Create noise for glitch effects
      noiseRef.current = new Tone.Noise("pink");
      
      // Create reverb for atmosphere
      reverbRef.current = new Tone.Reverb({
        decay: 4,
        wet: 0.3
      });

      // Create filter for sweep effects
      filterRef.current = new Tone.Filter({
        type: "lowpass",
        frequency: 1000,
        Q: 15
      });

      // Create ambient drone
      ambientRef.current = new Tone.OmniOscillator({
        type: "sine",
        frequency: 55
      });

      // Connect audio chain
      synthRef.current.chain(filterRef.current, reverbRef.current, Tone.Destination);
      noiseRef.current.chain(filterRef.current, Tone.Destination);
      ambientRef.current.chain(reverbRef.current, Tone.Destination);

      setAudioInitialized(true);
    } catch (error) {
      console.log("Audio initialization failed:", error);
    }
  };

  // Sound effect functions
  const playOrbHover = () => {
    if (!audioInitialized || !synthRef.current) return;
    const note = ["C5", "D5", "E5", "G5", "A5"][Math.floor(Math.random() * 5)];
    synthRef.current.triggerAttackRelease(note, "16n");
  };

  const playOrbClick = (index) => {
    if (!audioInitialized || !synthRef.current) return;
    const notes = ["C4", "D4", "E4", "F#4", "G#4", "B4"][index] || "C4";
    synthRef.current.triggerAttackRelease([notes, Tone.Frequency(notes).transpose(7)], "8n");
    
    // Add filter sweep
    if (filterRef.current) {
      filterRef.current.frequency.setValueAtTime(2000, Tone.now());
      filterRef.current.frequency.exponentialRampToValueAtTime(400, Tone.now() + 0.5);
    }
  };

  const playGlitchSound = () => {
    if (!audioInitialized || !noiseRef.current) return;
    noiseRef.current.start();
    noiseRef.current.stop("+0.1");
    
    // Quick filter modulation for glitch
    if (filterRef.current) {
      filterRef.current.frequency.setValueAtTime(50, Tone.now());
      filterRef.current.frequency.exponentialRampToValueAtTime(2000, Tone.now() + 0.05);
    }
  };

  const playRevealSound = () => {
    if (!audioInitialized || !synthRef.current) return;
    
    // Arpeggio for revelation
    const arp = ["C3", "E3", "G3", "C4", "E4"];
    arp.forEach((note, i) => {
      synthRef.current.triggerAttackRelease(note, "8n", `+${i * 0.1}`);
    });

    // Long filter sweep
    if (filterRef.current) {
      filterRef.current.frequency.setValueAtTime(100, Tone.now());
      filterRef.current.frequency.exponentialRampToValueAtTime(1500, Tone.now() + 2);
    }
  };

  const playAmbientDrone = (start = true) => {
    if (!audioInitialized || !ambientRef.current) return;
    
    if (start) {
      ambientRef.current.start();
      ambientRef.current.volume.setValueAtTime(-30, Tone.now());
      ambientRef.current.volume.linearRampToValueAtTime(-20, Tone.now() + 2);
    } else {
      ambientRef.current.volume.linearRampToValueAtTime(-40, Tone.now() + 1);
      ambientRef.current.stop("+1.1");
    }
  };

  const playLoadingBeeps = () => {
    if (!audioInitialized || !synthRef.current) return;
    
    const beepInterval = setInterval(() => {
      if (loadingProgress < 100) {
        const freq = 220 + (loadingProgress * 4);
        synthRef.current.triggerAttackRelease(Tone.Frequency(freq, "Hz"), "32n");
      } else {
        clearInterval(beepInterval);
      }
    }, 200);

    return beepInterval;
  };

  const playStaticNoise = () => {
    if (!audioInitialized || !noiseRef.current) return;
    noiseRef.current.start();
    noiseRef.current.stop("+0.05");
  };

  // Loading sequence
  useEffect(() => {
    let beepInterval;
    
    const loadingInterval = setInterval(() => {
      setLoadingProgress(prev => {
        if (prev >= 100) {
          clearInterval(loadingInterval);
          if (beepInterval) clearInterval(beepInterval);
          setTimeout(() => {
            setIsLoading(false);
            if (audioInitialized) {
              playAmbientDrone(true);
            }
          }, 500);
          return 100;
        }
        return prev + Math.random() * 15 + 5;
      });
    }, 150);

    // Start loading beeps after audio is initialized
    if (audioInitialized) {
      beepInterval = playLoadingBeeps();
    }

    return () => {
      clearInterval(loadingInterval);
      if (beepInterval) clearInterval(beepInterval);
    };
  }, [audioInitialized]);

  // Oracles data
  const oracles = [
    {
      aspect: 'L O V E',
      symbol: '♡',
      description: 'Digital Hearts & Neon Dreams',
      glitchSymbol: '♥♡♥'
    },
    {
      aspect: 'W O R K',
      symbol: '◊',
      description: 'Career Circuits & Success Streams',
      glitchSymbol: '◊◇◈'
    },
    {
      aspect: 'C R E A T I V I T Y',
      symbol: '△',
      description: 'Artistic Frequencies & Vision Waves',
      glitchSymbol: '▲△▼'
    },
    {
      aspect: 'F U T U R E',
      symbol: '◯',
      description: 'Tomorrow\'s Echo & Time Signals',
      glitchSymbol: '●◯○'
    },
    {
      aspect: 'S P I R I T',
      symbol: '◢',
      description: 'Soul Synthesis & Inner Networks',
      glitchSymbol: '◢◣◤'
    },
    {
      aspect: 'D E S T I N Y',
      symbol: '⬢',
      description: 'Fate Algorithms & Life Protocols',
      glitchSymbol: '⬢⬡⬟'
    }
  ];

  // Predictions with more vaporwave style
  const predictions = {
  'L O V E': [
    "Your heart is broadcasting on FM frequency 108.5... Someone special is tuning in right now.",
    "Love.exe is downloading in the background of your life. Installation complete when you least expect it.",
    "A soulmate is navigating the same neon highways as you. Look for them in CRT screen reflections at dawn.",
    "Romance will arrive dressed in vintage nostalgia, like a forgotten song playing on your internal walkman.",
    "Your next love story has the aesthetic of a Miami sunset drive... infinite, warm, and full of synthesizers.",
    "Someone from your past will reappear like a beautiful glitch in your timeline. Press play on that second chance.",
    "The algorithms of destiny have detected a match. Prepare for an encounter that smells like old cassettes and new promises.",
    "Your heart is ready for an upgrade. New version includes more vulnerability and fewer filters.",
    "In the pink vapors of digital twilight, you'll find someone who speaks your emotional programming language.",
    "True love is buffering in your life. Connection will be stable when Mercury exits retrograde.",
    "Romantic data packets are in transit. Expect emotional delivery within 3-5 cosmic days.",
    "Love might crash unexpectedly. Back up your heart regularly.",
    "You swiped right on a karmic connection years ago. It's finally matching back.",
    "Hearts are syncing... Please don’t close this window.",
    "Romance will enter through the side channel. Don’t block pop-ups from the universe.",
    "Someone is thinking of you while rewinding an old VHS. That counts for something.",
    "You’ve been ghosted in this timeline. Check again in the next one.",
    "The next ‘I love you’ will come wrapped in pixels and perfume."
  ],

  'W O R K': [
    "Your career is being recompiled with new features: more satisfaction and better success graphics.",
    "A golden opportunity approaches riding a digital DeLorean. Don't let it pass you by.",
    "Your talent is like a vintage synthesizer: it sounds better with every passing year. Someone important will notice soon.",
    "Success servers are processing your request. Expected delivery: sooner than you think.",
    "Your next project will shine like Tokyo lights in 1985... pure neon, baby.",
    "Your boss's algorithm is about to recognize your true value. Prepare for promotion.exe",
    "An unexpected collaboration will change your game. Think Kraftwerk meets Miami Vice energy.",
    "Your comfort zone OS is obsolete. Time to download new skills and level up your aesthetic.",
    "Your dream job is running in background processes. Soon it will appear on your main desktop.",
    "Your professional network is expanding like ripples in a digital lake. A key connection is loading...",
    "Coffee is your primary fuel source, but ambition is your hidden engine.",
    "Your next deadline will bend space-time. Work smart, not just hard.",
    "A glitch in the system will open a surprising door. Step through it.",
    "Meetings may be pointless, but your presence isn't.",
    "Updating your resume will feel like casting a resurrection spell.",
    "You’re not underqualified, the position is under-enlightened.",
    "Hard work pays off. Unfortunately, in exposure.",
    "You’ve been promoted in a parallel universe. Pretend it’s this one."
  ],

  'C R E A T I V I T Y': [
    "Your muse is compiling. Prepare for a creativity overflow exception in the best possible way.",
    "An artistic project will reach you like a transmission from the future. Receive with open antennas.",
    "Your next creation has the visual power of an 80s music video but the soul of 2090.",
    "The pixels of your imagination are reorganizing into new patterns. Something beautiful is rendering...",
    "A vintage idea will resurface with modern aesthetics. Recycle that inspiration, make it neon.",
    "Your creativity is in synthwave mode: expansive, nostalgic, and absolutely addictive.",
    "A creative block will dissolve like digital mist at dawn. The flow is returning online.",
    "Your next masterpiece is being transmitted from cyberspace radio waves. Tune in carefully.",
    "Collaborate with someone whose frequency matches yours. Pure creative synthesis awaits activation.",
    "Your art will touch hearts like cult films did: unexpectedly but profoundly deep.",
    "Imagination overload. Reduce distractions and hydrate.",
    "You’ve been sketching ideas in dreams. It’s time to wake up and draw.",
    "A dumb idea is just a genius idea waiting for aesthetic.",
    "Paint like no one’s doomscrolling.",
    "Your keyboard wants to write poetry. Let it.",
    "The pixels in your soul are realigning. Expect expressive side effects.",
    "Creative process stalled: try turning yourself off and back on again.",
    "Your inner artist is pirating emotions from the cloud. It’s okay, no one’s watching."
  ],

  'F U T U R E': [
    "Your personal timeline is being rewritten with holographic ink. Future chapters will shimmer brighter.",
    "Destiny GPS is recalculating route. Destination: somewhere amazing you haven't imagined yet.",
    "Your future has Blade Runner aesthetics but E.T.'s heart. Prepare for beautiful dystopia.",
    "The next 6 months will be your personal synthwave montage. Epic moments loading...",
    "A seemingly small decision will trigger a butterfly effect of cosmic proportions.",
    "Your future self is sending signals through synchronicities. Pay attention to the glitches.",
    "Life's Matrix is updating. New possibilities unlocking... Please wait while reality reboots.",
    "A path you thought was closed will illuminate with neon signs. Sometimes you must go back to go forward.",
    "Your destiny is being mixed and mastered by cosmic DJs. The bass drop is coming.",
    "Tomorrow is calling on line 1. Answer it; the conversation will change everything.",
    "The future is blurry, but it's wearing cool sunglasses.",
    "All timelines lead to snacks, naps, or enlightenment. Sometimes all three.",
    "You’ll soon meet a version of yourself that scares you — in a good way.",
    "The simulation will reward your patience... eventually.",
    "Next week is written in invisible ink. Use weirdness to decode it.",
    "Keep your eyes open for forks in the timeline. Use the one that glows.",
    "You will soon experience déjà future.",
    "Your next chapter begins with a typo. Embrace the chaos."
  ],

  'S P I R I T': [
    "Your soul is upgrading to version 2.0. New features include: deeper wisdom, softer edges.",
    "A spiritual lesson will arrive disguised as a glitch in your daily routine. Debug with compassion.",
    "Your inner child is broadcasting from a cosmic radio station. Turn up the volume on wonder.",
    "The ghosts in your machine are actually guardian angels in digital disguise. They're trying to help.",
    "Your chakras are aligning like perfect EQ on a vintage mixing console. Inner harmony initializing...",
    "A transcendent experience awaits you in the most mundane location. Keep your third eye open.",
    "Your connection to the cosmos is being optimized. Expect clearer reception of universal messages.",
    "The universe is running defragmentation on your spiritual hard drive. Some files will relocate.",
    "An old wound will heal like a corrupted file being perfectly restored. Recovery.exe complete.",
    "Your meditation practice is about to level up. New dimensions of peace are downloading...",
    "Your aura needs a firmware update. Go outside and stare at clouds.",
    "Spirit guides buffering... Please hold.",
    "Your shadow self wants to friend you. Accept the request.",
    "You’ve reached enlightenment's loading screen. Progress: 74%",
    "You are not broken. Just in low-power mode.",
    "Astrological interference detected. Avoid drama and iced coffee.",
    "Your soul remembers a password you forgot. Try joy1234.",
    "You are a limited edition cosmic glitch. Be proud of that."
  ],

  'D E S T I N Y': [
    "Your destiny is being remastered in cosmic stereo. The remix will be better than the original.",
    "Fate.exe has encountered a beautiful error. This 'bug' is actually a feature.",
    "Destiny's threads are weaving a cyberpunk tapestry with your name embroidered in pixel art.",
    "A coincidence that isn't a coincidence is approaching your location. GPS coordinates: serendipity.",
    "Your life's soundtrack is changing genres. Prepare for plot twists in synthwave minor key.",
    "The simulation of your existence is receiving a major update. Patch notes: more magic, less fear.",
    "Your path is converging with another's at precisely the right space-time coordinates.",
    "A door you didn't know existed is about to materialize. It's been rendering this whole time.",
    "Your personal quantum field is attracting experiences that match your upgraded frequency.",
    "Fate's algorithm has been running calculations. Results: everything is proceeding according to plan.",
    "You’re on track. Even if it feels like off-road.",
    "Some fates arrive in silence. This one has a killer synth soundtrack.",
    "You're not lost. You’re buffering.",
    "Destiny sometimes hides in detours, delays, and disco balls.",
    "You won’t miss your destiny. It has a neon sign and terrible punctuality.",
    "The universe just retweeted your intention. Stay tuned.",
    "Your fate may be late, but it's wearing a cool jacket.",
    "Download complete: You are exactly where you're meant to be."
  ]
};

  const transitionPhrases = [
  "S C A N N I N G   T H E   E T H E R . . .",
  "A C C E S S I N G   C O S M I C   D A T A B A S E . . .",
  "D E C R Y P T I N G   Y O U R   F U T U R E . . .",
  "T U N I N G   I N T O   D E S T I N Y ' S   F R E Q U E N C Y . . .",
  "L O A D I N G   V I S I O N S   F R O M   T H E   V O I D . . .",
  "C O N N E C T I N G   T O   T H E   A K A S H I C   N E T W O R K . . .",
  "I N I T I A L I Z I N G   P R O P H E C Y   P R O T O C O L . . .",
  "Q U E R Y I N G   T H E   M U L T I V E R S E . . .",
  "S Y N C I N G   W I T H   T I M E L I N E   D A T A . . .",
  "C A L I B R A T I N G   D E S T I N Y   S E N S O R S . . .",
  "R E T R I E V I N G   Q U A N T U M   P R E M O N I T I O N S . . .",
  "U P L I N K I N G   T O   S O U L . N E T . . .",
  "S C R U B B I N G   K A R M I C   R E S I D U E . . .",
  "E N A B L I N G   F O R T U N E   A L G O R I T H M S . . .",
  "L I S T E N I N G   T O   S T A R L I G H T   E C H O E S . . .",
  "B O O T I N G   C E L E S T I A L   A N A L Y T I C S . . .",
  "S P I N N I N G   U P   F A T E . V M . . .",
  "D O W N L O A D I N G   D I V I N E   P A T C H . . .",
  "I N T E R P R E T I N G   D R E A M . L O G . . .",
  "L O C A T I N G   S Y N C H R O N I C I T Y . . .",
  "D A T A M I N I N G   T H E   A S T R A L   C L O U D . . .",
  "D I A L I N G   S P I R I T U A L   S E R V E R S . . .",
  "S P A W N I N G   F U T U R E . J S   E N T I T I E S . . .",
  "C H A R G I N G   E N E R G Y   C H A K R A S . . .",
  "C A T C H I N G   F R A G M E N T S   O F   P O S S I B I L I T Y . . .",
  "E X T R A C T I N G   H I N T S   F R O M   D E J A V U . . .",
  "B E A M I N G   I N T U I T I O N   S I G N A L S . . ."
];

const glitchTexts = [
  "ERR0R: REALITY.DLL NOT FOUND",
  "MEMORY LEAK IN DIMENSION.EXE",
  "WARNING: TEMPORAL PARADOX DETECTED",
  "CRITICAL: UNIVERSE.SYS CORRUPTED",
  "FATAL: DESTINY BUFFER OVERFLOW",
  "SEGMENTATION FAULT IN TIMELINE",
  "ACCESS VIOLATION: FUTURE.MEM",
  "STACK OVERFLOW IN KARMA.CPP",
  "NULL REFERENCE IN HOPE.OBJ",
  "DIVIDE BY ZERO IN FATE.MODULE",
  "CANNOT READ PROPERTY 'LOVE' OF UNDEFINED",
  "INTERNAL ERROR: SOUL.EXE STOPPED RESPONDING",
  "REBOOT REQUIRED: PURPOSE.SYS MALFUNCTION",
  "GL!TCH DETECTED // REROUTING TO PARALLEL SELF",
  "DATA CORRUPTION: MEMORIES.TXT INCOMPLETE",
  "EXCEPTION: UNEXPECTED EMOTION ENCOUNTERED",
  "UNAUTHORIZED ACCESS TO DREAMS.DAT",
  "KARMA ENGINE: MISALIGNED SEQUENCES",
  "SYNTAX ERROR IN WISH.FORM",
  "OVERFLOW ERROR: TEARS > LIMIT",
  "404: MEANING NOT FOUND",
  "SYSTEM FREEZE: EXISTENTIAL_LOOP.INF",
  "WARNING: YOU ARE OUTSIDE YOUR DESIGNATED TIMELINE",
  "CONNECTION LOST TO HIGHER SELF",
  "ANOMALY DETECTED IN HEARTBEAT_STREAM",
  "FIRMWARE UPDATE FAILED: SPIRITUAL CORE OUTDATED",
  "GHOST IN THE CODE. RUNNING EXORCISM.BAT",
  "AUTH ERROR: DESTINY SERVER REJECTED TOKEN",
  "BUFFER UNDERRUN: CONFIDENCE LEVELS LOW",
  "MATRIX BREACH - SOURCE CODE LEAKED"
];

  // Enhanced glitch effects with sound
  useEffect(() => {
    if (!isLoading) {
      // Main glitch with sound
      const glitchInterval = setInterval(() => {
        setGlitchActive(true);
        playGlitchSound();
        setTimeout(() => setGlitchActive(false), Math.random() * 300 + 100);
      }, Math.random() * 8000 + 2000);

      // Chromatic aberration
      const chromaticInterval = setInterval(() => {
        setChromaticAberration(true);
        setTimeout(() => setChromaticAberration(false), Math.random() * 200 + 50);
      }, Math.random() * 12000 + 8000);

      // Glitch text with sound
      const textGlitchInterval = setInterval(() => {
        const randomGlitch = glitchTexts[Math.floor(Math.random() * glitchTexts.length)];
        setGlitchText(randomGlitch);
        playGlitchSound();
        setTimeout(() => setGlitchText(''), Math.random() * 2000 + 500);
      }, Math.random() * 15000 + 10000);

      // Data corruption
      const dataCorruptInterval = setInterval(() => {
        setDataCorruption(true);
        setTimeout(() => setDataCorruption(false), Math.random() * 400 + 100);
      }, Math.random() * 20000 + 15000);

      // Static noise with sound
      const staticInterval = setInterval(() => {
        setStaticNoise(true);
        playStaticNoise();
        setTimeout(() => setStaticNoise(false), Math.random() * 150 + 50);
      }, Math.random() * 5000 + 3000);

      // Terminal glitch
      const terminalInterval = setInterval(() => {
        setTerminalGlitch(true);
        setTimeout(() => setTerminalGlitch(false), Math.random() * 800 + 200);
      }, Math.random() * 25000 + 20000);

      return () => {
        clearInterval(glitchInterval);
        clearInterval(chromaticInterval);
        clearInterval(textGlitchInterval);
        clearInterval(dataCorruptInterval);
        clearInterval(staticInterval);
        clearInterval(terminalInterval);
      };
    }
  }, [isLoading, audioInitialized]);

  // Loading Screen Component
  const LoadingScreen = () => (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
         style={{
           background: 'linear-gradient(135deg, #0a0a0a 0%, #2a0a2a 25%, #1a0a1a 50%, #3a0a3a 75%, #0a0a2a 100%)'
         }}>
      
      {/* Initialize audio on first click */}
      {!audioInitialized && (
        <button
          onClick={initAudio}
          className="absolute top-4 right-4 z-50 px-4 py-2 border border-pink-500 text-pink-500 bg-black bg-opacity-80 text-xs font-mono hover:bg-pink-500 hover:text-black transition-colors"
        >
          🔊 ENABLE AUDIO
        </button>
      )}
      
      {/* Scanlines overlay */}
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        <div className="w-full h-full" 
             style={{
               background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, #ff71ce20 2px, #ff71ce20 4px)',
               animation: 'scanlineMove 0.1s linear infinite'
             }} />
      </div>

      {/* Static noise overlay */}
      <div className="absolute inset-0 opacity-20 pointer-events-none"
           style={{
             background: `url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8ZGVmcz4KICAgIDxmaWx0ZXIgaWQ9Im5vaXNlIj4KICAgICAgPGZlVHVyYnVsZW5jZSBiYXNlRnJlcXVlbmN5PSIwLjkiIG51bU9jdGF2ZXM9IjQiIHNlZWQ9IjIiLz4KICAgICAgPGZlQ29sb3JNYXRyaXggdHlwZT0ic2F0dXJhdGUiIHZhbHVlcz0iMCIvPgogICAgPC9maWx0ZXI+CiAgPC9kZWZzPgogIDxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbHRlcj0idXJsKCNub2lzZSkiIG9wYWNpdHk9IjAuNCIvPgo8L3N2Zz4=")`,
             animation: 'staticFlicker 0.1s steps(2) infinite'
           }} />

      {/* Animated background particles */}
      {[...Array(30)].map((_, i) => (
        <div 
          key={i}
          className="absolute w-1 h-1 rounded-full opacity-60"
          style={{
            backgroundColor: ['#ff71ce', '#ff1493', '#ff69b4', '#ffc0cb', '#ffb6c1'][i % 5],
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animation: `float ${4 + Math.random() * 4}s ease-in-out infinite`,
            animationDelay: `${i * 0.3}s`,
            boxShadow: `0 0 10px #ff71ce`
          }}
        />
      ))}

      <div className="text-center z-10 relative">
        {/* Glitch overlay */}
        <div className="absolute inset-0 opacity-0 animate-pulse"
             style={{
               background: 'rgba(255, 113, 206, 0.1)',
               filter: 'blur(2px)'
             }} />

        {/* Main logo */}
        <div className="mb-8 relative">
          <h1 
            className="text-6xl md:text-8xl font-black mb-4 tracking-widest relative"
            style={{
              background: 'linear-gradient(45deg, #ff1493, #ff71ce, #ffc0cb, #ff69b4, #ffb6c1, #ff1493)',
              backgroundSize: '400% 400%',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              color: 'transparent',
              animation: 'gradientShift 3s ease-in-out infinite, textGlitch 5s infinite',
              filter: 'drop-shadow(0 0 40px #ff71ce80)',
              textShadow: '2px 2px 0px #ff1493, -2px -2px 0px #ff69b4'
            }}
          >
            ORACLE.EXE
          </h1>
          
          {/* Glitch double */}
          <h1 
            className="absolute top-0 left-0 text-6xl md:text-8xl font-black mb-4 tracking-widest opacity-0"
            style={{
              background: 'linear-gradient(45deg, #00ff00, #0000ff)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              color: 'transparent',
              animation: 'glitchFlicker 0.3s infinite',
              transform: 'translate(3px, -2px)'
            }}
          >
            ORACLE.EXE
          </h1>
          
          <div 
            className="text-lg md:text-xl tracking-[0.4em] opacity-80 mb-2 relative"
            style={{ 
              color: '#ff71ce',
              textShadow: '0 0 20px #ff71ce60',
              animation: 'breathe 4s ease-in-out infinite'
            }}
          >
            ◇ D I G I T A L   D I V I N A T I O N   S Y S T E M ◇
          </div>
          
          <div 
            className="text-sm opacity-60 tracking-wider"
            style={{ 
              color: '#ffb6c1',
              textShadow: '0 0 10px #ffb6c160'
            }}
          >
            Version 1.985 • Retro-Future Build • Pink Mode Activated
          </div>
        </div>

        {/* Loading bar with more effects */}
        <div className="mb-6 relative">
          <div 
            className="w-80 h-3 mx-auto rounded-full border-2 overflow-hidden"
            style={{
              background: 'rgba(0, 0, 0, 0.9)',
              borderColor: '#ff71ce',
              boxShadow: 'inset 0 0 20px #ff71ce40, 0 0 30px #ff71ce40'
            }}
          >
            <div 
              className="h-full rounded-full transition-all duration-300 relative overflow-hidden"
              style={{
                width: `${loadingProgress}%`,
                background: 'linear-gradient(90deg, #ff1493, #ff71ce, #ffc0cb, #ff69b4)',
                boxShadow: '0 0 30px #ff71ce'
              }}
            >
              {/* Loading bar glitch effect */}
              <div className="absolute inset-0 opacity-60"
                   style={{
                     background: 'linear-gradient(90deg, transparent 0%, #ffffff40 50%, transparent 100%)',
                     animation: 'loadingGlitch 2s linear infinite'
                   }} />
            </div>
          </div>
          
          <div 
            className="mt-3 text-sm tracking-widest font-mono"
            style={{ 
              color: '#ff69b4',
              textShadow: '0 0 10px #ff69b4'
            }}
          >
            {Math.round(loadingProgress)}% • I N I T I A L I Z I N G   P I N K   D E S T I N Y . . .
          </div>
        </div>

        {/* Loading messages with glitch */}
        <div 
          className="text-xs opacity-70 tracking-wide max-w-md mx-auto font-mono"
          style={{ color: '#ffc0cb' }}
        >
          <div className="mb-2 relative">
            ◦ Calibrating vaporwave flux capacitors
            <span className="absolute inset-0 opacity-0" 
                  style={{ animation: 'textCorrupt 3s infinite' }}>
              ◦ C4l1br4t1ng v4p0rw4v3 flux c4p4c1t0rs
            </span>
          </div>
          <div className="mb-2">◦ Syncing with aesthetic database servers</div>
          <div className="mb-2">◦ Loading prophetic pink algorithms</div>
          <div>◦ Establishing connection to the neon akashic network</div>
        </div>

        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
          <div 
            className="text-xs opacity-40 tracking-wider font-mono"
            style={{ color: '#ffb6c1' }}
          >
            © 1985-2024 NEON DYNAMICS CORP • ALL PINK FUTURES RESERVED
          </div>
        </div>
      </div>
    </div>
  );

  // Floating particles with more effects
  const FloatingParticle = ({ delay = 0, color = '#ff71ce' }) => (
    <div 
      className="absolute rounded-full opacity-70"
      style={{
        width: `${Math.random() * 4 + 1}px`,
        height: `${Math.random() * 4 + 1}px`,
        backgroundColor: color,
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        animation: `float ${6 + Math.random() * 4}s ease-in-out infinite, sparkle 2s ease-in-out infinite`,
        animationDelay: `${delay}s`,
        boxShadow: `0 0 ${Math.random() * 20 + 10}px ${color}`
      }}
    />
  );

  // Oracle Orb component with sound effects
  const OracleOrb = ({ oracle, index, onClick }) => {
    const pinkColors = ['#ff1493', '#ff71ce', '#ff69b4', '#ffc0cb', '#ffb6c1'];
    const primaryColor = pinkColors[index % pinkColors.length];
    const secondaryColor = pinkColors[(index + 1) % pinkColors.length];
    const isActive = activeOrb === index;
    
    return (
      <div className="flex flex-col items-center gap-2 relative">
        {/* Glitch aura */}
        {(glitchActive || isActive) && (
          <div 
            className="absolute w-32 h-32 md:w-36 md:h-36 rounded-full pointer-events-none"
            style={{
              background: `radial-gradient(circle, transparent 60%, ${primaryColor}20, transparent 80%)`,
              animation: 'glitchPulse 0.1s infinite',
              transform: `scale(${isActive ? 1.3 : 1.1})`
            }}
          />
        )}

        <div 
          className="relative w-24 h-24 md:w-28 md:h-28 rounded-full cursor-pointer transition-all duration-300 hover:scale-110 group overflow-hidden"
          onMouseEnter={playOrbHover}
          style={{
            background: `radial-gradient(circle at 30% 30%, ${primaryColor}80, ${secondaryColor}40, rgba(0,0,0,0.9))`,
            border: `3px solid ${primaryColor}`,
            boxShadow: isActive 
              ? `0 0 60px ${primaryColor}, inset 0 0 20px ${primaryColor}40` 
              : `0 0 30px ${primaryColor}60, inset 0 0 10px ${primaryColor}20`,
            animation: `orbFloat ${4 + index}s ease-in-out infinite, ${isActive ? 'orbGlitch 0.2s infinite' : ''}`,
            animationDelay: `${-index * 1.5}s`,
            filter: chromaticAberration ? 'drop-shadow(2px 0 0 #ff0000) drop-shadow(-2px 0 0 #00ffff)' : 'none'
          }}
          onClick={() => onClick(oracle, index)}
        >
          {/* Rotating gradient overlay */}
          <div 
            className="absolute inset-0 rounded-full opacity-40"
            style={{
              background: `conic-gradient(from 0deg, transparent, ${primaryColor}60, transparent)`,
              animation: 'spin 3s linear infinite'
            }}
          />
          
          {/* Symbol with glitch effect */}
          <div className="flex items-center justify-center h-full text-2xl font-bold text-white relative z-10">
            <span style={{ 
              textShadow: `0 0 20px ${primaryColor}`,
              filter: dataCorruption ? 'blur(1px)' : 'none'
            }}>
              {glitchActive && Math.random() > 0.7 ? oracle.glitchSymbol : oracle.symbol}
            </span>
          </div>
          
          {/* Sweep effect */}
          <div 
            className="absolute inset-0 rounded-full"
            style={{
              background: `linear-gradient(45deg, transparent 40%, ${primaryColor}30, transparent 60%)`,
              animation: 'sweep 4s ease-in-out infinite',
              animationDelay: `${index * 0.5}s`
            }}
          />

          {/* Static overlay */}
          {staticNoise && (
            <div className="absolute inset-0 rounded-full opacity-30"
                 style={{
                   background: `url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8ZGVmcz4KICAgIDxmaWx0ZXIgaWQ9Im5vaXNlIj4KICAgICAgPGZlVHVyYnVsZW5jZSBiYXNlRnJlcXVlbmN5PSIwLjkiIG51bU9jdGF2ZXM9IjQiIHNlZWQ9IjIiLz4KICAgICAgPGZlQ29sb3JNYXRyaXggdHlwZT0ic2F0dXJhdGUiIHZhbHVlcz0iMCIvPgogICAgPC9maWx0ZXI+CiAgPC9kZWZzPgogIDxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbHRlcj0idXJsKCNub2lzZSkiIG9wYWNpdHk9IjAuNCIvPgo8L3N2Zz4=")`,
                   animation: 'staticFlicker 0.1s steps(2) infinite'
                 }} />
          )}
        </div>
        
        <div 
          className="text-xs tracking-wider opacity-70 text-center font-mono"
          style={{ 
            color: primaryColor,
            textShadow: `0 0 10px ${primaryColor}40`
          }}
        >
          {terminalGlitch && Math.random() > 0.8 
            ? oracle.aspect.replace(/[AEIOU]/g, '█') 
            : oracle.aspect
          }
        </div>
      </div>
    );
  };

  // Prediction display component with intense effects
  const PredictionDisplay = () => {
    if (!currentPrediction) return null;

    return (
      <div className="mt-8 max-w-2xl mx-auto relative">
        {/* Glitch text overlay */}
        {glitchText && (
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-full">
            <div 
              className="text-red-500 text-xs font-mono tracking-wider opacity-80 animate-bounce"
              style={{
                textShadow: '0 0 10px #ff0000',
                filter: 'blur(0.5px)'
              }}
            >
              {glitchText}
            </div>
          </div>
        )}

        <div 
          className="p-6 rounded-lg backdrop-blur-md border-2 transition-all duration-1000 relative overflow-hidden"
          style={{
            background: 'rgba(0, 0, 0, 0.9)',
            borderColor: '#ff71ce',
            boxShadow: '0 0 50px #ff71ce40, inset 0 0 30px #ff71ce20',
            filter: chromaticAberration ? 'drop-shadow(3px 0 0 #ff0000) drop-shadow(-3px 0 0 #00ffff)' : 'none'
          }}
        >
          {/* Scanlines over prediction */}
          {scanlines && (
            <div className="absolute inset-0 opacity-20 pointer-events-none">
              <div className="w-full h-full" 
                   style={{
                     background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, #ff71ce30 2px, #ff71ce30 4px)',
                     animation: 'scanlineMove 0.1s linear infinite'
                   }} />
            </div>
          )}

          <div className="text-center mb-4 relative z-10">
            <div 
              className="text-sm tracking-widest opacity-70 mb-2 font-mono"
              style={{ 
                color: '#ff69b4',
                textShadow: '0 0 15px #ff69b440',
                animation: dataCorruption ? 'dataCorrupt 0.5s infinite' : 'breathe 3s ease-in-out infinite'
              }}
            >
              ◇ {terminalGlitch && Math.random() > 0.7 ? selectedAspect.replace(/[AEIOU]/g, '█') : selectedAspect} ◇
            </div>
          </div>
          
          <div 
            className="text-center text-base md:text-lg leading-relaxed font-mono relative"
            style={{
              color: '#ffc0cb',
              textShadow: '0 0 15px #ffc0cb60',
              filter: staticNoise ? 'blur(0.5px)' : 'none'
            }}
          >
            {/* Glitch overlay for text */}
            {glitchActive && (
              <div className="absolute inset-0 opacity-60 animate-pulse"
                   style={{
                     color: '#ff0080',
                     transform: 'translate(2px, -1px)',
                     textShadow: '0 0 10px #ff0080'
                   }}>
                {currentPrediction.split('').map((char, i) => (
                  <span key={i} style={{
                    opacity: Math.random() > 0.7 ? 0 : 1,
                    transform: Math.random() > 0.9 ? 'scaleY(-1)' : 'none'
                  }}>
                    {Math.random() > 0.95 ? '█' : char}
                  </span>
                ))}
              </div>
            )}
            
            {currentPrediction}
          </div>

          {/* Corner glitch decorations */}
          <div className="absolute top-2 left-2 w-4 h-4 border-l-2 border-t-2 border-pink-500 opacity-60" />
          <div className="absolute top-2 right-2 w-4 h-4 border-r-2 border-t-2 border-pink-500 opacity-60" />
          <div className="absolute bottom-2 left-2 w-4 h-4 border-l-2 border-b-2 border-pink-500 opacity-60" />
          <div className="absolute bottom-2 right-2 w-4 h-4 border-r-2 border-b-2 border-pink-500 opacity-60" />
        </div>
      </div>
    );
  };

  const handleOracleClick = (oracle, index) => {
    setActiveOrb(index);
    setSelectedAspect(oracle.aspect);
    setIsRevealing(true);
    
    // Play click sound
    playOrbClick(index);
    
    // Trigger intense glitch effects
    setGlitchActive(true);
    setChromaticAberration(true);
    setDataCorruption(true);
    
    // Show transition phrase
    const transitionPhrase = transitionPhrases[Math.floor(Math.random() * transitionPhrases.length)];
    setCurrentPrediction(transitionPhrase);
    
    // Play reveal sound
    setTimeout(() => {
      playRevealSound();
    }, 300);
    
    setTimeout(() => {
      // Select random prediction
      const aspectPredictions = predictions[oracle.aspect];
      const randomPrediction = aspectPredictions[Math.floor(Math.random() * aspectPredictions.length)];
      setCurrentPrediction(randomPrediction);
      setIsRevealing(false);
      setGlitchActive(false);
      setChromaticAberration(false);
      setDataCorruption(false);
    }, 2500);
    
    setTimeout(() => setActiveOrb(null), 3500);
  };

  // Show loading screen
  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <div 
      ref={containerRef}
      className={`min-h-screen relative overflow-hidden font-mono transition-all duration-100 ${
        glitchActive ? 'animate-pulse' : ''
      }`}
      style={{
        background: 'linear-gradient(135deg, #0a0a0a 0%, #2a0a2a 25%, #1a0a1a 50%, #3a0a3a 75%, #0a0a2a 100%)',
        filter: glitchActive 
          ? 'hue-rotate(30deg) contrast(1.4) saturate(1.8) brightness(1.2)' 
          : chromaticAberration 
            ? 'drop-shadow(2px 0 0 #ff0000) drop-shadow(-2px 0 0 #00ffff)'
            : 'none'
      }}
    >
      {/* Audio control button */}
      {!audioInitialized && !isLoading && (
        <button
          onClick={initAudio}
          className="fixed top-4 right-4 z-50 px-4 py-2 border border-pink-500 text-pink-500 bg-black bg-opacity-80 text-xs font-mono hover:bg-pink-500 hover:text-black transition-colors animate-pulse"
        >
          🔊 ENABLE AUDIO
        </button>
      )}

      {/* Scanlines overlay */}
      {scanlines && (
        <div className="absolute inset-0 opacity-20 pointer-events-none z-50">
          <div className="w-full h-full" 
               style={{
                 background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, #ff71ce20 2px, #ff71ce20 4px)',
                 animation: 'scanlineMove 0.1s linear infinite'
               }} />
        </div>
      )}

      {/* Static noise overlay */}
      {staticNoise && (
        <div className="absolute inset-0 opacity-30 pointer-events-none z-40"
             style={{
               background: `url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8ZGVmcz4KICAgIDxmaWx0ZXIgaWQ9Im5vaXNlIj4KICAgICAgPGZlVHVyYnVsZW5jZSBiYXNlRnJlcXVlbmN5PSIwLjkiIG51bU9jdGF2ZXM9IjQiIHNlZWQ9IjIiLz4KICAgICAgPGZlQ29sb3JNYXRyaXggdHlwZT0ic2F0dXJhdGUiIHZhbHVlcz0iMCIvPgogICAgPC9maWx0ZXI+CiAgPC9kZWZzPgogIDxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbHRlcj0idXJsKCNub2lzZSkiIG9wYWNpdHk9IjAuNCIvPgo8L3N2Zz4=")`,
               animation: 'staticFlicker 0.1s steps(2) infinite'
             }} />
      )}

      {/* Animated grid background with intense pink */}
      <div 
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255, 20, 147, 0.4) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 113, 206, 0.4) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
          animation: 'gridMove 25s linear infinite',
          filter: glitchActive ? 'hue-rotate(45deg)' : 'none'
        }}
      />

      {/* Floating particles with pink tones */}
      {[...Array(25)].map((_, i) => (
        <FloatingParticle 
          key={i} 
          delay={i * 0.4} 
          color={['#ff1493', '#ff71ce', '#ff69b4', '#ffc0cb', '#ffb6c1'][i % 5]}
        />
      ))}

      {/* Corner decorations with glitch effects */}
      {['top-4 left-4', 'top-4 right-4', 'bottom-4 left-4', 'bottom-4 right-4'].map((position, i) => (
        <div 
          key={i}
          className={`absolute w-16 h-16 ${position} transition-all duration-300`}
          style={{
            background: 'rgba(0, 0, 0, 0.8)',
            border: `2px solid #ff71ce`,
            backdropFilter: 'blur(5px)',
            borderRadius: i % 2 === 0 ? '0 0 20px 0' : '20px 0 0 0',
            boxShadow: '0 0 20px #ff71ce40',
            transform: glitchActive ? `rotate(${Math.random() * 10 - 5}deg) scale(${0.9 + Math.random() * 0.2})` : 'none',
            filter: terminalGlitch ? 'invert(1)' : 'none'
          }}
        >
          {/* Corner glitch pixels */}
          <div className="absolute inset-1 grid grid-cols-2 gap-1 opacity-60">
            {[...Array(4)].map((_, j) => (
              <div 
                key={j}
                className="w-full h-full"
                style={{
                  backgroundColor: glitchActive && Math.random() > 0.7 ? '#ff0080' : 'transparent',
                  animation: `pixelGlitch ${0.1 + Math.random() * 0.2}s infinite`
                }}
              />
            ))}
          </div>
        </div>
      ))}

      {/* Error/glitch text overlay */}
      {glitchText && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50">
          <div 
            className="bg-black border-2 border-red-500 px-4 py-2 font-mono text-red-400 text-xs tracking-wider"
            style={{
              boxShadow: '0 0 20px #ff000080',
              animation: 'errorFlash 0.5s infinite'
            }}
          >
            ⚠ {glitchText} ⚠
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="relative z-20 flex flex-col items-center justify-center min-h-screen p-4 md:p-8">
        
        {/* Header with glitch effects */}
        <div className="text-center mb-8 md:mb-12 relative">
          {/* Glitch background */}
          {glitchActive && (
            <div className="absolute inset-0 opacity-30"
                 style={{
                   background: 'linear-gradient(45deg, #ff0080, transparent, #00ff80)',
                   filter: 'blur(10px)',
                   animation: 'glitchBg 0.2s infinite'
                 }} />
          )}

          <h1 
            className="text-4xl md:text-6xl font-black mb-4 tracking-widest relative z-10"
            style={{
              background: 'linear-gradient(45deg, #ff1493, #ff71ce, #ffc0cb, #ff69b4, #ffb6c1, #ff1493)',
              backgroundSize: '400% 400%',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              color: 'transparent',
              animation: 'gradientShift 4s ease-in-out infinite, textGlitch 8s infinite',
              filter: 'drop-shadow(0 0 30px #ff71ce60)',
              textShadow: '3px 3px 0px #ff1493, -3px -3px 0px #ff69b4',
              transform: glitchActive ? `skew(${Math.random() * 4 - 2}deg) scale(${0.98 + Math.random() * 0.04})` : 'none'
            }}
          >
            {dataCorruption && Math.random() > 0.8 
              ? 'OR4CL3.3X3' 
              : 'ORACLE.EXE'
            }
          </h1>

          {/* Multiple glitch doubles */}
          {glitchActive && [...Array(3)].map((_, i) => (
            <h1 
              key={i}
              className="absolute top-0 left-0 text-4xl md:text-6xl font-black mb-4 tracking-widest opacity-0"
              style={{
                background: i % 2 === 0 ? 'linear-gradient(45deg, #00ff00, #0000ff)' : 'linear-gradient(45deg, #ff0000, #ffff00)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                color: 'transparent',
                animation: 'glitchFlicker 0.1s infinite',
                animationDelay: `${i * 0.05}s`,
                transform: `translate(${(i + 1) * 2}px, ${(i + 1) * -1}px)`
              }}
            >
              ORACLE.EXE
            </h1>
          ))}
          
          <div 
            className="text-base md:text-lg tracking-[0.3em] opacity-80 mb-2"
            style={{ 
              color: '#ff71ce',
              textShadow: '0 0 25px #ff71ce80',
              animation: chromaticAberration ? 'chromatic 0.2s infinite' : 'breathe 4s ease-in-out infinite',
              filter: dataCorruption ? 'blur(1px)' : 'none'
            }}
          >
            ◇ D I G I T A L   D I V I N A T I O N   S Y S T E M ◇
          </div>
          
          <div 
            className="text-xs md:text-sm tracking-wider opacity-60 font-mono"
            style={{ 
              color: '#ffb6c1',
              textShadow: '0 0 10px #ffb6c160'
            }}
          >
            {terminalGlitch && Math.random() > 0.9 
              ? 'S3l3ct 4n 4sp3ct t0 r3v34l y0ur p1nk d3st1ny...'
              : 'Select an aspect to reveal your pink digital destiny...'
            }
          </div>
        </div>

        {/* Oracle interface with improved effects */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 md:gap-8 mb-8 relative">
          {/* Glitch grid overlay */}
          {glitchActive && (
            <div className="absolute inset-0 opacity-20 pointer-events-none"
                 style={{
                   background: `repeating-conic-gradient(from 0deg at 50% 50%, 
                     transparent 0deg, #ff71ce 10deg, transparent 20deg)`,
                   animation: 'gridGlitch 0.3s infinite'
                 }} />
          )}

          {oracles.map((oracle, index) => (
            <OracleOrb 
              key={index} 
              oracle={oracle} 
              index={index} 
              onClick={handleOracleClick} 
            />
          ))}
        </div>

        {/* Prediction display */}
        <PredictionDisplay />

        {/* Status indicator with more effects */}
        {isRevealing && (
          <div className="mt-6 flex items-center gap-3 relative">
            {/* Multiple pulsing dots */}
            {[...Array(3)].map((_, i) => (
              <div 
                key={i}
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor: ['#ff1493', '#ff71ce', '#ff69b4'][i],
                  animation: `pulse 1s ease-in-out infinite`,
                  animationDelay: `${i * 0.2}s`,
                  boxShadow: `0 0 15px ${['#ff1493', '#ff71ce', '#ff69b4'][i]}`
                }}
              />
            ))}
            
            <div 
              className="text-sm tracking-wider font-mono"
              style={{ 
                color: '#ff69b4',
                textShadow: '0 0 15px #ff69b4',
                animation: 'breathe 2s ease-in-out infinite',
                filter: staticNoise ? 'blur(0.5px)' : 'none'
              }}
            >
              {glitchActive && Math.random() > 0.7
                ? 'PR0C3SS1NG V1S10N...'
                : 'P R O C E S S I N G   V I S I O N . . .'
              }
            </div>

            {/* Loading bar for prediction */}
            <div className="ml-4 w-20 h-1 bg-black rounded-full overflow-hidden border border-pink-500">
              <div 
                className="h-full bg-gradient-to-r from-pink-600 to-pink-400 rounded-full"
                style={{ 
                  width: '100%',
                  animation: 'loadingSlide 2.5s ease-in-out infinite' 
                }}
              />
            </div>
          </div>
        )}

        {/* Bottom ambient text with glitch */}
        <div className="absolute bottom-4 md:bottom-8 left-1/2 transform -translate-x-1/2">
          <div 
            className="text-xs tracking-[0.2em] md:tracking-[0.3em] opacity-50 text-center font-mono"
            style={{ 
              color: '#ffb6c1',
              textShadow: '0 0 10px #ffb6c120',
              animation: 'flicker 6s ease-in-out infinite',
              filter: chromaticAberration ? 'drop-shadow(1px 0 0 #ff0000) drop-shadow(-1px 0 0 #00ffff)' : 'none'
            }}
          >
            {terminalGlitch && Math.random() > 0.95
              ? '┌─ TH3 FUTUR3 1S 4 FR3QU3NCY Y0U C4N TUN3 ─┐'
              : '┌─ T H E   F U T U R E   I S   A   F R E Q U E N C Y   Y O U   C A N   T U N E ─┐'
            }
          </div>
        </div>
      </div>

      {/* CSS Animations expanded */}
      <style jsx>{`
        @keyframes gridMove {
          0% { transform: translate(0, 0); }
          100% { transform: translate(60px, 60px); }
        }
        
        @keyframes float {
          0%, 100% { 
            transform: translateY(0px) translateX(0px) rotate(0deg); 
            opacity: 0.5; 
          }
          50% { 
            transform: translateY(-100px) translateX(60px) rotate(180deg); 
            opacity: 1; 
          }
        }

        @keyframes sparkle {
          0%, 100% { filter: brightness(1) blur(0px); }
          50% { filter: brightness(2) blur(1px); }
        }
        
        @keyframes orbFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }

        @keyframes orbGlitch {
          0%, 100% { transform: translateY(-20px) scale(1); }
          25% { transform: translateY(-18px) scale(1.02) skew(2deg); }
          50% { transform: translateY(-22px) scale(0.98) skew(-1deg); }
          75% { transform: translateY(-19px) scale(1.01) skew(1deg); }
        }
        
        @keyframes gradientShift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }

        @keyframes textGlitch {
          0%, 98% { transform: none; }
          99% { transform: skew(5deg) scale(1.02); }
          100% { transform: skew(-5deg) scale(0.98); }
        }

        @keyframes glitchFlicker {
          0%, 90% { opacity: 0; }
          91%, 100% { opacity: 0.8; }
        }

        @keyframes glitchPulse {
          0%, 50% { transform: scale(1); opacity: 0.3; }
          51%, 100% { transform: scale(1.1); opacity: 0.7; }
        }

        @keyframes glitchBg {
          0% { transform: translateX(0); }
          20% { transform: translateX(-5px); }
          40% { transform: translateX(5px); }
          60% { transform: translateX(-3px); }
          80% { transform: translateX(3px); }
          100% { transform: translateX(0); }
        }

        @keyframes chromatic {
          0% { filter: none; }
          50% { filter: drop-shadow(3px 0 0 #ff0000) drop-shadow(-3px 0 0 #00ffff); }
          100% { filter: none; }
        }

        @keyframes dataCorrupt {
          0% { transform: none; }
          10% { transform: skew(10deg); }
          20% { transform: skew(-10deg); }
          30% { transform: scaleY(0.8); }
          40% { transform: scaleY(1.2); }
          50% { transform: rotateX(10deg); }
          60% { transform: rotateX(-10deg); }
          70% { transform: scaleX(0.9); }
          80% { transform: scaleX(1.1); }
          90% { transform: skew(5deg) scaleY(0.9); }
          100% { transform: none; }
        }

        @keyframes textCorrupt {
          0%, 90% { opacity: 0; }
          91%, 100% { opacity: 1; }
        }

        @keyframes staticFlicker {
          0% { opacity: 0.2; }
          50% { opacity: 0.4; }
          100% { opacity: 0.2; }
        }

        @keyframes scanlineMove {
          0% { transform: translateY(0); }
          100% { transform: translateY(4px); }
        }

        @keyframes pixelGlitch {
          0%, 90% { opacity: 0; }
          91%, 100% { opacity: 1; }
        }

        @keyframes gridGlitch {
          0% { transform: rotate(0deg) scale(1); }
          33% { transform: rotate(5deg) scale(1.1); }
          66% { transform: rotate(-5deg) scale(0.9); }
          100% { transform: rotate(0deg) scale(1); }
        }

        @keyframes errorFlash {
          0%, 50% { 
            background-color: black; 
            color: #ff4444; 
            border-color: #ff0000; 
          }
          51%, 100% { 
            background-color: #ff0000; 
            color: white; 
            border-color: white; 
          }
        }

        @keyframes loadingGlitch {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }

        @keyframes loadingSlide {
          0% { transform: translateX(-100%); }
          50% { transform: translateX(0%); }
          100% { transform: translateX(100%); }
        }
        
        @keyframes breathe {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
        
        @keyframes pulse {
          0%, 100% { 
            opacity: 1; 
            transform: scale(1); 
          }
          50% { 
            opacity: 0.7; 
            transform: scale(1.3); 
          }
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @keyframes sweep {
          0%, 100% { transform: rotate(0deg) scaleX(0); }
          50% { transform: rotate(180deg) scaleX(1); }
        }
        
        @keyframes flicker {
          0%, 100% { opacity: 0.4; }
          25% { opacity: 0.8; }
          50% { opacity: 0.6; }
          75% { opacity: 0.9; }
        }
      `}</style>
    </div>
  );
};

export default OracleApp;