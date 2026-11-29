import { createOneTimeProposal } from '../src/oneTimeCreation';
import { createIntervalProposalLink, createRecurringProposal } from '../src/recurringCreation';
import { createSetupLink } from '../src/setupLink';
import { isDailyTime } from '../src/dailySchedule';
import { alertModes, hasReminderName, isIntervalHours, isMonthlyDay, reminderTypes, scheduleFrequencies, shortMonthPolicies } from '../src/creationRules';

const words = {
  en: { language: 'Language', title: 'Make a little reminder', intro: 'Create a Setup link for someone you care about. They can review everything in Ding before saving.', step: 'Step', of: 'of', kind: 'What are you setting up?', reminder: 'Reminder', medicine: 'Medicine', name: 'Name', instructions: 'Instructions (optional)', details: 'Add the details', when: 'When should it happen?', date: 'Date', time: 'Time', local: 'Date and time are in the recipient’s local time zone.', alert: 'How should it alert them?', notification: 'Notification', alarm: 'Alarm', sound: 'The recipient chooses custom device sounds in the app.', review: 'Review your proposal', next: 'Continue', back: 'Back', make: 'Create link', copy: 'Copy link', copied: 'Link copied', manual: 'If copying is unavailable, select and copy the link below.', privacy: 'Anyone with this link can read its contents. Only share details you are comfortable sharing.', save: 'Copying this link does not save a reminder. The recipient must review and save it in Ding.', errorName: 'Enter a name.', errorDate: 'Enter a valid date.', errorTime: 'Enter a valid time.', link: 'Your Setup link', edit: 'Edit proposal', once: 'One time' },
  es: { language: 'Idioma', title: 'Crea un recordatorio', intro: 'Crea un enlace de configuración para alguien que te importa. Podrá revisar todo en Ding antes de guardar.', step: 'Paso', of: 'de', kind: '¿Qué quieres configurar?', reminder: 'Recordatorio', medicine: 'Medicamento', name: 'Nombre', instructions: 'Instrucciones (opcional)', details: 'Agrega los detalles', when: '¿Cuándo debe suceder?', date: 'Fecha', time: 'Hora', local: 'La fecha y la hora corresponden a la zona horaria local de quien recibe el enlace.', alert: '¿Cómo debe avisarle?', notification: 'Notificación', alarm: 'Alarma', sound: 'La persona elige los sonidos personalizados de su dispositivo en la aplicación.', review: 'Revisa tu propuesta', next: 'Continuar', back: 'Atrás', make: 'Crear enlace', copy: 'Copiar enlace', copied: 'Enlace copiado', manual: 'Si no puedes copiarlo, selecciona y copia el enlace de abajo.', privacy: 'Cualquier persona con este enlace puede leer su contenido. Comparte solo los detalles que quieras compartir.', save: 'Copiar este enlace no guarda un recordatorio. La persona debe revisarlo y guardarlo en Ding.', errorName: 'Escribe un nombre.', errorDate: 'Ingresa una fecha válida.', errorTime: 'Ingresa una hora válida.', link: 'Tu enlace de configuración', edit: 'Editar propuesta', once: 'Una vez' },
};
const scheduleWords = {
  en: { monthly: 'Monthly', monthDay: 'Day of the month', lastDay: 'Last day of the month', shortMonth: 'In shorter months', last: 'Use the last day', skip: 'Skip the month', errorMonth: 'Enter a day from 1 to 31 or choose the last day.', interval: 'Every few hours', hours: 'Interval (whole hours)', anchorDate: 'Anchor date', anchorTime: 'Anchor time', errorInterval: 'Enter a valid interval and anchor.', frequency: 'Frequency', daily: 'Every day', weekday: 'Selected weekdays', weekdays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], startDate: 'Start date', endDate: 'End date (optional)', time: 'Time', addTime: 'Add time', removeTime: 'Remove time', errorDates: 'Enter a valid date range.', errorTimes: 'Enter distinct valid times.', errorDays: 'Select at least one weekday.' },
  es: { monthly: 'Mensual', monthDay: 'Día del mes', lastDay: 'Último día del mes', shortMonth: 'En meses más cortos', last: 'Usar el último día', skip: 'Omitir el mes', errorMonth: 'Ingresa un día del 1 al 31 o elige el último día.', interval: 'Cada ciertas horas', hours: 'Intervalo (horas enteras)', anchorDate: 'Fecha de referencia', anchorTime: 'Hora de referencia', errorInterval: 'Ingresa un intervalo y una referencia válidos.', frequency: 'Frecuencia', daily: 'Todos los días', weekday: 'Días de la semana', weekdays: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'], startDate: 'Fecha de inicio', endDate: 'Fecha de fin (opcional)', time: 'Hora', addTime: 'Agregar hora', removeTime: 'Eliminar hora', errorDates: 'Ingresa un rango de fechas válido.', errorTimes: 'Ingresa horas válidas y distintas.', errorDays: 'Selecciona al menos un día.' },
};
type Language = keyof typeof words;
let language: Language = 'en';
let step = 0;
let error = '';
let copied = false;
let errorField = '';
const state = { type: 'reminder' as 'reminder' | 'medicine', name: '', instructions: '', date: '', time: '', mode: 'notification' as 'notification' | 'alarm' };
let schedule: 'once' | 'daily' | 'weekday' | 'interval' | 'monthly' = 'once';
let startDate = '', endDate = '';
let intervalHours = '', anchorDate = '', anchorTime = '';
let times = [''];
let weekdays: number[] = [];
let monthlyDay = '1';
let shortMonthPolicy: 'last' | 'skip' = 'last';
const proposal = () => schedule === 'once' ? createOneTimeProposal(state) : createRecurringProposal({ ...state, scheduleKind: schedule === 'interval' ? 'daily' : schedule, startDate, endDate, times, weekdays, monthlyDay: monthlyDay === 'last' ? null : Number(monthlyDay), shortMonthPolicy });
const link = () => schedule === 'interval' ? createIntervalProposalLink({ ...state, startDate, endDate, hours: intervalHours, anchorDate, anchorTime })! : createSetupLink(proposal()!);
const app = document.getElementById('app')!;
const languageSelect = document.getElementById('language') as HTMLSelectElement;
const escape = (value: string) => value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
function render() {
  const t = words[language];
  const s = scheduleWords[language];
  document.documentElement.lang = language;
  document.getElementById('language-label')!.textContent = t.language;
  const radio = (name: string, value: string, label: string, checked: boolean) => `<label><input type="radio" name="${name}" value="${value}" ${checked ? 'checked' : ''}>${label}</label>`;
  let content = '';
  if (step === 0) content = `<fieldset><legend>${t.kind}</legend>${reminderTypes.map(value => radio('type', value, t[value], state.type === value)).join('')}</fieldset><label for="name">${t.name}</label><input id="name" name="name" value="${escape(state.name)}" required ${error ? 'aria-invalid="true" aria-describedby="error"' : ''}>${state.type === 'medicine' ? `<label for="instructions">${t.instructions}</label><textarea id="instructions" name="instructions">${escape(state.instructions)}</textarea>` : ''}`;
  if (step === 1) content = `<h2>${t.when}</h2><fieldset><legend>${s.frequency}</legend>${scheduleFrequencies.map(value => radio('schedule', value, value === 'once' ? t.once : s[value], schedule === value)).join('')}</fieldset><p class="note">${t.local}</p>${schedule === 'once' ? `<label for="date">${t.date}</label><input id="date" name="date" type="date" value="${escape(state.date)}" required ${errorField === 'date' ? 'aria-invalid="true" aria-describedby="error"' : ''}><label for="time">${t.time}</label><input id="time" name="time" type="time" value="${escape(state.time)}" required ${errorField === 'time' ? 'aria-invalid="true" aria-describedby="error"' : ''}>` : `${schedule === 'weekday' ? `<fieldset ${errorField === 'weekday-1' ? 'aria-describedby="error"' : ''}><legend>${s.weekday}</legend>${s.weekdays.map((day, index) => `<label><input id="weekday-${index + 1}" type="checkbox" name="weekday" value="${index + 1}" ${weekdays.includes(index + 1) ? 'checked' : ''}>${day}</label>`).join('')}</fieldset>` : ''}${schedule === 'monthly' ? `<label for="monthlyDay">${s.monthDay}</label><input id="monthlyDay" name="monthlyDay" type="number" min="1" max="31" step="1" value="${monthlyDay === 'last' ? '' : escape(monthlyDay)}" ${errorField === 'monthlyDay' ? 'aria-invalid="true" aria-describedby="error"' : ''}><label><input type="checkbox" name="lastDay" ${monthlyDay === 'last' ? 'checked' : ''}>${s.lastDay}</label>${monthlyDay !== 'last' && Number(monthlyDay) >= 29 ? `<fieldset><legend>${s.shortMonth}</legend>${shortMonthPolicies.map(value => radio('shortMonthPolicy', value, s[value], shortMonthPolicy === value)).join('')}</fieldset>` : ''}` : ''}<label for="startDate">${s.startDate}</label><input id="startDate" name="startDate" type="date" value="${escape(startDate)}" ${errorField === 'startDate' ? 'aria-invalid="true" aria-describedby="error"' : ''}><label for="endDate">${s.endDate}</label><input id="endDate" name="endDate" type="date" value="${escape(endDate)}">${schedule === 'interval' ? `<label for="intervalHours">${s.hours}</label><input id="intervalHours" name="intervalHours" type="number" min="1" max="2147483647" step="1" value="${escape(intervalHours)}" ${errorField === 'intervalHours' ? 'aria-invalid="true" aria-describedby="error"' : ''}><label for="anchorDate">${s.anchorDate}</label><input id="anchorDate" name="anchorDate" type="date" value="${escape(anchorDate)}" ${errorField === 'anchorDate' ? 'aria-invalid="true" aria-describedby="error"' : ''}><label for="anchorTime">${s.anchorTime}</label><input id="anchorTime" name="anchorTime" type="time" value="${escape(anchorTime)}" ${errorField === 'anchorTime' ? 'aria-invalid="true" aria-describedby="error"' : ''}>` : `${times.map((time, index) => `<label for="time-${index}">${s.time} ${index + 1}</label><input id="time-${index}" name="recurringTime" data-index="${index}" type="time" value="${escape(time)}" ${errorField === `time-${index}` ? 'aria-invalid="true" aria-describedby="error"' : ''}>${times.length > 1 ? `<button type="button" class="secondary remove-time" data-index="${index}" aria-label="${s.removeTime} ${index + 1}">${s.removeTime}</button>` : ''}`).join('')}<button type="button" class="secondary" id="add-time">${s.addTime}</button>`}` }`;
  if (step === 2) content = `<fieldset><legend>${t.alert}</legend>${alertModes.map(value => radio('mode', value, t[value], state.mode === value)).join('')}</fieldset><p class="note">${t.sound}</p>`;
  if (step >= 3) content = `<h2>${step === 3 ? t.review : t.link}</h2><dl><dt>${t.kind}</dt><dd>${t[state.type]}</dd><dt>${t.name}</dt><dd>${escape(state.name.trim())}</dd>${state.type === 'medicine' && state.instructions.trim() ? `<dt>${t.instructions}</dt><dd>${escape(state.instructions.trim())}</dd>` : ''}<dt>${t.when}</dt><dd>${schedule === 'once' ? `${escape(state.date)} · ${escape(state.time)}` : `${s[schedule]}${schedule === 'monthly' ? ` · ${monthlyDay === 'last' ? s.lastDay : `${s.monthDay}: ${escape(monthlyDay)}${Number(monthlyDay) >= 29 ? ` · ${s[shortMonthPolicy]}` : ''}`}` : ''}${schedule === 'weekday' ? ` · ${weekdays.map(day => s.weekdays[day - 1]).join(', ')}` : ''}<br>${escape(startDate)}${endDate ? ` – ${escape(endDate)}` : ''}<br>${schedule === 'interval' ? `${escape(intervalHours)} h · ${escape(anchorDate)} ${escape(anchorTime)}` : times.map(escape).join(', ')}`} </dd><dt>${t.alert}</dt><dd>${t[state.mode]}</dd></dl><p class="note">${t.local} ${t.sound}</p><p>${t.privacy}</p><p>${t.save}</p>${step === 4 ? `<label for="link">${t.link}</label><textarea class="link" id="link" readonly>${escape(link())}</textarea><p>${t.manual}</p><p class="status" role="status">${copied ? t.copied : ''}</p>` : ''}`;
  app.innerHTML = `<div class="card"><div class="eyebrow">${t.step} ${Math.min(step + 1, 4)} ${t.of} 4</div><h1 tabindex="-1">${t.title}</h1><p class="intro">${t.intro}</p><div class="progress" aria-hidden="true">${[0,1,2,3].map(i => `<span class="${i <= step ? 'active' : ''}"></span>`).join('')}</div><form novalidate>${content}<p id="error" class="error" role="alert">${error}</p><div class="actions">${step > 0 ? `<button type="button" class="secondary" id="back">${step === 4 ? t.edit : t.back}</button>` : ''}<button type="${step === 4 ? 'button' : 'submit'}"${step === 4 ? ' id="copy"' : ''}>${step < 3 ? t.next : step === 3 ? t.make : t.copy}</button></div></form></div>`;
  app.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea:not([readonly])').forEach(el => el.addEventListener('input', () => {
    if (el.name === 'type') { state.type = el.value as typeof state.type; render(); app.querySelector<HTMLInputElement>('input[name=type]:checked')?.focus(); }
    else if (el.name === 'schedule') { schedule = el.value as typeof schedule; error = ''; errorField = ''; render(); app.querySelector<HTMLInputElement>('input[name=schedule]:checked')?.focus(); }
    else if (el.name === 'monthlyDay') { monthlyDay = el.value; render(); app.querySelector<HTMLInputElement>('#monthlyDay')?.focus(); }
    else if (el.name === 'lastDay') { monthlyDay = (el as HTMLInputElement).checked ? 'last' : '1'; render(); app.querySelector<HTMLInputElement>('input[name=lastDay]')?.focus(); }
    else if (el.name === 'shortMonthPolicy') shortMonthPolicy = el.value as typeof shortMonthPolicy;
    else if (el.name === 'weekday') { const day = Number(el.value); weekdays = (el as HTMLInputElement).checked ? [...weekdays, day].sort((a, b) => a - b) : weekdays.filter(value => value !== day); }
    else if (el.name === 'intervalHours') intervalHours = el.value;
    else if (el.name === 'anchorDate') anchorDate = el.value;
    else if (el.name === 'anchorTime') anchorTime = el.value;
    else if (el.name === 'startDate') startDate = el.value;
    else if (el.name === 'endDate') endDate = el.value;
    else if (el.name === 'recurringTime') times[Number(el.dataset.index)] = el.value;
    else if (el.name === 'mode') state.mode = el.value as typeof state.mode;
    else if (el.name === 'name' || el.name === 'instructions' || el.name === 'date' || el.name === 'time') state[el.name] = el.value;
  }));
  app.querySelector('#add-time')?.addEventListener('click', () => { times.push(''); render(); app.querySelector<HTMLInputElement>(`#time-${times.length - 1}`)?.focus(); });
  app.querySelectorAll<HTMLButtonElement>('.remove-time').forEach(button => button.addEventListener('click', () => { times.splice(Number(button.dataset.index), 1); render(); app.querySelector<HTMLElement>('#add-time')?.focus(); }));
  app.querySelector('#back')?.addEventListener('click', () => { step--; error = ''; errorField = ''; copied = false; render(); app.querySelector<HTMLElement>('h1')?.focus(); });
  app.querySelector('#copy')?.addEventListener('click', async () => {
    const status = app.querySelector<HTMLElement>('.status')!;
    copied = false;
    status.textContent = '';
    try { await navigator.clipboard.writeText(link()); copied = true; status.textContent = t.copied; } catch { (app.querySelector('#link') as HTMLTextAreaElement).select(); }
  });
  app.querySelector('form')!.addEventListener('submit', event => {
    event.preventDefault();
    if (step === 0 && !hasReminderName(state.name)) error = t.errorName;
    else if (step === 1 && schedule === 'once' && !createOneTimeProposal({ ...state, time: '12:00' })) { error = t.errorDate; errorField = 'date'; }
    else if (step === 1 && schedule === 'once' && !isDailyTime(state.time)) { error = t.errorTime; errorField = 'time'; }
    else if (step === 1 && schedule !== 'once' && !createRecurringProposal({ ...state, scheduleKind: 'daily', startDate, endDate, times: ['12:00'], weekdays: [] })) { error = s.errorDates; errorField = 'startDate'; }
    else if (step === 1 && schedule === 'monthly' && !isMonthlyDay(monthlyDay)) { error = s.errorMonth; errorField = 'monthlyDay'; }
    else if (step === 1 && schedule === 'weekday' && !weekdays.length) { error = s.errorDays; errorField = 'weekday-1'; }
    else if (step === 1 && schedule === 'interval' && !createIntervalProposalLink({ ...state, startDate, endDate, hours: intervalHours, anchorDate, anchorTime })) { error = s.errorInterval; errorField = !isIntervalHours(intervalHours) ? 'intervalHours' : !createRecurringProposal({ ...state, scheduleKind: 'daily', startDate: anchorDate, endDate: '', times: ['12:00'], weekdays: [] }) ? 'anchorDate' : 'anchorTime'; }
    else if (step === 1 && schedule !== 'once' && schedule !== 'interval' && (!times.length || times.some(time => !isDailyTime(time)) || new Set(times).size !== times.length)) { error = s.errorTimes; errorField = 'time-0'; }
    else { step++; error = ''; errorField = ''; }
    render();
    if (error) app.querySelector<HTMLElement>(step === 0 ? '#name' : `#${errorField}`)?.focus();
    else app.querySelector<HTMLElement>('h1')?.focus();
  });
}
languageSelect.addEventListener('change', () => { language = languageSelect.value as Language; error = ''; errorField = ''; render(); });
render();
