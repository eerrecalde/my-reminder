async page => {
  for (const [lang, width] of [['en', 1280], ['es', 390]]) {
    const es = lang === 'es';
    await page.setViewportSize({ width, height: 900 });
    await page.goto('http://127.0.0.1:8877/create/');
    await page.selectOption('#language', lang);
    await page.getByLabel(es ? 'Medicamento' : 'Medicine', { exact: true }).check();
    await page.getByLabel(es ? 'Nombre' : 'Name', { exact: true }).fill('Café');
    await page.getByRole('button', { name: es ? 'Continuar' : 'Continue' }).click();
    await page.getByLabel(es ? 'Cada ciertas horas' : 'Every few hours').focus();
    await page.keyboard.press('Space');
    await page.getByLabel(es ? 'Fecha de inicio' : 'Start date').fill('2024-02-29');
    await page.getByLabel(es ? 'Fecha de fin (opcional)' : 'End date (optional)').fill('2024-03-12');
    await page.getByLabel(es ? 'Intervalo (horas enteras)' : 'Interval (whole hours)').fill('0');
    await page.getByRole('button', { name: es ? 'Continuar' : 'Continue' }).click();
    if (!(await page.getByRole('alert').innerText())) throw Error('missing interval validation');
    await page.getByLabel(es ? 'Intervalo (horas enteras)' : 'Interval (whole hours)').fill('8');
    await page.getByLabel(es ? 'Fecha de referencia' : 'Anchor date').fill('2024-03-11');
    await page.getByLabel(es ? 'Hora de referencia' : 'Anchor time').fill('02:30');
    await page.getByRole('button', { name: es ? 'Continuar' : 'Continue' }).click();
    await page.getByRole('button', { name: es ? 'Continuar' : 'Continue' }).click();
    if (!(await page.locator('dl').innerText()).includes('2024-03-11 02:30')) throw Error('anchor review');
    await page.getByRole('button', { name: es ? 'Crear enlace' : 'Create link' }).click();
    const link = await page.locator('#link').inputValue();
    const params = new URL(link).searchParams;
    if (params.get('hours') !== '8' || params.get('anchor') !== '2024-03-11T02:30' || params.get('end') !== '2024-03-12') throw Error('interval link');
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async text => { window.copied = text; } } }));
    await page.getByRole('button', { name: es ? 'Copiar enlace' : 'Copy link' }).focus();
    await page.keyboard.press('Enter');
    if (await page.evaluate(() => window.copied) !== link) throw Error('clipboard');
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => { throw Error('denied'); } } }));
    await page.getByRole('button', { name: es ? 'Copiar enlace' : 'Copy link' }).focus();
    await page.keyboard.press('Enter');
    if (!(await page.locator('#link').evaluate(el => el.selectionStart === 0 && el.selectionEnd === el.value.length))) throw Error('manual copy');
    if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) throw Error('overflow');
  }
  return 'Interval review and copy passed in both languages';
}
