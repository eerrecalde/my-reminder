import { createOneTimeProposal } from '../src/oneTimeCreation';
import { createSetupLink } from '../src/setupLink';
import { isDailyTime } from '../src/dailySchedule';
import { alertModes, hasReminderName, reminderTypes } from '../src/creationRules';

const words = {
  en: { language: 'Language', title: 'Make a little reminder', intro: 'Create a Setup link for someone you care about. They can review everything in Ding before saving.', step: 'Step', of: 'of', kind: 'What are you setting up?', reminder: 'Reminder', medicine: 'Medicine', name: 'Name', instructions: 'Instructions (optional)', details: 'Add the details', when: 'When should it happen?', date: 'Date', time: 'Time', local: 'Date and time are in the recipient’s local time zone.', alert: 'How should it alert them?', notification: 'Notification', alarm: 'Alarm', sound: 'The recipient chooses custom device sounds in the app.', review: 'Review your proposal', next: 'Continue', back: 'Back', make: 'Create link', copy: 'Copy link', copied: 'Link copied', manual: 'If copying is unavailable, select and copy the link below.', privacy: 'Anyone with this link can read its contents. Only share details you are comfortable sharing.', save: 'Copying this link does not save a reminder. The recipient must review and save it in Ding.', errorName: 'Enter a name.', errorDate: 'Enter a valid date.', errorTime: 'Enter a valid time.', link: 'Your Setup link', edit: 'Edit proposal', once: 'One time' },
  es: { language: 'Idioma', title: 'Crea un recordatorio', intro: 'Crea un enlace de configuración para alguien que te importa. Podrá revisar todo en Ding antes de guardar.', step: 'Paso', of: 'de', kind: '¿Qué quieres configurar?', reminder: 'Recordatorio', medicine: 'Medicamento', name: 'Nombre', instructions: 'Instrucciones (opcional)', details: 'Agrega los detalles', when: '¿Cuándo debe suceder?', date: 'Fecha', time: 'Hora', local: 'La fecha y la hora corresponden a la zona horaria local de quien recibe el enlace.', alert: '¿Cómo debe avisarle?', notification: 'Notificación', alarm: 'Alarma', sound: 'La persona elige los sonidos personalizados de su dispositivo en la aplicación.', review: 'Revisa tu propuesta', next: 'Continuar', back: 'Atrás', make: 'Crear enlace', copy: 'Copiar enlace', copied: 'Enlace copiado', manual: 'Si no puedes copiarlo, selecciona y copia el enlace de abajo.', privacy: 'Cualquier persona con este enlace puede leer su contenido. Comparte solo los detalles que quieras compartir.', save: 'Copiar este enlace no guarda un recordatorio. La persona debe revisarlo y guardarlo en Ding.', errorName: 'Escribe un nombre.', errorDate: 'Ingresa una fecha válida.', errorTime: 'Ingresa una hora válida.', link: 'Tu enlace de configuración', edit: 'Editar propuesta', once: 'Una vez' },
};
type Language = keyof typeof words;
let language: Language = 'en';
let step = 0;
let error = '';
let copied = false;
let errorField = '';
const state = { type: 'reminder' as 'reminder' | 'medicine', name: '', instructions: '', date: '', time: '', mode: 'notification' as 'notification' | 'alarm' };
const app = document.getElementById('app')!;
const languageSelect = document.getElementById('language') as HTMLSelectElement;
const escape = (value: string) => value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
function render() {
  const t = words[language];
  document.documentElement.lang = language;
  document.getElementById('language-label')!.textContent = t.language;
  const radio = (name: string, value: string, label: string, checked: boolean) => `<label><input type="radio" name="${name}" value="${value}" ${checked ? 'checked' : ''}>${label}</label>`;
  let content = '';
  if (step === 0) content = `<fieldset><legend>${t.kind}</legend>${reminderTypes.map(value => radio('type', value, t[value], state.type === value)).join('')}</fieldset><label for="name">${t.name}</label><input id="name" name="name" value="${escape(state.name)}" required ${error ? 'aria-invalid="true" aria-describedby="error"' : ''}>${state.type === 'medicine' ? `<label for="instructions">${t.instructions}</label><textarea id="instructions" name="instructions">${escape(state.instructions)}</textarea>` : ''}`;
  if (step === 1) content = `<h2>${t.when}</h2><p>${t.once}</p><p class="note">${t.local}</p><label for="date">${t.date}</label><input id="date" name="date" type="date" value="${escape(state.date)}" required ${errorField === 'date' ? 'aria-invalid="true" aria-describedby="error"' : ''}><label for="time">${t.time}</label><input id="time" name="time" type="time" value="${escape(state.time)}" required ${errorField === 'time' ? 'aria-invalid="true" aria-describedby="error"' : ''}>`;
  if (step === 2) content = `<fieldset><legend>${t.alert}</legend>${alertModes.map(value => radio('mode', value, t[value], state.mode === value)).join('')}</fieldset><p class="note">${t.sound}</p>`;
  if (step >= 3) content = `<h2>${step === 3 ? t.review : t.link}</h2><dl><dt>${t.kind}</dt><dd>${t[state.type]}</dd><dt>${t.name}</dt><dd>${escape(state.name.trim())}</dd>${state.type === 'medicine' && state.instructions.trim() ? `<dt>${t.instructions}</dt><dd>${escape(state.instructions.trim())}</dd>` : ''}<dt>${t.when}</dt><dd>${escape(state.date)} · ${escape(state.time)}</dd><dt>${t.alert}</dt><dd>${t[state.mode]}</dd></dl><p class="note">${t.local} ${t.sound}</p><p>${t.privacy}</p><p>${t.save}</p>${step === 4 ? `<label for="link">${t.link}</label><textarea class="link" id="link" readonly>${escape(createSetupLink(createOneTimeProposal(state)!))}</textarea><p>${t.manual}</p><p class="status" role="status">${copied ? t.copied : ''}</p>` : ''}`;
  app.innerHTML = `<div class="card"><div class="eyebrow">${t.step} ${Math.min(step + 1, 4)} ${t.of} 4</div><h1 tabindex="-1">${t.title}</h1><p class="intro">${t.intro}</p><div class="progress" aria-hidden="true">${[0,1,2,3].map(i => `<span class="${i <= step ? 'active' : ''}"></span>`).join('')}</div><form novalidate>${content}<p id="error" class="error" role="alert">${error}</p><div class="actions">${step > 0 ? `<button type="button" class="secondary" id="back">${step === 4 ? t.edit : t.back}</button>` : ''}<button type="submit">${step < 3 ? t.next : step === 3 ? t.make : t.copy}</button></div></form></div>`;
  app.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea:not([readonly])').forEach(el => el.addEventListener('input', () => {
    if (el.name === 'type') { state.type = el.value as typeof state.type; render(); app.querySelector<HTMLInputElement>('input[name=type]:checked')?.focus(); }
    else if (el.name === 'mode') state.mode = el.value as typeof state.mode;
    else if (el.name === 'name' || el.name === 'instructions' || el.name === 'date' || el.name === 'time') state[el.name] = el.value;
  }));
  app.querySelector('#back')?.addEventListener('click', () => { step--; error = ''; errorField = ''; copied = false; render(); app.querySelector<HTMLElement>('h1')?.focus(); });
  app.querySelector('form')!.addEventListener('submit', async event => {
    event.preventDefault();
    if (step === 0 && !hasReminderName(state.name)) error = t.errorName;
    else if (step === 1 && !createOneTimeProposal({ ...state, time: '12:00' })) { error = t.errorDate; errorField = 'date'; }
    else if (step === 1 && !isDailyTime(state.time)) { error = t.errorTime; errorField = 'time'; }
    else if (step === 4) {
      try { await navigator.clipboard.writeText(createSetupLink(createOneTimeProposal(state)!)); copied = true; } catch { (app.querySelector('#link') as HTMLTextAreaElement).select(); return; }
    } else { step++; error = ''; errorField = ''; }
    render();
    if (error) app.querySelector<HTMLElement>(step === 0 ? '#name' : `#${errorField}`)?.focus();
    else app.querySelector<HTMLElement>('h1')?.focus();
  });
}
languageSelect.addEventListener('change', () => { language = languageSelect.value as Language; error = ''; errorField = ''; render(); });
render();
