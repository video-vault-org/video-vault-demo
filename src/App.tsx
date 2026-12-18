import { parseVideoLink } from './lib/videoLinks';
import { Header } from './components/Header';
import { useEffect, useMemo, useState } from 'react';
import { config, videos as demoVideos, mediaPath } from './lib/demo';
import { Gallery, useFavorites } from './components/Gallery';
import { Icon } from './components/Icon';
import type { PlainVideo } from './lib/types';
import { Dialog, LanguageProvider, useLanguage } from './lib/ui';
import { VideoOverlay } from './components/VideoOverlay';
import { StorageManagement } from './components/StorageManagement';
import { Users } from './components/Users';

const WEBSITE = 'https://video-vault.de/';

const Archive = function () {
  const { t, language } = useLanguage();
  const videos = useMemo(() => demoVideos(language), [language]);
  const [selected, setSelected] = useState<PlainVideo>(),
    [account, setAccount] = useState(false),
    [storage, setStorage] = useState(false),
    [cancelled, setCancelled] = useState(false),
    [management, setManagement] = useState(false),
    [notice, setNotice] = useState('');
  const readOnly = t('In der schreibgeschützten Demo nicht verfügbar.', 'Unavailable in this read-only demo.');
  const namespace = 'videovault.demo.';
  const { favorites, toggle } = useFavorites(namespace);
  const [play, setPlay] = useState(false);
  const [link, setLink] = useState(() => parseVideoLink(location.hash));

  useEffect(() => {
    const changed = function () {
      setLink(parseVideoLink(location.hash));
    };
    window.addEventListener('hashchange', changed);
    return () => window.removeEventListener('hashchange', changed);
  }, []);

  useEffect(() => {
    if (!link || selected) return;
    const match = videos.find((v) => v.videoId === link.videoId);
    if (!match) return;
    setPlay(false);
    setSelected(match);
    history.replaceState(null, '', location.pathname + location.search);
  }, [videos, link, selected]);

  useEffect(() => {
    if (!cancelled) return;
    const timer = window.setTimeout(() => setCancelled(false), 8000);
    return () => window.clearTimeout(timer);
  }, [cancelled]);

  const closePlayer = function (downloadCancelled: boolean) {
    setCancelled(downloadCancelled);
    setSelected(undefined);
    setLink(null);
  };

  const playerProps = selected
    ? {
        namespace,
        autoPlay: play,
        startAt: link?.startAt,
        favorite: favorites.has(selected.videoId),
        toggleFavorite: () => toggle(selected.videoId)
      }
    : {};

  return (
    <>
      <Header title={config.app.title} name="Demo" username="demo">
        <button onClick={() => setAccount(true)}>{t('Mein Konto', 'My account')}</button>
        <button onClick={() => setStorage(true)}>{t('Speicher und Integrität', 'Storage and integrity')}</button>
        <button onClick={() => setManagement(true)}>{t('Benutzerverwaltung', 'User management')}</button>
        <button
          onClick={() =>
            setNotice(
              t(
                'Die Demo verwendet die mitgelieferte Anzeige-Konfiguration.',
                'The demo uses its bundled display settings.'
              )
            )
          }
          title={t(
            'Aktuelle Einstellungen für Titel, Logos, Meta-Felder, Filter und Sortierung vom Server laden',
            'Load the latest settings for the title, logos, metadata fields, filters and sorting from the server'
          )}
        >
          {t('Anzeige-Einstellungen aktualisieren', 'Refresh display settings')}
        </button>
      </Header>
      <main className="archive">
        <div className="page-heading">
          <div>
            <span className="eyebrow">{t('DEIN DEMO-ARCHIV', 'YOUR DEMO ARCHIVE')}</span>
            <h1>{t('Geschichten, die bleiben.', 'Stories worth keeping.')}</h1>
            <p className="muted">
              {videos.length}{' '}
              {videos.length === 1
                ? t('Video · öffentliche Beispieldaten', 'video · public sample data')
                : t('Videos · öffentliche Beispieldaten', 'videos · public sample data')}{' '}
            </p>
          </div>
          <div className="actions">
            <button
              onClick={() =>
                setNotice(
                  t('Die Beispieldaten sind bereits aktuell.', 'The bundled example data is already up to date.')
                )
              }
            >
              <Icon name="refresh" /> {t('Aktualisieren', 'Refresh')}
            </button>
            <button className="primary" disabled title={readOnly}>
              <Icon name="add" /> {t('Video hinzufügen', 'Add video')}
            </button>
            <button disabled title={readOnly}>
              {t('Ordner importieren', 'Import folder')}
            </button>
          </div>
        </div>

        <Gallery
          videos={videos}
          namespace={namespace}
          meta={config.meta}
          favorites={favorites}
          toggle={toggle}
          ready={true}
          canAdd={false}
          open={(v, autoplay) => {
            setLink(null);
            setPlay(autoplay);
            setCancelled(false);
            setSelected(v);
          }}
          thumbnail={(v) => (
            <div className="thumbnail-frame">
              <img src={mediaPath(v.videoId, 'thumbnail')} alt="" loading="lazy" />
            </div>
          )}
        >
          {notice && (
            <p className="notice" role="status">
              {notice}
            </p>
          )}
        </Gallery>
      </main>
      {selected && (
        <VideoOverlay
          video={videos.find((video) => video.videoId === selected.videoId)!}
          {...playerProps}
          close={closePlayer}
        />
      )}
      {cancelled && (
        <aside className="notice download-toast" role="status" aria-label={t('Download abgebrochen', 'Download cancelled')} aria-atomic="true">
          <p>{t('Download wegen Verlassen der Videoansicht abgebrochen.', 'Download cancelled because you left the video view.')}</p>
          <button onClick={() => setCancelled(false)}>{t('Hinweis schließen', 'Dismiss notice')}</button>
        </aside>
      )}
      {storage && <StorageManagement videos={videos} close={() => setStorage(false)} />}
      {management && <Users close={() => setManagement(false)} />}
      {account && (
        <Dialog title={t('Mein Konto', 'My account')} close={() => setAccount(false)}>
          <p>
            {t(
              'Du erkundest die Anwendung als Demo-Gast. Es gibt kein echtes Benutzerkonto und keine Anmeldung.',
              'You are exploring as a demo guest. There is no real user account or sign-in.'
            )}
          </p>
          <dl className="details">
            <div>
              <dt>{t('Anzeigename', 'Display name')}</dt>
              <dd>Demo</dd>
            </div>
            <div>
              <dt>{t('Benutzername', 'Username')}</dt>
              <dd>demo</dd>
            </div>
          </dl>
          <div className="actions">
            <button disabled title={readOnly}>
              {t('Anzeigenamen ändern', 'Change display name')}
            </button>
            <button disabled title={readOnly}>
              {t('Benutzernamen ändern', 'Change username')}
            </button>
            <button disabled title={readOnly}>
              {t('Passwort ändern', 'Change password')}
            </button>
            <button disabled title={readOnly}>
              {t('Konto löschen', 'Delete account')}
            </button>
          </div>
          <p className="muted">{readOnly}</p>
        </Dialog>
      )}
    </>
  );
};

