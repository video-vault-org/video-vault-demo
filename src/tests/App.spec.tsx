import { describe, expect, test, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { config } from '../lib/demo';

const details = async function () {
  const actor = userEvent.setup();
  await actor.click(screen.getAllByRole('button', { name: /Mehr Details/ })[0]);
  return actor;
};

describe('read-only static demo', () => {
  test('starts directly, explains public examples and never calls an API', () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Geschichten, die bleiben.' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Ein Sommer am See' })).toBeVisible();
    expect(screen.queryByLabelText('Passwort')).not.toBeInTheDocument();
    expect(screen.getByRole('complementary', { name: 'Demo-Hinweis' })).toHaveTextContent('nicht verschlüsselt');
    expect(screen.getByRole('button', { name: /Video hinzufügen/ })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: /Benutzermenü|User menu/ }));
    expect(screen.getByRole('button', { name: 'Benutzerverwaltung' })).toBeEnabled();
    expect(fetch).not.toHaveBeenCalled();
  });

  test('combines search, configured filters and dates, then resets', async () => {
    render(<App />);
    const actor = userEvent.setup();
    await actor.click(screen.getByRole('button', { name: 'Filter' }));
    await actor.selectOptions(screen.getByLabelText('Kategorie'), 'Freizeit / Leisure');
    expect(screen.getAllByRole('heading', { level: 2 }).map((n) => n.textContent)).toEqual(['Ein Abend im Garten']);
    await actor.click(screen.getByRole('button', { name: 'Zurücksetzen' }));
    await actor.type(screen.getByLabelText('Personen'), 'Sam');
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(2);
    await actor.type(screen.getByRole('searchbox', { name: 'Videos durchsuchen' }), 'Wolken');
    expect(screen.getAllByRole('heading', { level: 2 }).map((n) => n.textContent)).toEqual(['Unterwegs in den Bergen']);
    await actor.clear(screen.getByRole('searchbox', { name: 'Videos durchsuchen' }));
    await actor.clear(screen.getByLabelText('Personen'));
    await actor.type(screen.getByRole('searchbox', { name: 'Videos durchsuchen' }), 'no-such-video');
    expect(screen.getByText('Keine passenden Videos')).toBeVisible();
    await actor.click(screen.getByRole('button', { name: 'Zurücksetzen' }));
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(3);
  });

  test('shows complete details, static media and title-based download with disabled writes', async () => {
    render(<App />);
    const actor = await details();
    const dialog = screen.getByRole('dialog', { name: 'Ein Sommer am See' });
    expect(dialog.querySelector('video')).toHaveAttribute('src', '/demo/lake.mp4');
    expect(within(dialog).getByRole('link', { name: 'Herunterladen' })).toHaveAttribute('download', 'Ein Sommer am See.mp4');
    expect(within(dialog).getByText('Am See')).toBeVisible();
    await actor.click(within(dialog).getByText('Weitere Aktionen'));
    expect(within(dialog).getByRole('button', { name: 'Bearbeiten' })).toBeDisabled();
    expect(within(dialog).getByRole('button', { name: 'Löschen' })).toBeDisabled();
    await actor.click(within(dialog).getByRole('button', { name: 'Schließen' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  test('shows the full first page of comments, shows edited dates and tombstones and prevents writes', async () => {
    render(<App />);
    const actor = await details();
    await actor.click(screen.getByRole('button', { name: 'Kommentare' }));
    const dialog = screen.getByRole('region', { name: 'Kommentare' });
    expect(dialog.querySelector('time')).toHaveAttribute('dateTime', '2026-08-12T12:10:00Z');
    expect(within(dialog).getByLabelText('Dein Kommentar')).toBeDisabled();
    expect(within(dialog).getByRole('button', { name: 'Speichern' })).toBeDisabled();
    expect(dialog.querySelectorAll('.comment')).toHaveLength(4);
    expect(within(dialog).getByText('Gelöscht')).toBeVisible();
    expect(within(dialog).queryByRole('button', { name: 'Weitere Kommentare laden' })).not.toBeInTheDocument();
    await actor.click(screen.getByRole('button', { name: 'Details' }));
    expect(screen.getByRole('dialog', { name: 'Ein Sommer am See' })).toBeVisible();
  });

  test('translates content and persists language; account stays read-only', async () => {
    render(<App />);
    const actor = userEvent.setup();
    await actor.click(screen.getByRole('button', { name: 'Sprache wechseln' }));
    expect(screen.getByRole('heading', { name: 'A summer by the lake' })).toBeVisible();
    expect(localStorage.getItem('videovault.demo.language')).toBe('en');
    fireEvent.click(screen.getByRole('button', { name: /Benutzermenü|User menu/ }));
    await actor.click(screen.getByRole('button', { name: 'My account' }));
    const dialog = screen.getByRole('dialog', { name: 'My account' });
    expect(within(dialog).getByRole('button', { name: 'Change password' })).toBeDisabled();
    expect(within(dialog).getByRole('button', { name: 'Delete account' })).toBeDisabled();
    expect(within(dialog).getByText(/no real user account/)).toBeVisible();
  });
});

test('shows fictional users while disabling all account and role changes', async () => {
  render(<App />);
  const actor = userEvent.setup();
  fireEvent.click(screen.getByRole('button', { name: /Benutzermenü|User menu/ }));
  await actor.click(screen.getByRole('button', { name: 'Benutzerverwaltung' }));
  const dialog = screen.getByRole('dialog', { name: 'Benutzerverwaltung' });
  expect(within(dialog).getByRole('heading', { name: 'Alex' })).toBeVisible();
  expect(within(dialog).getByRole('button', { name: 'Nutzer hinzufügen' })).toBeDisabled();
  for (const checkbox of within(dialog).getAllByRole('checkbox')) expect(checkbox).toBeDisabled();
  for (const button of within(dialog).getAllByRole('button', { name: 'Passwort zurücksetzen' })) expect(button).toBeDisabled();
});

test('links the demo footer to the legal notice and privacy policy in the selected language', async () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /Benutzermenü|User menu/ }));
  const footer = within(screen.getByRole('contentinfo'));
  expect(screen.getByRole('link', { name: /Sicherheitsarchitektur/ })).toHaveAttribute('href', 'https://video-vault.de/de/sicherheit.html');
  expect(footer.getByRole('link', { name: 'Impressum' })).toHaveAttribute('href', 'https://video-vault.de/de/impressum.html');
  expect(footer.getByRole('link', { name: 'Datenschutz' })).toHaveAttribute('href', 'https://video-vault.de/de/datenschutz.html');
  await userEvent.setup().click(screen.getByRole('button', { name: 'Sprache wechseln' }));
  expect(screen.getByRole('link', { name: /Security architecture/ })).toHaveAttribute('href', 'https://video-vault.de/en/security.html');
  expect(footer.getByRole('link', { name: 'Legal notice' })).toHaveAttribute('href', 'https://video-vault.de/en/imprint.html');
  expect(footer.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', 'https://video-vault.de/en/privacy.html');
});

