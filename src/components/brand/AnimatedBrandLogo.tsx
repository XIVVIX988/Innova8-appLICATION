import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Play, Sparkles } from 'lucide-react';

/**
 * Official INNOVA8 Animated Brand Logo Asset
 * Supplied asset URL preserved verbatim per Section 2.1 of the Master Build Prompt:
 * - Never stretched, cropped, recolored, or redrawn.
 * - Preserves 16:9 native aspect ratio and white studio canvas.
 * - Respects prefers-reduced-motion with exact static frame fallback.
 */
export const OFFICIAL_LOGO_VIDEO_URL =
  'https://www.designarena.ai/u/f4223636-c7bc-4010-a3c3-c3ff47b09c6f';
export const OFFICIAL_LOGO_POSTER_URL = '/brand/innova8-poster-16x9.png';
export const OFFICIAL_LOGO_LOCKUP_URL = '/brand/innova8-lockup-light.png';
export const OFFICIAL_LOGO_ICON_URL = '/brand/innova8-icon-128.png';

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return reduced;
}

interface AnimatedBrandLogoProps {
  className?: string;
  autoPlayOnce?: boolean;
  showReplayControl?: boolean;
  onComplete?: () => void;
}

export const AnimatedBrandLogo: React.FC<AnimatedBrandLogoProps> = ({
  className = '',
  autoPlayOnce = true,
  showReplayControl = false,
  onComplete,
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    if (reducedMotion || !autoPlayOnce || videoFailed) return;
    const vid = videoRef.current;
    if (!vid) return;
    vid.currentTime = 0;
    const playPromise = vid.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Autoplay blocked or codec unavailable — poster / static frame fallback handles cleanly
        setEnded(true);
      });
    }
  }, [reducedMotion, autoPlayOnce, videoFailed]);

  const handleReplay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    setEnded(false);
    vid.currentTime = 0;
    vid.play().catch(() => setVideoFailed(true));
  };

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-white select-none ${className}`}
      style={{ aspectRatio: '16 / 9' }}
    >
      {reducedMotion || videoFailed ? (
        <img
          src={OFFICIAL_LOGO_POSTER_URL}
          alt="INNOVA8 — Ideas don't have to end at ideas."
          className="h-full w-full object-contain bg-white"
        />
      ) : (
        <video
          ref={videoRef}
          src={OFFICIAL_LOGO_VIDEO_URL}
          poster={OFFICIAL_LOGO_POSTER_URL}
          muted
          playsInline
          preload="auto"
          onEnded={() => {
            setEnded(true);
            onComplete?.();
          }}
          onError={() => {
            setVideoFailed(true);
            onComplete?.();
          }}
          aria-label="Official INNOVA8 animated brand logo: Ideas don't have to end at ideas."
          className="h-full w-full object-contain bg-white"
        />
      )}

      {showReplayControl && ended && !reducedMotion && !videoFailed && (
        <button
          type="button"
          onClick={handleReplay}
          title="Replay official brand animation"
          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/95 px-3 py-1 text-xs font-medium text-[#0A0A2E] shadow-sm hover:border-[#7B2FFF]/40 hover:text-[#7B2FFF] transition"
        >
          <Play className="h-3 w-3 fill-current" />
          Replay Logo
        </button>
      )}
    </div>
  );
};

interface BrandLockupProps {
  compact?: boolean;
  className?: string;
}

export const BrandLockup: React.FC<BrandLockupProps> = ({ compact = false, className = '' }) => {
  if (compact) {
    return (
      <span className={`inline-flex items-center gap-2 ${className}`}>
        <img
          src={OFFICIAL_LOGO_ICON_URL}
          alt="INNOVA8 mark"
          className="h-8 w-8 object-contain shrink-0"
        />
        <span className="font-display font-extrabold tracking-tight text-lg text-[#0A0A2E]">
          INNOVA<span className="innova8-gradient-text">8</span>
        </span>
      </span>
    );
  }

  return (
    <img
      src={OFFICIAL_LOGO_LOCKUP_URL}
      alt="INNOVA8 — Ideas don't have to end at ideas."
      className={`object-contain ${className}`}
    />
  );
};

interface StartupSplashProps {
  onFinish: () => void;
}

export const StartupSplash: React.FC<StartupSplashProps> = ({ onFinish }) => {
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const timeoutMs = reducedMotion ? 900 : 4400;
    const timer = window.setTimeout(() => {
      onFinish();
    }, timeoutMs);
    return () => window.clearTimeout(timer);
  }, [reducedMotion, onFinish]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="INNOVA8 Startup Experience"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white px-6"
    >
      <div className="w-full max-w-2xl">
        <AnimatedBrandLogo autoPlayOnce onComplete={() => window.setTimeout(onFinish, 350)} />
      </div>

      <div className="mt-6 flex flex-col sm:flex-row items-center gap-4">
        <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
          <Sparkles className="h-3.5 w-3.5 text-[#7B2FFF]" />
          Discover • Develop • Collaborate • Build
        </span>
        <button
          type="button"
          onClick={onFinish}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-xs font-semibold text-[#0A0A2E] hover:border-[#7B2FFF] hover:text-[#7B2FFF] transition cursor-pointer"
        >
          Skip Intro
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
