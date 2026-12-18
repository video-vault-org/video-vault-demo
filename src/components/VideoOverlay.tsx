import { useEffect, useState } from 'react';
import type { PlainVideo } from '../lib/types';
import { config, mediaPath } from '../lib/demo';
import { formatValue } from '../lib/catalog';
import { Dialog, useLanguage } from '../lib/ui';
import { useDownload } from './useDownload';
import { Comments } from './Comments';

import { clock } from '../lib/videoLinks';
import { ChapterList, ShareActions, useVideoLink } from './PlayerDetails';
import { TransferStatus } from './TransferStatus';
import { usePlayback } from './usePlayback';
import './player.css';

interface VideoOverlayProps {
  video: PlainVideo;
  close: (downloadCancelled: boolean) => void;
  autoPlay?: boolean;
  startAt?: number;
  favorite?: boolean;
  toggleFavorite?: () => void;
}

const VideoOverlay = function ({ video, close, autoPlay, startAt, favorite, toggleFavorite }: VideoOverlayProps) {
  const { t, language } = useLanguage();
  const [comments, setComments] = useState(false);
  const src = mediaPath(video.videoId, 'video');
  const download = useDownload(src, `${video.plainTitle}.mp4`);
  const readOnly = t('In der schreibgeschützten Demo nicht verfügbar.', 'Unavailable in this read-only demo.');

  const [playbackFailed, setPlaybackFailed] = useState(false);
  const downloading = download.pending;
  const { player, setPlayer, duration, resume, seek } = usePlayback({
    videoId: video.videoId,
    autoPlay,
    startAt
  });
  const { copy, feedback } = useVideoLink();
  const preventClose = t(
    'Das Schließen dieser Ansicht bricht den Download ab. Trotzdem schließen?',
    'Closing this view cancels the download. Close anyway?'
  );

  useEffect(() => {
    if (!downloading) return;
    const warn = function (event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    };

    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [downloading]);

  return (
    <Dialog
      title={video.plainTitle}
      close={() => {
        if (!downloading || confirm(preventClose)) close(downloading);
      }}
    >
      <div className="player-layout">
        <div className="player-main">
          <div className="video-stage">
            <video
              ref={setPlayer}
              controls
              playsInline
              preload="metadata"
              src={src}
              onError={() => setPlaybackFailed(true)}
              onLoadedData={() => setPlaybackFailed(false)}
              poster={mediaPath(video.videoId, 'thumbnail')}
            />
          </div>
          {playbackFailed && (
            <p className="error" role="alert">
              {t('Wiedergabe fehlgeschlagen. Verbindung oder Dateiformat prüfen.', 'Playback failed. Check the connection or file format.')}
            </p>
          )}
          {resume > 0 && (
            <button className="link-button" onClick={() => seek(0)}>
              {t(`Fortgesetzt bei ${clock(resume)} · Von vorn beginnen`, `Resumed at ${clock(resume)} · Start over`)}
            </button>
          )}

          <div className="actions">
            {toggleFavorite && (
              <button aria-pressed={favorite} onClick={toggleFavorite}>
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill={favorite ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth="1.8"
                  aria-hidden="true"
                >
                  <path d="M12 21 3 12C-2 5 7 0 12 6c5-6 14-1 9 6Z" />
                </svg>
                {t('Favorit', 'Favourite')}
              </button>
            )}
            <a
              className="button"
              href={src}
              download={`${video.plainTitle}.mp4`}
              aria-disabled={download.pending}
              onClick={(event) => {
                event.preventDefault();
                void download.start();
              }}
            >
              {t('Herunterladen', 'Download')}
            </a>
            <button disabled title={readOnly}>
              {t('Für Offline-Wiedergabe speichern', 'Save for offline playback')}
            </button>
            <details className="video-more">
              <summary>{t('Weitere Aktionen', 'More actions')}</summary>
              <div
                onClick={(event) => {
                  if ((event.target as Element).closest('button'))
                    event.currentTarget.closest('details')?.removeAttribute('open');
                }}
              >
                <ShareActions player={player} videoId={video.videoId} copy={copy} />
                <button disabled title={readOnly}>
                  {t('Bearbeiten', 'Edit')}
                </button>
                <button disabled title={readOnly}>
                  {t('Dateien ersetzen', 'Replace files')}
                </button>
                <button disabled title={readOnly} className="danger">
                  {t('Löschen', 'Delete')}
                </button>
              </div>
            </details>
          </div>
          {feedback}
          {download.message && (
            <section className="notice" aria-label={t('Video-Download', 'Video download')}>
              <strong>{video.plainTitle}</strong>
              <p role={download.failed ? 'alert' : 'status'}>{download.message}</p>
              {download.metrics && download.metrics.total > 0 ? (
                <TransferStatus {...download.metrics} />
              ) : (
                download.pending && <progress aria-label={t('Download-Fortschritt', 'Download progress')} />
              )}
              {download.pending ? (
                <button onClick={download.cancel}>{t('Download abbrechen', 'Cancel download')}</button>
              ) : (
                <button onClick={download.dismiss}>{t('Hinweis schließen', 'Dismiss notice')}</button>
              )}
            </section>
          )}
          <div className="actions">
            <button disabled title={readOnly}>{t('Kinoabend starten', 'Start watch party')}</button>
          </div>
        </div>
        <div className="player-side">
          <div className="player-tabs">
            <button aria-pressed={!comments} onClick={() => setComments(false)}>
              {t('Details', 'Details')}
            </button>
            <button aria-pressed={comments} onClick={() => setComments(true)}>
              {t('Kommentare', 'Comments')}
            </button>
          </div>
          {comments ? (
            <Comments videoId={video.videoId} seek={seek} duration={duration} />
          ) : (
            <>
              <p className="recorded">
                {formatValue(video.recorded, { type: config.meta.recorded.withTime ? 'datetime' : 'date' }, language)}
              </p>
              <ChapterList player={player} description={video.plainDescription} duration={duration} seek={seek} />
              <dl className="details">
                {config.meta.fields
                  .filter((field) => field.showInDetails)
                  .map((field) => (
                    <div key={field.key}>
                      <dt>{field.name[language]}</dt>
                      <dd>{formatValue(video.meta[field.key], field, language)}</dd>
                    </div>
                  ))}
              </dl>
              <p className="muted">
                {t(
                  'Öffentlicher Beispielclip: animierte Illustration, keine private Aufnahme. Änderungen sind in dieser Demo deaktiviert.',
                  'Public example clip: an animated illustration, not a private recording. Changes are disabled in this demo.'
                )}
              </p>
            </>
          )}
        </div>
      </div>
    </Dialog>
  );
};

export { VideoOverlay };