test('reports actual download progress, rejects truncated responses and supports retry and cancellation', async () => {
  let stream!: ReadableStreamDefaultController<Uint8Array>;
  const fetchClip = vi.fn().mockImplementationOnce(() => new Response(new ReadableStream({
    start(controller) {
      stream = controller;
      controller.enqueue(new Uint8Array([1, 2]));
    }
  }), { headers: { 'Content-Length': '8', 'Content-Type': 'video/mp4' } })).mockImplementationOnce(
    (_url, { signal }) => new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason)))
  );
  vi.stubGlobal('fetch', fetchClip);
  render(<App />);
  const actor = await details();
  const link = screen.getByRole('link', { name: 'Herunterladen' });
  await actor.click(link);
  expect(await screen.findByText('Download: 25%')).toBeVisible();
  expect(screen.getByRole('progressbar', {name:'Download-Fortschritt'})).toBeVisible();
  await actor.click(link);
  expect(fetchClip).toHaveBeenCalledTimes(1);
  stream.close();
  expect(await screen.findByRole('alert')).toHaveTextContent('Download fehlgeschlagen');
  await actor.click(link);
  await actor.click(screen.getByRole('button', { name: 'Download abbrechen' }));
  expect(await screen.findByText('Download abgebrochen.')).toBeVisible();
  await actor.click(screen.getByRole('button', { name: 'Hinweis schließen' }));
  expect(screen.queryByText('Download abgebrochen.')).not.toBeInTheDocument();
});

test('uses the configured recording time format in the overlay', async () => {
  const withTime = config.meta.recorded.withTime;
  try {
    config.meta.recorded.withTime = true;
    render(<App />);
    await details();
    const dialog = screen.getByRole('dialog', { name: 'Ein Sommer am See' });
    expect(dialog.querySelector('.recorded')?.textContent).toBe(document.querySelector('.video-card .recorded')?.textContent);
  } finally {
    config.meta.recorded.withTime = withTime;
  }
});
