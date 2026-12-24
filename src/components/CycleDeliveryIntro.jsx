import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, FastForward, Languages, Mail, Play } from 'lucide-react';
import { ASSETS } from '../data/weddingData';
import { sfx } from '../utils/audio';
import { clamp, easeInOutCubic, easeOutCubic, seg } from '../utils/scrollMotion';
import RosePetalFall from './RosePetalFall';

/**
 * Renders the painted watercolor bicycle courier onto a transparent canvas
 * by softly keying out ONLY pure neutral white (#FFFFFF) background pixels
 * (including inside the wheel spokes & frame triangles) while keeping the
 * warm cream kurta, ink lines, marigolds, and crimson safa 100% crisp!
 */
function CutoutCourier({ src, alt }) {
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      // Scale cleanly to 800px max width for fast matte processing & crisp Retina look
      const scale = Math.min(1, 800 / img.naturalWidth);
      const w = Math.round(img.naturalWidth * scale);
      const h = Math.round(img.naturalHeight * scale);
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);

      try {
        const frame = ctx.getImageData(0, 0, w, h);
        const d = frame.data;
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i];
          const g = d[i + 1];
          const b = d[i + 2];
          const minC = Math.min(r, g, b);
          const maxC = Math.max(r, g, b);
          const sat = maxC - minC;

          // Only key out pure cool/neutral white paper background (never warm ivory kurta!)
          if (minC >= 244 && sat <= 10) {
            d[i + 3] = 0;
          } else if (minC >= 228 && sat <= 16) {
            const t = (minC - 228) / 16; // smooth feathered anti-aliased edge
            d[i + 3] = Math.round(d[i + 3] * (1 - t));
          }
        }
        ctx.putImageData(frame, 0, 0);
      } catch {
        // Fallback: keep raw image with multiply blend if canvas read blocked
      }
      setReady(true);
    };
    img.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  return (
    <canvas
      ref={canvasRef}
      aria-label={alt}
      className={`w-full h-auto block transition-opacity duration-300 drop-shadow-[0_14px_18px_rgba(74,7,17,0.28)] ${
        ready ? 'opacity-100' : 'opacity-0'
      }`}
    />
  );
}

/**
 * Luxury hand-painted Heritage Pol Street -> Royal Watercolor Cycle Courier ->
 * Brass Bell Chime -> Wax-Sealed Envelope Launch -> Seamless 3D Envelope Handoff!
 */
