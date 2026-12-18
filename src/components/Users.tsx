import { useState } from 'react';
import { Dialog, useLanguage } from '../lib/ui';

const users = [
  { username: 'alex', displayName: 'Alex', admin: true, editor: true, moderator: false },
  { username: 'sam', displayName: 'Sam', admin: false, editor: false, moderator: false },
  { username: 'robin', displayName: 'Robin', admin: false, editor: true, moderator: true }
];

const Users = function ({ close }: { close: () => void }) {
  const [selected, select] = useState(users[0]);
  const { t } = useLanguage();
  const readOnly = t('In der schreibgeschützten Demo nicht verfügbar.', 'Unavailable in this read-only demo.');
  return (
    <Dialog title={t('Benutzerverwaltung', 'User management')} close={close}>
      <p>{t('Fiktive Beispielkonten. Konten, Passwörter und Rollen lassen sich in der Demo nicht ändern.', 'Fictional example accounts. Accounts, passwords and roles cannot be changed in this demo.')}</p>
      <button className="primary" disabled title={readOnly}>
        {t('Nutzer hinzufügen', 'Add user')}
      </button>
      <div className="user-layout">
        <div className="user-list">
          {users.map((user) => (
            <button key={user.username} aria-pressed={selected === user} onClick={() => select(user)}>
              {user.displayName}
              <small>@{user.username}</small>
            </button>
          ))}
        </div>
        <section>
          <h3>{selected.displayName}</h3>
          <label className="field">
            {t('Benutzername', 'Username')}
            <input disabled value={selected.username} />
          </label>
          <label className="field">
            {t('Anzeigename', 'Display name')}
            <input disabled value={selected.displayName} />
          </label>
          <div className="actions">
            <label><input type="checkbox" checked={selected.admin} disabled /> Administrator</label>
            <label><input type="checkbox" checked={selected.editor} disabled /> {t('Redakteur', 'Editor')}</label>
            <label><input type="checkbox" checked={selected.moderator} disabled /> Moderator</label>
          </div>
          <div className="actions">
            <button disabled title={readOnly}>{t('Speichern', 'Save')}</button>
            <button disabled title={readOnly}>
              {t('Passwort zurücksetzen & Link erzeugen', 'Reset password & create link')}
            </button>
            <button disabled className="danger" title={readOnly}>{t('Nutzer löschen', 'Delete user')}</button>
          </div>
        </section>
      </div>
    </Dialog>
  );
};

export { Users };
