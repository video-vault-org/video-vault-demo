import type { PlainVideo } from '../lib/types';
import { Dialog, useLanguage } from '../lib/ui';

const StorageManagement = function ({ videos, close }: { videos: PlainVideo[]; close: () => void }) {
  const { t } = useLanguage();
  const readOnly = t('In der schreibgeschützten Demo nicht verfügbar.', 'Unavailable in this read-only demo.');
  const sizes: Record<string, number> = { lake: 80, mountains: 76, garden: 98 };
  return (
    <Dialog title={t('Speicher und Integrität', 'Storage and integrity')} close={close}>
      <h3>{t('Offline-Daten dieses Kontos', 'Offline data for this account')}</h3>
      <p className="muted">
        {t(
          'Beispielwerte für die öffentlichen Demo-Videos. Der tatsächliche Speicherverbrauch deines Browsers wird nicht ausgelesen.',
          'Sample values for the public demo videos. Your actual browser storage usage is not read.'
        )}
      </p>
      <dl className="details">
        <div><dt>{t('Katalog', 'Catalog')}</dt><dd>4 KiB</dd></div>
        <div><dt>{t('Vorschaubilder', 'Thumbnails')}</dt><dd>71 KiB</dd></div>
        <div><dt>{t('Offline-Videos', 'Offline videos')}</dt><dd>{videos.reduce((sum, video) => sum + sizes[video.videoId], 0)} KiB</dd></div>
      </dl>
      {videos.map((video) => (
        <div className="actions" key={video.videoId}>
          <strong>{video.plainTitle}</strong> {sizes[video.videoId]} KiB
          <button disabled title={readOnly}>{t('Offline-Kopie entfernen', 'Remove offline copy')}</button>
        </div>
      ))}
      <h3>{t('Archiv auf dem Server prüfen', 'Check the archive on the server')}</h3>
      <p>{t(
        'Die vollständige Prüfung lädt das verschlüsselte Archiv herunter und prüft es lokal. Die Demo enthält nur öffentliche, unverschlüsselte Beispiele.',
        'A full check downloads the encrypted archive and verifies it locally. The demo contains only public, unencrypted examples.'
      )}</p>
      <button disabled title={readOnly}>{t('Integritätsprüfung starten', 'Start integrity check')}</button>
      <h3>{t('Fehlende Angaben ergänzen', 'Fill missing information')}</h3>
      <div className="actions">
        <label><input type="checkbox" disabled /> {t('Fehlende Dateifingerabdrücke ergänzen', 'Fill missing file fingerprints')}</label>
        <label><input type="checkbox" disabled /> {t('Fehlende Videolängen ergänzen', 'Fill missing durations')}</label>
        <button disabled title={readOnly}>{t('Ergänzung starten', 'Fill missing information')}</button>
      </div>
    </Dialog>
  );
};

export { StorageManagement };