export default function CycleDeliveryIntro({ lang, t, onToggleLang, onComplete }) {
  const [phaseLabel, setPhaseLabel] = useState(0);
  const [autoPlaying, setAutoPlaying] = useState(false);

  const rootRef = useRef(null);
  const bgRef = useRef(null);
  const bikeWrapRef = useRef(null);
  const bellBubbleRef = useRef(null);
  const flyEnvRef = useRef(null);
  const barRef = useRef(null);
  const captionRef = useRef(null);

  const targetRef = useRef(0);
  const currentRef = useRef(0);
  const velRef = useRef(0);
  const autoRef = useRef(false);
  const phaseRef = useRef(0);
  const bellPlayedRef = useRef(false);
  const whooshPlayedRef = useRef(false);
  const completedRef = useRef(false);
  const lastTouchYRef = useRef(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onCompleteRef.current();
  }, []);

  const startAutoSend = useCallback(() => {
    sfx.init();
    if (currentRef.current < 0.08) {
      sfx.playCycleBell();
      bellPlayedRef.current = true;
    }
    autoRef.current = true;
    setAutoPlaying(true);
  }, []);

  useEffect(() => {
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      finishIntro();
      return undefined;
    }

    let rafId = 0;
    let last = performance.now();

    const applyScene = (p) => {
      const vw = window.innerWidth || 390;
      const rideP = easeInOutCubic(seg(p, 0, 0.52));
      const brakeP = seg(p, 0.46, 0.58);
      const launchP = easeOutCubic(seg(p, 0.62, 0.96));
      const bellOn = p >= 0.44 && p <= 0.65;
      const backdropBlend = seg(p, 0.68, 1.0);

      // Gentle cinematic camera pan & push-in across the painted heritage pol street
      if (bgRef.current) {
        const panX = (0.5 - rideP) * 5; // subtle -2.5% -> +2.5% pan
        const zoom = 1.06 + rideP * 0.06 + launchP * 0.06;
        bgRef.current.style.transform = `translate3d(${panX.toFixed(2)}%, 0, 0) scale(${zoom.toFixed(3)})`;
      }

      // Painted bicycle courier rides cleanly across the cobblestone street
      const bikeW = vw < 640 ? 250 : vw < 1024 ? 320 : 380;
      const startX = -bikeW - 30;
      const stopX = vw * 0.5 - bikeW * 0.5;
      const bikePx = startX + (stopX - startX) * rideP;
      const pedalingBob = p < 0.52 ? Math.sin(rideP * Math.PI * 10) * 3.5 : 0;
      const brakeTilt = Math.sin(brakeP * Math.PI) * -2.2;

      if (bikeWrapRef.current) {
        bikeWrapRef.current.style.transform = `translate3d(${bikePx.toFixed(1)}px, ${pedalingBob.toFixed(2)}px, 0) rotate(${brakeTilt.toFixed(2)}deg)`;
        bikeWrapRef.current.style.opacity = `${(1 - seg(p, 0.72, 0.96) * 0.85).toFixed(3)}`;
      }

      if (bellBubbleRef.current) {
        bellBubbleRef.current.style.opacity = bellOn ? '1' : '0';
        bellBubbleRef.current.style.transform = `translate3d(-50%, ${bellOn ? 0 : 12}px, 0) scale(${bellOn ? 1 : 0.82})`;
      }

      // Flying Wax-Sealed Envelope launching gracefully out of the marigold basket
      if (flyEnvRef.current) {
        if (launchP > 0.01) {
          const arcX = (1 - launchP) * 78;
          const arcY = (1 - launchP) * 145 - Math.sin(launchP * Math.PI) * 85;
          const rot = (1 - launchP) * -18;
          const sc = 0.24 + launchP * 0.82;
          flyEnvRef.current.style.opacity = '1';
          flyEnvRef.current.style.transform = `translate3d(calc(-50% + ${arcX.toFixed(1)}px), calc(-50% + ${arcY.toFixed(1)}px), 0) rotate(${rot.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
        } else {
          flyEnvRef.current.style.opacity = '0';
        }
      }

      if (barRef.current) barRef.current.style.transform = `scaleX(${p.toFixed(4)})`;

      // Smoothly cross-blend into SOLID ivory envelope tabletop (ZERO flash of invite behind!)
      if (captionRef.current) {
        captionRef.current.style.opacity = `${(1 - backdropBlend).toFixed(3)}`;
      }
      if (rootRef.current) {
        rootRef.current.style.setProperty('--env-blend', backdropBlend.toFixed(3));
      }

      const nextPhase = p < 0.42 ? 0 : p < 0.64 ? 1 : 2;
      if (nextPhase !== phaseRef.current) {
        phaseRef.current = nextPhase;
        setPhaseLabel(nextPhase);
      }

      if (p >= 0.46 && !bellPlayedRef.current) {
        bellPlayedRef.current = true;
        sfx.playCycleBell();
      }
      if (p >= 0.63 && !whooshPlayedRef.current) {
        whooshPlayedRef.current = true;
        sfx.playEnvelopeWhoosh();
      }
    };

    const onWheel = (e) => {
      autoRef.current = false;
      setAutoPlaying(false);
      const step = clamp(e.deltaY * 0.00042, -0.025, 0.025);
      velRef.current = clamp(velRef.current + step * 0.25, -0.009, 0.009);
      targetRef.current = clamp(targetRef.current + step, 0, 1);
    };

    const onTouchStart = (e) => {
      lastTouchYRef.current = e.touches[0].clientY;
    };

    const onTouchMove = (e) => {
      if (lastTouchYRef.current === null) return;
      const dy = lastTouchYRef.current - e.touches[0].clientY;
      lastTouchYRef.current = e.touches[0].clientY;
      autoRef.current = false;
      setAutoPlaying(false);
      const step = clamp(dy * 0.0014, -0.03, 0.03);
      velRef.current = clamp(step * 0.25, -0.01, 0.01);
      targetRef.current = clamp(targetRef.current + step, 0, 1);
    };

    const onTouchEnd = () => {
      lastTouchYRef.current = null;
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (autoRef.current) {
        const speed = currentRef.current >= 0.44 && currentRef.current <= 0.62 ? 0.14 : 0.23;
        targetRef.current = clamp(targetRef.current + dt * speed, 0, 1);
      } else if (Math.abs(velRef.current) > 0.0003) {
        targetRef.current = clamp(targetRef.current + velRef.current, 0, 1);
        velRef.current *= 0.84;
      }

      currentRef.current += (targetRef.current - currentRef.current) * 0.12;
      const p = clamp(currentRef.current);
      applyScene(p);

      if (p >= 0.992 && !completedRef.current) {
        finishIntro();
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    applyScene(0);
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [finishIntro]);

  const captions = [t.cycleCaption1, t.cycleCaption2, t.cycleCaption3];

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[75] overflow-hidden flex flex-col justify-between select-none touch-none bg-[#f5e6d2]"
      style={{ '--env-blend': '0' }}
      role="dialog"
      aria-modal="true"
      aria-label={t.couple}
    >
      {/* Full-bleed Hand-Painted Watercolor Heritage Pol Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <img
          ref={bgRef}
          src={ASSETS.heritageBg}
          alt=""
          className="w-full h-full object-cover object-[center_72%]"
          style={{ willChange: 'transform', transform: 'scale(1.06)' }}
        />
        {/* Soft golden-hour atmospheric glaze for crisp headline readability */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,248,236,0.78) 0%, rgba(255,244,226,0.18) 38%, rgba(255,244,226,0.06) 72%, rgba(92,10,22,0.22) 100%)',
          }}
        />
      </div>

      {/* Gentle falling rose petals drifting through the breeze! */}
      <RosePetalFall active density="light" />

      {/* Solid Ivory Tabletop Blend Layer (transitions seamlessly into EnvelopeGate!) */}
      <div
        className="absolute inset-0 z-[25] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 35%, #fffdf8 0%, #f5ece0 52%, #e6d6c3 100%)',
          opacity: 'var(--env-blend, 0)',
        }}
        aria-hidden="true"
      />

      {/* Top Controls */}
      <div className="relative z-40 flex items-center justify-between p-4">
        <button
          type="button"
          onClick={finishIntro}
          className="px-3.5 py-1.5 rounded-full bg-[#fdfaf6]/92 border border-[#d4af37]/70 text-[#8b1526] text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer hover:bg-white transition backdrop-blur-xs"
        >
          <FastForward className="w-3.5 h-3.5" />
          {t.cycleSkip}
        </button>

        <button
          type="button"
          onClick={onToggleLang}
          className="px-3.5 py-1.5 rounded-full bg-[#fdfaf6]/92 border border-[#d4af37]/70 text-[#8b1526] text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer hover:bg-white transition backdrop-blur-xs"
        >
          <Languages className="w-3.5 h-3.5" />
          {lang === 'gu' ? 'English' : 'ગુજરાતી'}
        </button>
      </div>

      {/* Editorial Wedding Header */}
      <div ref={captionRef} className="relative z-20 text-center px-5 -mt-2">
        <p className={`text-xs sm:text-sm font-bold tracking-[0.22em] text-[#8b1526] drop-shadow-[0_1px_4px_rgba(255,255,255,0.9)] ${lang === 'gu' ? 'gu' : 'uppercase'}`}>
          {t.ganesh}
        </p>
        <h1 className={`mt-1 text-3xl sm:text-5xl text-[#7a1020] drop-shadow-[0_2px_10px_rgba(255,250,240,0.95)] ${lang === 'gu' ? 'gu-d' : 'en-d font-semibold'}`}>
          {t.brideName}
          <span className="font-serif italic text-[#b58724] mx-2">&amp;</span>
          {t.groomName}
        </h1>
        <p className="mt-2 inline-block px-3.5 py-1 rounded-full bg-[#fffaf0]/85 border border-[#d4af37]/50 backdrop-blur-xs text-xs sm:text-sm font-semibold text-[#5c0a16] shadow-xs">
          {captions[phaseLabel]}
        </p>
      </div>

      {/* Street Stage spacer */}
      <div className="relative flex-1 pointer-events-none" />

      {/* Bell Ring Speech Bubble anchored right above the handlebar bell */}
      <div
        ref={bellBubbleRef}
        className="absolute bottom-[36%] sm:bottom-[42%] lg:bottom-[46%] left-1/2 px-4 py-1.5 rounded-full bg-[#8b1526] text-[#f7e2a8] border border-[#f7e2a8] shadow-xl text-xs font-black z-30 pointer-events-none"
        style={{ opacity: 0, transition: 'opacity 0.22s ease' }}
      >
        🔔 TRING! TRING!
      </div>

      {/* Painted Watercolor Bicycle Courier anchored DIRECTLY to viewport bottom so tires rest ON the cobblestones! */}
      <div
        ref={bikeWrapRef}
        className="absolute bottom-[12%] sm:bottom-[10.5%] lg:bottom-[9.5%] left-0 w-[250px] sm:w-[320px] lg:w-[380px] z-[18] pointer-events-none"
        style={{ willChange: 'transform' }}
      >
        {/* Ground contact shadow directly underneath the two tire rims */}
        <div
          className="absolute left-[15%] right-[14%] bottom-[7.5%] h-3.5 rounded-full bg-[#3b1c0e]/35 blur-[6px] pointer-events-none"
          aria-hidden="true"
        />
        <CutoutCourier
          src={ASSETS.cycleCourier}
          alt="Royal Gujarati wedding cycle courier"
        />
      </div>

      {/* Flying Wax-Sealed Envelope launching from the marigold basket -> EXACT EnvelopeGate size! */}
      <div
        ref={flyEnvRef}
        className="fixed left-1/2 top-1/2 z-40 pointer-events-none"
        style={{ opacity: 0, willChange: 'transform, opacity' }}
        aria-hidden="true"
      >
        <div className="relative w-[min(88vw,390px)] aspect-[1.48/1] rounded-lg bg-gradient-to-br from-[#fffdf9] to-[#efe0cc] border border-[#c8ad8b] shadow-[0_30px_65px_rgba(74,7,17,0.35)] overflow-hidden">
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(180deg, #fcf6ed 0%, #eedbc3 100%)',
              clipPath: 'polygon(0 0, 100% 0, 50% 60%)',
            }}
          />
          <div className="absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-gradient-to-br from-[#d4af37] to-[#8b1526] border-2 border-[#fff4cc] flex items-center justify-center text-[#fff8e6] font-serif font-bold text-sm shadow-lg">
            J&amp;M
          </div>
          <div className="absolute bottom-2 inset-x-0 text-center text-[10px] font-bold text-[#8b1526] tracking-wider flex items-center justify-center gap-1">
            <Mail className="w-3 h-3" /> {t.couple}
          </div>
        </div>
      </div>

      {/* Bottom Interactive Controls (compact on bottom edge so street stays open!) */}
      <div className="relative z-40 pb-2.5 pt-1 px-4 flex flex-col items-center gap-1">
        <button
          type="button"
          onClick={startAutoSend}
          className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#8b1526] via-[#a61c30] to-[#720f1e] text-[#f7e2a8] border border-[#f7e2a8]/80 shadow-xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer hover:brightness-110 active:scale-95 transition"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>{autoPlaying ? t.cycleCaption2 : t.cycleSendBtn}</span>
        </button>

        <div className="w-44 h-1.5 rounded-full bg-[#fdfaf6]/65 border border-[#8b1526]/15 overflow-hidden">
          <div
            ref={barRef}
            className="h-full w-full bg-gradient-to-r from-[#d4af37] to-[#8b1526] origin-left"
            style={{ transform: 'scaleX(0)', willChange: 'transform' }}
          />
        </div>

        <p className="text-[11px] font-bold text-[#fffaf0] drop-shadow-[0_1px_3px_rgba(74,7,17,0.85)] flex items-center gap-1">
          <ChevronDown className="w-3.5 h-3.5 animate-bounce" />
          {t.cycleSubHint}
        </p>
      </div>
    </div>
  );
}
