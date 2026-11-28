async page => {
  for (const [lang, width] of [['en', 1280], ['es', 390]]) {
    const es = lang === 'es';
    const text = (en, spanish) => es ? spanish : en;
    await page.setViewportSize({ width, height: 900 });
    await page.goto('http://127.0.0.1:8877/create/');
    await page.selectOption('#language', lang);
    if (es) await page.getByLabel('Medicamento', { exact: true }).check();
    await page.getByLabel(text('Name', 'Nombre'), { exact: true }).fill('Café');
    await page.getByRole('button', { name: text('Continue', 'Continuar') }).click();
    await page.getByLabel(text('Monthly', 'Mensual'), { exact: true }).focus();
    await page.keyboard.press('Space');
    await page.getByLabel(text('Day of the month', 'Día del mes'), { exact: true }).fill('32');
    await page.getByLabel(text('Start date', 'Fecha de inicio')).fill('2024-02-29');
    await page.getByLabel(text('End date (optional)', 'Fecha de fin (opcional)')).fill('2024-02-29');
    await page.getByLabel(text('Time 1', 'Hora 1'), { exact: true }).fill('08:00');
    await page.getByRole('button', { name: text('Continue', 'Continuar') }).click();
    if (!(await page.getByRole('alert').innerText())) throw Error('missing day validation');
    await page.getByLabel(text('Day of the month', 'Día del mes'), { exact: true }).fill('31');
    await page.getByLabel(text('Skip the month', 'Omitir el mes')).check();
    await page.getByRole('button', { name: text('Add time', 'Agregar hora') }).click();
    await page.getByLabel(text('Time 2', 'Hora 2'), { exact: true }).fill('20:00');
    await page.getByRole('button', { name: text('Continue', 'Continuar') }).click();
    await page.getByRole('button', { name: text('Continue', 'Continuar') }).click();
    if (!(await page.locator('dl').innerText()).includes(text('Skip the month', 'Omitir el mes'))) throw Error('monthly review');
    await page.getByRole('button', { name: text('Create link', 'Crear enlace') }).click();
    const link = await page.locator('#link').inputValue();
    const params = new URL(link).searchParams;
    if (params.get('schedule') !== 'monthly' || params.get('day') !== '31' || params.get('shortMonth') !== 'skip' || params.get('times') !== '08:00,20:00' || params.get('end') !== '2024-02-29') throw Error('monthly link');
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async value => { window.copied = value; } } }));
    await page.getByRole('button', { name: text('Copy link', 'Copiar enlace') }).focus();
    await page.keyboard.press('Enter');
    if (await page.evaluate(() => window.copied) !== link) throw Error('clipboard');
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => { throw Error('denied'); } } }));
    await page.getByRole('button', { name: text('Copy link', 'Copiar enlace') }).click();
    if (!(await page.locator('#link').evaluate(el => el.selectionStart === 0 && el.selectionEnd === el.value.length))) throw Error('manual copy');
    if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) throw Error('overflow');
    await page.getByRole('button', { name: text('Edit proposal', 'Editar propuesta') }).click();
    await page.getByRole('button', { name: text('Back', 'Atrás') }).click();
    await page.getByRole('button', { name: text('Back', 'Atrás') }).click();
    await page.getByLabel(text('Last day of the month', 'Último día del mes')).check();
    await page.getByRole('button', { name: text('Continue', 'Continuar') }).click();
    await page.getByRole('button', { name: text('Continue', 'Continuar') }).click();
    await page.getByRole('button', { name: text('Create link', 'Crear enlace') }).click();
    if (new URL(await page.locator('#link').inputValue()).searchParams.get('day') !== 'last') throw Error('last day link');
  }
  return 'Monthly review, validation, keyboard and copy passed in both languages';
}
