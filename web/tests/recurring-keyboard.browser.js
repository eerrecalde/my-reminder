async page => {
  for (const [language, width, height] of [['en', 1280, 900], ['es', 1280, 900], ['en', 390, 844], ['es', 390, 844]]) {
    const es = language === 'es';
    await page.setViewportSize({ width, height });
    await page.goto('http://127.0.0.1:8877/create/');
    await page.selectOption('#language', language);
    await page.getByLabel(es ? 'Nombre' : 'Name', { exact: true }).fill('Walk');
    const press = async name => { const target = page.getByRole('button', { name, exact: true }); for (let i = 0; i < 30 && !(await target.evaluate(el => el === document.activeElement)); i++) await page.keyboard.press('Tab'); if (!(await target.evaluate(el => el === document.activeElement))) throw Error('button not reachable by Tab: ' + name); await page.keyboard.press('Enter'); };
    await press(es ? 'Continuar' : 'Continue');
    await page.getByLabel(es ? 'Días de la semana' : 'Selected weekdays', { exact: true }).focus();
    await page.keyboard.press('Space');
    await page.getByLabel(es ? 'Lunes' : 'Monday', { exact: true }).focus();
    await page.keyboard.press('Space');
    await page.getByLabel(es ? 'Fecha de inicio' : 'Start date').fill('2099-01-01');
    await page.getByLabel(es ? 'Hora 1' : 'Time 1', { exact: true }).fill('08:00');
    await press(es ? 'Continuar' : 'Continue');
    await press(es ? 'Continuar' : 'Continue');
    if (!(await page.locator('dl').innerText()).includes(es ? 'Lunes' : 'Monday')) throw Error('review');
    await press(es ? 'Crear enlace' : 'Create link');
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async text => { window.keyboardCopied = text; } } }));
    await press(es ? 'Copiar enlace' : 'Copy link');
    if (!(await page.evaluate(() => window.keyboardCopied))) throw Error('keyboard copy');
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => { throw Error('denied'); } } }));
    await press(es ? 'Copiar enlace' : 'Copy link');
    if (!(await page.locator('#link').evaluate(el => el.selectionStart === 0 && el.selectionEnd === el.value.length))) throw Error('keyboard manual copy');
    if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) throw Error('horizontal overflow');
  }
  return 'Keyboard review and both copy paths passed at desktop and mobile sizes';
}
