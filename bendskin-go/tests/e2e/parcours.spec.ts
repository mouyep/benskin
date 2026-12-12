/**
 * TESTS E2E — Parcours utilisateurs complets (Playwright)
 * Nécessite l'application lancée (npm run dev).
 * Couvre ANO-07 (XSS stocké), ANO-03 (plaque), ANO-12 (accès admin), et les parcours critiques.
 */
import { expect, test } from '@playwright/test';

test('parcours complet : estimation, commande, suivi d\'une course', async ({ page }) => {
  await page.goto('/');
  // Commander une course - bouton submit du formulaire
  await page.getByRole('button', { type: 'submit' }).click();
  // L'état doit passer à DEMANDEE - on vérifie la présence d'un élément d'état
  await expect(page.locator('[data-testid="etat-course"]')).toHaveText('DEMANDEE');
});

test('inscription chauffeur avec plaque invalide (ANO-03, EF-CHF-05)', async ({ page }) => {
  await page.goto('/inscription-chauffeur');
  // Remplir le formulaire avec une plaque invalide (ANO-03)
  await page.fill('[data-testid="champ-plaque"]', 'LT LT 123 AB');
  await page.getByRole('button', { name: 'S\'inscrire' }).click();
  // Le formulaire doit rejeter la plaque invalide - une notification d'erreur s'affiche
  await expect(page.locator('.notification.erreur')).toBeVisible({ timeout: 5000 });
});

test('notation avec XSS stocké (ANO-07, ENF-SEC-03)', async ({ page }) => {
  // Se connecter en tant que passager
  await page.goto('/connexion');
  await page.fill('[data-testid="telephone"]', '+237677000001');
  await page.fill('[data-testid="mot-de-passe"]', 'motdepasse-demo');
  await page.getByRole('button', { name: 'Se connecter' }).click();

  // Aller sur une course payée et noter avec un script XSS
  await page.goto('/courses/crs-demo-1');
  await page.fill('[data-testid="commentaire"]', '<script>alert("XSS")</script>');
  await page.getByRole('button', { name: 'Noter' }).click();

  // Le commentaire doit être affiché en texte brut, pas interprété
  await expect(page.locator('.avis')).not.toContainHTML('<script>');
});

test('accès back-office réservé aux admins', async ({ page }) => {
  await page.goto('/admin');
  // Non-admin doit être redirigé vers l'accueil
  await expect(page).not.toHaveURL('/admin');
});