const Application = function () {
  const { t, language } = useLanguage();
  return (
    <div className="app-shell">
      <aside className="notice demo-notice" aria-label={t('Demo-Hinweis', 'Demo notice')}>
        <strong>{t('Öffentliche Read-only-Demo', 'Public read-only demo')}</strong>
        <span>
          {t(
            'Ohne Anmeldung. Alle Inhalte sind frei zugängliche Beispiele. Hochladen und Änderungen sind deaktiviert. Anders als im echten Archiv sind diese Beispieldaten nicht verschlüsselt.',
            'No sign-in. All content is public sample data. Uploads and changes are disabled. Unlike a real archive, these examples are not encrypted.'
          )}
        </span>
      </aside>
      <Archive />
      <footer className="site-footer">
        <a href={WEBSITE} target="_blank" rel="noreferrer">
          <img src="/videovault-logo.png" alt="" />
          Powered by <strong>VideoVault</strong> ↗
        </a>
        <a
          href={`${WEBSITE}${language}/${language === 'de' ? 'impressum' : 'imprint'}.html`}
          target="_blank"
          rel="noreferrer"
        >
          {t('Impressum', 'Legal notice')}
        </a>
        <a
          href={`${WEBSITE}${language}/${language === 'de' ? 'datenschutz' : 'privacy'}.html`}
          target="_blank"
          rel="noreferrer"
        >
          {t('Datenschutz', 'Privacy')}
        </a>
        <span>{t('Beispieldaten · Nur zum Ausprobieren', 'Sample data · For exploration only')}</span>
      </footer>
    </div>
  );
};

const App = function () {
  return (
    <LanguageProvider>
      <Application />
    </LanguageProvider>
  );
};

export { WEBSITE };
export default App;
