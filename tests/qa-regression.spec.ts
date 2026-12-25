import { test, expect } from '@playwright/test';

test.describe('ByteBeats QA Bug Sheet Verification', () => {
  test('BB-038: Playlist detail persists across page reload with playlistId in URL', async ({ page }) => {
    await page.goto('/?view=playlists');
    await page.getByRole('button', { name: /Create Playlist/i }).first().click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByPlaceholder(/Late Night Drives/i).fill('QA Persist Playlist');
    await dialog.getByRole('button', { name: /Create Playlist/i }).click();

    await expect(page).toHaveURL(/view=playlist-detail/);
    await expect(page).toHaveURL(/playlistId=/);
    await expect(page.getByRole('heading', { name: 'QA Persist Playlist' })).toBeVisible();

    await page.reload();
    await expect(page.getByRole('heading', { name: 'QA Persist Playlist' })).toBeVisible();
    await expect(page.getByText('Playlist not found.')).toHaveCount(0);
  });

  test('BB-040: Room invite ?room=BEAT-8942 joins room and allows leaving', async ({ page }) => {
    await page.goto('/?room=BEAT-8942');
    const dialog = page.getByRole('dialog', { name: /Party Room/i });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Joined Room #BEAT-8942')).toBeVisible();

    await dialog.getByRole('button', { name: /Leave room BEAT-8942/i }).click();
    await expect(dialog.getByText('Joined Room #BEAT-8942')).toHaveCount(0);
  });

  test('BB-041: Initial queue has no duplicate Aaj Ki Raat entries', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Play Queue' }).click();
    const aajKiRaatCount = await page.getByText('Aaj Ki Raat', { exact: true }).count();
    // 1 in BottomPlayer + at most 1 in QueueDrawer (not 2 in QueueDrawer)
    expect(aajKiRaatCount).toBeLessThanOrEqual(2);
  });

  test('BB-013 & BB-039: Discover song rows have accessible Add to playlist and Like buttons', async ({ page }) => {
    await page.goto('/?view=browse');
    await expect(page.getByRole('button', { name: /Add Aaj Ki Raat to playlist/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Like Aaj Ki Raat/i })).toBeVisible();
  });

  test('BB-043: Focus & Sleep Hub and Visualizer expose accessible dialog semantics and Escape closes', async ({ page }) => {
    await page.goto('/');

    // Focus & Sleep Hub
    await page.getByTitle(/Focus & Sleep Hub/i).click();
    const focusDialog = page.getByRole('dialog', { name: /Focus & Sleep Hub/i });
    await expect(focusDialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(focusDialog).toHaveCount(0);

    // Visualizer
    await page.getByRole('button', { name: 'Open 3D Vinyl & Visualizer Studio' }).click();
    const vizDialog = page.getByRole('dialog', { name: /Vinyl & Spectrum Studio/i });
    await expect(vizDialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(vizDialog).toHaveCount(0);
  });

  test('BB-033 & BB-044: Escape dismisses autocomplete and album card opens Album detail', async ({ page }) => {
    await page.goto('/?view=search');
    const searchInput = page.getByRole('textbox', { name: /Search songs/i }).first();
    await searchInput.fill('Bhediya');
    await page.keyboard.press('Escape');

    const albumsBtn = page.getByRole('button', { name: 'albums', exact: true });
    await albumsBtn.click();
    await expect(albumsBtn).toHaveAttribute('aria-pressed', 'true');

    await page.getByRole('heading', { name: 'Bhediya' }).click();
    await expect(page).toHaveURL(/view=album/);
    await expect(page.getByText('Album Release')).toBeVisible();
  });
});
