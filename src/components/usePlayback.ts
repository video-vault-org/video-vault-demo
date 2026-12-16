import { useEffect, useState } from 'react';

interface Options {
  videoId: string;
  startAt?: number;
  autoPlay?: boolean;
}

const usePlayback = function ({ videoId, startAt, autoPlay }: Options) {
  const [player, setPlayer] = useState<HTMLVideoElement | null>(null);
  const [duration, setDuration] = useState(0);
  const [resume, setResume] = useState(0);
  const key = 'videovault.demo.position:' + videoId;

  useEffect(() => {
    if (!player) return;
    let disposed = false;
    let previous = -1;
    let initialized = false;

    const save = function () {
      if (!initialized || !key || !Number.isFinite(player.duration) || !player.duration) return;
      const position = player.ended || player.duration - player.currentTime < 1 ? 0 : Math.floor(player.currentTime);
      if (previous === position || (previous < 0 && !position && !player.ended)) return;
      previous = position;
      const data = { position, duration: player.duration };
      try {
        localStorage.setItem(key, JSON.stringify(data));
        window.dispatchEvent(new CustomEvent('vault:position', { detail: { ...data, videoId } }));
      } catch {
        // The player works without storage permission as well.
      }
    };

    const ready = function () {
      if (!Number.isFinite(player.duration) || player.duration <= 0 || initialized) return;
      initialized = true;
      setDuration(player.duration);
      let stored;
      try {
        if (startAt === undefined) stored = JSON.parse(localStorage.getItem(key) ?? 'null');
      } catch {
        // An unavailable or corrupt local position is ignored.
      }
      if (disposed || player.currentTime > 0) return;
      const saved = stored?.duration === player.duration && Number.isFinite(stored.position) ? stored.position : 0;
      previous = saved;
      const position = startAt ?? saved;
      if (position > 0 && position < player.duration) {
        player.currentTime = position;
        if (startAt === undefined) setResume(position);
      }
      if (autoPlay)
        void player.play().catch(() => {
          /* The browser may require a direct click on Play. */
        });
    };

    player.addEventListener('loadedmetadata', ready);
    player.addEventListener('durationchange', ready);
    player.addEventListener('pause', save);
    player.addEventListener('ended', save);
    window.addEventListener('pagehide', save);
    const interval = setInterval(save, 5000);
    if (player.readyState >= 1) void ready();
    return () => {
      disposed = true;
      clearInterval(interval);
      player.removeEventListener('loadedmetadata', ready);
      player.removeEventListener('durationchange', ready);
      player.removeEventListener('pause', save);
      player.removeEventListener('ended', save);
      window.removeEventListener('pagehide', save);
      save();
    };
  }, [player, videoId, key, startAt, autoPlay]);

  const seek = function (seconds: number) {
    if (!player || seconds >= duration) return;
    player.currentTime = seconds;
    setResume(0);
    player.scrollIntoView?.({ block: 'nearest' });
  };

  return { player, setPlayer, duration, resume, seek };
};

export { usePlayback };
