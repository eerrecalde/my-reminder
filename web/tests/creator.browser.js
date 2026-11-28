// Run with the Playwright browser tool against the local web server.
async page => {
  const assert = (condition, message) => { if (!condition) throw new Error(message); };
  await page.goto('http://127.0.0.1:8765/create/');
  await page.selectOption('#language', 'es');
  await page.getByRole('button', { name: 'Continuar' }).click();
  assert((await page.getByRole('alert').innerText()).includes('nombre'), 'Spanish validation');
  await page.getByLabel('Nombre', { exact: true }).fill('Paseo');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.locator('#date').fill('2030-02-28');
  await page.locator('#time').fill('10:15');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByRole('button', { name: 'Crear enlace' }).click();
  const original = await page.locator('#link').inputValue();
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async text => { window.copiedLink = text; } } }));
  await page.getByRole('button', { name: 'Copiar enlace' }).click();
  assert(await page.evaluate(() => window.copiedLink) === original, 'clipboard success');
  assert((await page.getByRole('status').innerText()).includes('copiado'), 'copy confirmation');
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => { throw Error('denied'); } } }));
  await page.getByRole('button', { name: 'Copiar enlace' }).click();
  assert(await page.locator('#link').evaluate(el => el.selectionStart === 0 && el.selectionEnd === el.value.length), 'manual copy selection');
  assert(original.includes('type=reminder') && original.includes('mode=notification'), 'Reminder link');
  return 'Spanish Reminder, validation, clipboard success and fallback passed';
}
