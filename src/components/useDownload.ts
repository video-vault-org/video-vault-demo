import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../lib/ui';

type DownloadState = 'starting' | 'complete' | 'error' | 'cancelled' | { received: number; total: number };

const useDownload = function (src: string, filename: string) {
  const { t } = useLanguage();
  const active = useRef<AbortController | null>(null);
  const startedAt = useRef(0);
  const [state, setState] = useState<DownloadState | null>(null);

  useEffect(() => () => active.current?.abort(), [src]);

  const start = async function () {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    startedAt.current = Date.now();
    setState('starting');
    try {
      const response = await fetch(src, { signal: controller.signal });
      if (
        response.status !== 200 ||
        !response.body ||
        response.headers.get('content-type')?.split(';')[0] !== 'video/mp4'
      ) {
        throw new Error('Invalid video response');
      }
      const total = response.headers.has('content-encoding') ? 0 : Number(response.headers.get('content-length'));
      const reader = response.body.getReader();
      // Only the small public demo clips are buffered before handing them to the browser.
      const chunks: BlobPart[] = [];
      let received = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        received += value.byteLength;
        setState({ received, total });
      }
      controller.signal.throwIfAborted();
      if (!received || (total && received !== total)) throw new Error('Incomplete video');
      const link = document.createElement('a');
      link.download = filename;
      link.href = URL.createObjectURL(new Blob(chunks, { type: 'video/mp4' }));
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      link.click();
      setState('complete');
    } catch {
      setState(controller.signal.aborted ? 'cancelled' : 'error');
    } finally {
      active.current = null;
    }
  };

  const message = function () {
    switch (state) {
      case null:
        return '';
      case 'starting':
        return t('Download wird gestartet …', 'Starting download …');
      case 'complete':
        return t(
          'Alle Daten an den Browser übertragen. Prüfe den Abschluss im Downloadbereich des Browsers.',
          'All data transferred to the browser. Check completion in your browser’s downloads.'
        );
      case 'cancelled':
        return t('Download abgebrochen.', 'Download cancelled.');
      case 'error':
        return t('Download fehlgeschlagen. Bitte erneut herunterladen.', 'Download failed. Please download it again.');
      default:
        return (
          'Download: ' +
          (state.total > 0
            ? Math.floor((state.received / state.total) * 100) + '%'
            : Math.ceil(state.received / 1024) + ' KiB')
        );
    }
  };

  return {
    start,
    metrics: state && typeof state === 'object' ? { ...state, startedAt: startedAt.current } : undefined,
    pending: state === 'starting' || (state !== null && typeof state === 'object'),
    failed: state === 'error',
    message: message(),
    cancel: () => active.current?.abort(),
    dismiss: () => setState(null)
  };
};

export { useDownload };
