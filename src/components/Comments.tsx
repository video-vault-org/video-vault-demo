import { useState } from 'react';
import { commentPage, commentPageSize } from '../lib/demo';
import { Timecodes } from './Timecodes';
import { useLanguage } from '../lib/ui';

const Comments = function ({
  videoId,
  seek,
  duration
}: {
  videoId: string;
  seek: (time: number) => void;
  duration: number;
}) {
  const { t, language } = useLanguage();
  const [pages, setPages] = useState(1);
  const page = commentPage(videoId, 0, pages * commentPageSize);
  const readOnly = t('In der schreibgeschützten Demo nicht verfügbar.', 'Unavailable in this read-only demo.');

  return (
    <section aria-label={t('Kommentare', 'Comments')}>
      <p className="muted">{t('Beispielkommentare – nur zum Lesen.', 'Example comments – read only.')}</p>
      <div className="comments">
        {page.comments.map((comment) => (
          <article className={`comment ${comment.deleted ? 'tombstone' : ''}`} key={comment.commentId}>
            <small>
              {comment.displayName ?? t('[Gelöschter Nutzer]', '[Deleted user]')} ·{' '}
              {new Date(comment.created).toLocaleString(language === 'en' ? 'en-GB' : 'de-DE', {dateStyle:'long',timeStyle:'short'})}
              {comment.edited && (
                <>
                  {' '}
                  {t('· bearbeitet', '· edited')}{' '}
                  <time dateTime={comment.lastModified}>
                    {new Date(comment.lastModified).toLocaleString(language === 'en' ? 'en-GB' : 'de-DE', {dateStyle:'long',timeStyle:'short'})}
                  </time>
                </>
              )}
            </small>
            <p className="prewrap">
              {comment.deleted ? (
                t('Gelöscht', 'Deleted')
              ) : (
                <Timecodes text={comment.content[language]} duration={duration} seek={seek} />
              )}
            </p>
            {!comment.deleted && (
              <div className="actions">
                <button disabled title={readOnly}>
                  {t('Bearbeiten', 'Edit')}
                </button>
                <button disabled title={readOnly}>
                  {t('Löschen', 'Delete')}
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
      {page.next !== null && (
        <button onClick={() => setPages(pages + 1)}>{t('Weitere Kommentare laden', 'Load more comments')}</button>
      )}
      <label className="field">
        <span>{t('Dein Kommentar', 'Your comment')}</span>
        <textarea disabled rows={3} placeholder={readOnly} />
      </label>
      <label className="stamp">
        <input type="checkbox" disabled title={readOnly} />
        {t('Zeitposition einfügen', 'Include playback time')}
      </label>
      <button className="primary" disabled title={readOnly}>
        {t('Speichern', 'Save')}
      </button>
    </section>
  );
};

export { Comments };
