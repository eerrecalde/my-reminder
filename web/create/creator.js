(function(){
const modules = {"web/creator": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const oneTimeCreation_1 = require("../src/oneTimeCreation");
const recurringCreation_1 = require("../src/recurringCreation");
const setupLink_1 = require("../src/setupLink");
const dailySchedule_1 = require("../src/dailySchedule");
const creationRules_1 = require("../src/creationRules");
const words = {
    en: { language: 'Language', title: 'Make a little reminder', intro: 'Create a Setup link for someone you care about. They can review everything in Ding before saving.', step: 'Step', of: 'of', kind: 'What are you setting up?', reminder: 'Reminder', medicine: 'Medicine', name: 'Name', instructions: 'Instructions (optional)', details: 'Add the details', when: 'When should it happen?', date: 'Date', time: 'Time', local: 'Date and time are in the recipient’s local time zone.', alert: 'How should it alert them?', notification: 'Notification', alarm: 'Alarm', sound: 'The recipient chooses custom device sounds in the app.', review: 'Review your proposal', next: 'Continue', back: 'Back', make: 'Create link', copy: 'Copy link', copied: 'Link copied', manual: 'If copying is unavailable, select and copy the link below.', privacy: 'Anyone with this link can read its contents. Only share details you are comfortable sharing.', save: 'Copying this link does not save a reminder. The recipient must review and save it in Ding.', errorName: 'Enter a name.', errorDate: 'Enter a valid date.', errorTime: 'Enter a valid time.', link: 'Your Setup link', edit: 'Edit proposal', once: 'One time' },
    es: { language: 'Idioma', title: 'Crea un recordatorio', intro: 'Crea un enlace de configuración para alguien que te importa. Podrá revisar todo en Ding antes de guardar.', step: 'Paso', of: 'de', kind: '¿Qué quieres configurar?', reminder: 'Recordatorio', medicine: 'Medicamento', name: 'Nombre', instructions: 'Instrucciones (opcional)', details: 'Agrega los detalles', when: '¿Cuándo debe suceder?', date: 'Fecha', time: 'Hora', local: 'La fecha y la hora corresponden a la zona horaria local de quien recibe el enlace.', alert: '¿Cómo debe avisarle?', notification: 'Notificación', alarm: 'Alarma', sound: 'La persona elige los sonidos personalizados de su dispositivo en la aplicación.', review: 'Revisa tu propuesta', next: 'Continuar', back: 'Atrás', make: 'Crear enlace', copy: 'Copiar enlace', copied: 'Enlace copiado', manual: 'Si no puedes copiarlo, selecciona y copia el enlace de abajo.', privacy: 'Cualquier persona con este enlace puede leer su contenido. Comparte solo los detalles que quieras compartir.', save: 'Copiar este enlace no guarda un recordatorio. La persona debe revisarlo y guardarlo en Ding.', errorName: 'Escribe un nombre.', errorDate: 'Ingresa una fecha válida.', errorTime: 'Ingresa una hora válida.', link: 'Tu enlace de configuración', edit: 'Editar propuesta', once: 'Una vez' },
};
const scheduleWords = {
    en: { monthly: 'Monthly', monthDay: 'Day of the month', lastDay: 'Last day of the month', shortMonth: 'In shorter months', last: 'Use the last day', skip: 'Skip the month', errorMonth: 'Enter a day from 1 to 31 or choose the last day.', interval: 'Every few hours', hours: 'Interval (whole hours)', anchorDate: 'Anchor date', anchorTime: 'Anchor time', errorInterval: 'Enter a valid interval and anchor.', frequency: 'Frequency', daily: 'Every day', weekday: 'Selected weekdays', weekdays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], startDate: 'Start date', endDate: 'End date (optional)', time: 'Time', addTime: 'Add time', removeTime: 'Remove time', errorDates: 'Enter a valid date range.', errorTimes: 'Enter distinct valid times.', errorDays: 'Select at least one weekday.' },
    es: { monthly: 'Mensual', monthDay: 'Día del mes', lastDay: 'Último día del mes', shortMonth: 'En meses más cortos', last: 'Usar el último día', skip: 'Omitir el mes', errorMonth: 'Ingresa un día del 1 al 31 o elige el último día.', interval: 'Cada ciertas horas', hours: 'Intervalo (horas enteras)', anchorDate: 'Fecha de referencia', anchorTime: 'Hora de referencia', errorInterval: 'Ingresa un intervalo y una referencia válidos.', frequency: 'Frecuencia', daily: 'Todos los días', weekday: 'Días de la semana', weekdays: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'], startDate: 'Fecha de inicio', endDate: 'Fecha de fin (opcional)', time: 'Hora', addTime: 'Agregar hora', removeTime: 'Eliminar hora', errorDates: 'Ingresa un rango de fechas válido.', errorTimes: 'Ingresa horas válidas y distintas.', errorDays: 'Selecciona al menos un día.' },
};
let language = 'en';
let step = 0;
let error = '';
let copied = false;
let errorField = '';
const state = { type: 'reminder', name: '', instructions: '', date: '', time: '', mode: 'notification' };
let schedule = 'once';
let startDate = '', endDate = '';
let intervalHours = '', anchorDate = '', anchorTime = '';
let times = [''];
let weekdays = [];
let monthlyDay = '1';
let shortMonthPolicy = 'last';
const proposal = () => schedule === 'once' ? (0, oneTimeCreation_1.createOneTimeProposal)(state) : (0, recurringCreation_1.createRecurringProposal)({ ...state, scheduleKind: schedule === 'interval' ? 'daily' : schedule, startDate, endDate, times, weekdays, monthlyDay: monthlyDay === 'last' ? null : Number(monthlyDay), shortMonthPolicy });
const link = () => schedule === 'interval' ? (0, recurringCreation_1.createIntervalProposalLink)({ ...state, startDate, endDate, hours: intervalHours, anchorDate, anchorTime }) : (0, setupLink_1.createSetupLink)(proposal());
const app = document.getElementById('app');
const languageSelect = document.getElementById('language');
const escape = (value) => value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function render() {
    var _a, _b, _c;
    const t = words[language];
    const s = scheduleWords[language];
    document.documentElement.lang = language;
    document.getElementById('language-label').textContent = t.language;
    const radio = (name, value, label, checked) => `<label><input type="radio" name="${name}" value="${value}" ${checked ? 'checked' : ''}>${label}</label>`;
    let content = '';
    if (step === 0)
        content = `<fieldset><legend>${t.kind}</legend>${creationRules_1.reminderTypes.map(value => radio('type', value, t[value], state.type === value)).join('')}</fieldset><label for="name">${t.name}</label><input id="name" name="name" value="${escape(state.name)}" required ${error ? 'aria-invalid="true" aria-describedby="error"' : ''}>${state.type === 'medicine' ? `<label for="instructions">${t.instructions}</label><textarea id="instructions" name="instructions">${escape(state.instructions)}</textarea>` : ''}`;
    if (step === 1)
        content = `<h2>${t.when}</h2><fieldset><legend>${s.frequency}</legend>${creationRules_1.scheduleFrequencies.map(value => radio('schedule', value, value === 'once' ? t.once : s[value], schedule === value)).join('')}</fieldset><p class="note">${t.local}</p>${schedule === 'once' ? `<label for="date">${t.date}</label><input id="date" name="date" type="date" value="${escape(state.date)}" required ${errorField === 'date' ? 'aria-invalid="true" aria-describedby="error"' : ''}><label for="time">${t.time}</label><input id="time" name="time" type="time" value="${escape(state.time)}" required ${errorField === 'time' ? 'aria-invalid="true" aria-describedby="error"' : ''}>` : `${schedule === 'weekday' ? `<fieldset ${errorField === 'weekday-1' ? 'aria-describedby="error"' : ''}><legend>${s.weekday}</legend>${s.weekdays.map((day, index) => `<label><input id="weekday-${index + 1}" type="checkbox" name="weekday" value="${index + 1}" ${weekdays.includes(index + 1) ? 'checked' : ''}>${day}</label>`).join('')}</fieldset>` : ''}${schedule === 'monthly' ? `<label for="monthlyDay">${s.monthDay}</label><input id="monthlyDay" name="monthlyDay" type="number" min="1" max="31" step="1" value="${monthlyDay === 'last' ? '' : escape(monthlyDay)}" ${errorField === 'monthlyDay' ? 'aria-invalid="true" aria-describedby="error"' : ''}><label><input type="checkbox" name="lastDay" ${monthlyDay === 'last' ? 'checked' : ''}>${s.lastDay}</label>${monthlyDay !== 'last' && Number(monthlyDay) >= 29 ? `<fieldset><legend>${s.shortMonth}</legend>${creationRules_1.shortMonthPolicies.map(value => radio('shortMonthPolicy', value, s[value], shortMonthPolicy === value)).join('')}</fieldset>` : ''}` : ''}<label for="startDate">${s.startDate}</label><input id="startDate" name="startDate" type="date" value="${escape(startDate)}" ${errorField === 'startDate' ? 'aria-invalid="true" aria-describedby="error"' : ''}><label for="endDate">${s.endDate}</label><input id="endDate" name="endDate" type="date" value="${escape(endDate)}">${schedule === 'interval' ? `<label for="intervalHours">${s.hours}</label><input id="intervalHours" name="intervalHours" type="number" min="1" max="2147483647" step="1" value="${escape(intervalHours)}" ${errorField === 'intervalHours' ? 'aria-invalid="true" aria-describedby="error"' : ''}><label for="anchorDate">${s.anchorDate}</label><input id="anchorDate" name="anchorDate" type="date" value="${escape(anchorDate)}" ${errorField === 'anchorDate' ? 'aria-invalid="true" aria-describedby="error"' : ''}><label for="anchorTime">${s.anchorTime}</label><input id="anchorTime" name="anchorTime" type="time" value="${escape(anchorTime)}" ${errorField === 'anchorTime' ? 'aria-invalid="true" aria-describedby="error"' : ''}>` : `${times.map((time, index) => `<label for="time-${index}">${s.time} ${index + 1}</label><input id="time-${index}" name="recurringTime" data-index="${index}" type="time" value="${escape(time)}" ${errorField === `time-${index}` ? 'aria-invalid="true" aria-describedby="error"' : ''}>${times.length > 1 ? `<button type="button" class="secondary remove-time" data-index="${index}" aria-label="${s.removeTime} ${index + 1}">${s.removeTime}</button>` : ''}`).join('')}<button type="button" class="secondary" id="add-time">${s.addTime}</button>`}`}`;
    if (step === 2)
        content = `<fieldset><legend>${t.alert}</legend>${creationRules_1.alertModes.map(value => radio('mode', value, t[value], state.mode === value)).join('')}</fieldset><p class="note">${t.sound}</p>`;
    if (step >= 3)
        content = `<h2>${step === 3 ? t.review : t.link}</h2><dl><dt>${t.kind}</dt><dd>${t[state.type]}</dd><dt>${t.name}</dt><dd>${escape(state.name.trim())}</dd>${state.type === 'medicine' && state.instructions.trim() ? `<dt>${t.instructions}</dt><dd>${escape(state.instructions.trim())}</dd>` : ''}<dt>${t.when}</dt><dd>${schedule === 'once' ? `${escape(state.date)} · ${escape(state.time)}` : `${s[schedule]}${schedule === 'monthly' ? ` · ${monthlyDay === 'last' ? s.lastDay : `${s.monthDay}: ${escape(monthlyDay)}${Number(monthlyDay) >= 29 ? ` · ${s[shortMonthPolicy]}` : ''}`}` : ''}${schedule === 'weekday' ? ` · ${weekdays.map(day => s.weekdays[day - 1]).join(', ')}` : ''}<br>${escape(startDate)}${endDate ? ` – ${escape(endDate)}` : ''}<br>${schedule === 'interval' ? `${escape(intervalHours)} h · ${escape(anchorDate)} ${escape(anchorTime)}` : times.map(escape).join(', ')}`} </dd><dt>${t.alert}</dt><dd>${t[state.mode]}</dd></dl><p class="note">${t.local} ${t.sound}</p><p>${t.privacy}</p><p>${t.save}</p>${step === 4 ? `<label for="link">${t.link}</label><textarea class="link" id="link" readonly>${escape(link())}</textarea><p>${t.manual}</p><p class="status" role="status">${copied ? t.copied : ''}</p>` : ''}`;
    app.innerHTML = `<div class="card"><div class="eyebrow">${t.step} ${Math.min(step + 1, 4)} ${t.of} 4</div><h1 tabindex="-1">${t.title}</h1><p class="intro">${t.intro}</p><div class="progress" aria-hidden="true">${[0, 1, 2, 3].map(i => `<span class="${i <= step ? 'active' : ''}"></span>`).join('')}</div><form novalidate>${content}<p id="error" class="error" role="alert">${error}</p><div class="actions">${step > 0 ? `<button type="button" class="secondary" id="back">${step === 4 ? t.edit : t.back}</button>` : ''}<button type="${step === 4 ? 'button' : 'submit'}"${step === 4 ? ' id="copy"' : ''}>${step < 3 ? t.next : step === 3 ? t.make : t.copy}</button></div></form></div>`;
    app.querySelectorAll('input, textarea:not([readonly])').forEach(el => el.addEventListener('input', () => {
        var _a, _b, _c, _d;
        if (el.name === 'type') {
            state.type = el.value;
            render();
            (_a = app.querySelector('input[name=type]:checked')) === null || _a === void 0 ? void 0 : _a.focus();
        }
        else if (el.name === 'schedule') {
            schedule = el.value;
            error = '';
            errorField = '';
            render();
            (_b = app.querySelector('input[name=schedule]:checked')) === null || _b === void 0 ? void 0 : _b.focus();
        }
        else if (el.name === 'monthlyDay') {
            monthlyDay = el.value;
            render();
            (_c = app.querySelector('#monthlyDay')) === null || _c === void 0 ? void 0 : _c.focus();
        }
        else if (el.name === 'lastDay') {
            monthlyDay = el.checked ? 'last' : '1';
            render();
            (_d = app.querySelector('input[name=lastDay]')) === null || _d === void 0 ? void 0 : _d.focus();
        }
        else if (el.name === 'shortMonthPolicy')
            shortMonthPolicy = el.value;
        else if (el.name === 'weekday') {
            const day = Number(el.value);
            weekdays = el.checked ? [...weekdays, day].sort((a, b) => a - b) : weekdays.filter(value => value !== day);
        }
        else if (el.name === 'intervalHours')
            intervalHours = el.value;
        else if (el.name === 'anchorDate')
            anchorDate = el.value;
        else if (el.name === 'anchorTime')
            anchorTime = el.value;
        else if (el.name === 'startDate')
            startDate = el.value;
        else if (el.name === 'endDate')
            endDate = el.value;
        else if (el.name === 'recurringTime')
            times[Number(el.dataset.index)] = el.value;
        else if (el.name === 'mode')
            state.mode = el.value;
        else if (el.name === 'name' || el.name === 'instructions' || el.name === 'date' || el.name === 'time')
            state[el.name] = el.value;
    }));
    (_a = app.querySelector('#add-time')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', () => { var _a; times.push(''); render(); (_a = app.querySelector(`#time-${times.length - 1}`)) === null || _a === void 0 ? void 0 : _a.focus(); });
    app.querySelectorAll('.remove-time').forEach(button => button.addEventListener('click', () => { var _a; times.splice(Number(button.dataset.index), 1); render(); (_a = app.querySelector('#add-time')) === null || _a === void 0 ? void 0 : _a.focus(); }));
    (_b = app.querySelector('#back')) === null || _b === void 0 ? void 0 : _b.addEventListener('click', () => { var _a; step--; error = ''; errorField = ''; copied = false; render(); (_a = app.querySelector('h1')) === null || _a === void 0 ? void 0 : _a.focus(); });
    (_c = app.querySelector('#copy')) === null || _c === void 0 ? void 0 : _c.addEventListener('click', async () => {
        const status = app.querySelector('.status');
        copied = false;
        status.textContent = '';
        try {
            await navigator.clipboard.writeText(link());
            copied = true;
            status.textContent = t.copied;
        }
        catch {
            app.querySelector('#link').select();
        }
    });
    app.querySelector('form').addEventListener('submit', event => {
        var _a, _b;
        event.preventDefault();
        if (step === 0 && !(0, creationRules_1.hasReminderName)(state.name))
            error = t.errorName;
        else if (step === 1 && schedule === 'once' && !(0, oneTimeCreation_1.createOneTimeProposal)({ ...state, time: '12:00' })) {
            error = t.errorDate;
            errorField = 'date';
        }
        else if (step === 1 && schedule === 'once' && !(0, dailySchedule_1.isDailyTime)(state.time)) {
            error = t.errorTime;
            errorField = 'time';
        }
        else if (step === 1 && schedule !== 'once' && !(0, recurringCreation_1.createRecurringProposal)({ ...state, scheduleKind: 'daily', startDate, endDate, times: ['12:00'], weekdays: [] })) {
            error = s.errorDates;
            errorField = 'startDate';
        }
        else if (step === 1 && schedule === 'monthly' && !(0, creationRules_1.isMonthlyDay)(monthlyDay)) {
            error = s.errorMonth;
            errorField = 'monthlyDay';
        }
        else if (step === 1 && schedule === 'weekday' && !weekdays.length) {
            error = s.errorDays;
            errorField = 'weekday-1';
        }
        else if (step === 1 && schedule === 'interval' && !(0, recurringCreation_1.createIntervalProposalLink)({ ...state, startDate, endDate, hours: intervalHours, anchorDate, anchorTime })) {
            error = s.errorInterval;
            errorField = !(0, creationRules_1.isIntervalHours)(intervalHours) ? 'intervalHours' : !(0, recurringCreation_1.createRecurringProposal)({ ...state, scheduleKind: 'daily', startDate: anchorDate, endDate: '', times: ['12:00'], weekdays: [] }) ? 'anchorDate' : 'anchorTime';
        }
        else if (step === 1 && schedule !== 'once' && schedule !== 'interval' && (!times.length || times.some(time => !(0, dailySchedule_1.isDailyTime)(time)) || new Set(times).size !== times.length)) {
            error = s.errorTimes;
            errorField = 'time-0';
        }
        else {
            step++;
            error = '';
            errorField = '';
        }
        render();
        if (error)
            (_a = app.querySelector(step === 0 ? '#name' : `#${errorField}`)) === null || _a === void 0 ? void 0 : _a.focus();
        else
            (_b = app.querySelector('h1')) === null || _b === void 0 ? void 0 : _b.focus();
    });
}
languageSelect.addEventListener('change', () => { language = languageSelect.value; error = ''; errorField = ''; render(); });
render();

},
"src/oneTimeCreation": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createOneTimeProposal = createOneTimeProposal;
const setupLink_1 = require("./setupLink");
function createOneTimeProposal(input) {
    const proposal = {
        type: input.type,
        name: input.name.trim(),
        instructions: input.type === 'medicine' ? input.instructions.trim() : '',
        mode: input.mode,
        scheduleKind: 'daily',
        startDate: input.date,
        endDate: input.date,
        times: [input.time],
    };
    return (0, setupLink_1.parseSetupLink)((0, setupLink_1.createSetupLink)(proposal));
}

},
"src/setupLink": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseSetupLink = parseSetupLink;
exports.createSetupLink = createSetupLink;
const creationRules_1 = require("./creationRules");
const dailySchedule_1 = require("./dailySchedule");
/** Parse only the supported version, rejecting any information we cannot honour. */
function parseSetupLink(url) {
    var _a, _b, _c, _d;
    const match = /^https:\/\/(ding-reminders\.surge\.sh|setup-links\.example\.com)\/setup\?([^#]*)$/.exec(url);
    if (!match)
        return null;
    const fields = {};
    try {
        for (const pair of match[2].split('&')) {
            const index = pair.indexOf('=');
            if (index < 0)
                return null;
            const key = decodeURIComponent(pair.slice(0, index).replace(/\+/g, ' '));
            const value = decodeURIComponent(pair.slice(index + 1).replace(/\+/g, ' '));
            if (![
                'v',
                'name',
                'date',
                'time',
                'type',
                'mode',
                'instructions',
                'schedule',
                'start',
                'end',
                'times',
                'weekdays',
                'hours',
                'anchor',
                'day',
                'shortMonth',
            ].includes(key) ||
                Object.prototype.hasOwnProperty.call(fields, key))
                return null;
            fields[key] = value;
        }
    }
    catch {
        return null;
    }
    const { v, name, date, time, type, mode, instructions } = fields;
    if (v !== '1' ||
        !(0, creationRules_1.hasReminderName)(name !== null && name !== void 0 ? name : '') ||
        (type !== undefined && !(0, creationRules_1.isReminderType)(type)) ||
        (mode !== undefined && !(0, creationRules_1.isAlertMode)(mode)) ||
        (instructions !== undefined && type !== 'medicine'))
        return null;
    const validDate = (value) => !!value &&
        /^\d{4}-\d{2}-\d{2}$/.test(value) &&
        (0, dailySchedule_1.localDateString)((0, dailySchedule_1.localDate)(value)) === value;
    const common = {
        type: type !== null && type !== void 0 ? type : 'reminder',
        name: name.trim(),
        instructions: (_a = instructions === null || instructions === void 0 ? void 0 : instructions.trim()) !== null && _a !== void 0 ? _a : '',
        mode: mode !== null && mode !== void 0 ? mode : 'notification',
    };
    if (fields.schedule !== undefined) {
        const { schedule, start, end, times, weekdays, hours, anchor, day, shortMonth, } = fields;
        const allowed = [
            'v',
            'name',
            'type',
            'mode',
            'instructions',
            'schedule',
            'start',
            'end',
            ...(schedule === 'weekday'
                ? ['times', 'weekdays']
                : schedule === 'interval'
                    ? ['hours', 'anchor']
                    : schedule === 'monthly'
                        ? ['times', 'day', 'shortMonth']
                        : ['times']),
        ];
        if (!['daily', 'weekday', 'interval', 'monthly'].includes(schedule) ||
            Object.keys(fields).some(key => !allowed.includes(key)) ||
            !validDate(start) ||
            (end !== undefined && (!validDate(end) || end < start)))
            return null;
        const clockTimes = (_b = times === null || times === void 0 ? void 0 : times.split(',')) !== null && _b !== void 0 ? _b : [];
        if (schedule !== 'interval' &&
            (!clockTimes.length ||
                clockTimes.some(value => !(0, dailySchedule_1.isDailyTime)(value)) ||
                new Set(clockTimes).size !== clockTimes.length))
            return null;
        const selectedDays = (_c = weekdays === null || weekdays === void 0 ? void 0 : weekdays.split(',').map(Number)) !== null && _c !== void 0 ? _c : [];
        if (schedule === 'weekday' &&
            (!weekdays ||
                !/^[1-7](,[1-7])*$/.test(weekdays) ||
                new Set(selectedDays).size !== selectedDays.length))
            return null;
        const anchorParts = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/.exec(anchor !== null && anchor !== void 0 ? anchor : '');
        const anchorDate = anchorParts
            ? new Date(`${anchorParts[1]}T${anchorParts[2]}:00`)
            : null;
        if (schedule === 'interval' &&
            (!(0, creationRules_1.isIntervalHours)(hours !== null && hours !== void 0 ? hours : '') ||
                !anchorParts ||
                !validDate(anchorParts[1]) ||
                !(0, dailySchedule_1.isDailyTime)(anchorParts[2]) ||
                !anchorDate ||
                !Number.isFinite(anchorDate.getTime()) ||
                (0, dailySchedule_1.localDateString)(anchorDate) !== anchorParts[1] ||
                `${String(anchorDate.getHours()).padStart(2, '0')}:${String(anchorDate.getMinutes()).padStart(2, '0')}` !== anchorParts[2]))
            return null;
        if (schedule === 'monthly' &&
            (!day ||
                !(0, creationRules_1.isMonthlyDay)(day) ||
                !creationRules_1.shortMonthPolicies.some(policy => policy === shortMonth)))
            return null;
        return {
            ...common,
            scheduleKind: schedule,
            startDate: start,
            endDate: end !== null && end !== void 0 ? end : null,
            times: schedule === 'interval' ? [anchorParts[2]] : clockTimes,
            weekdays: selectedDays,
            intervalHours: schedule === 'interval' ? Number(hours) : null,
            intervalAnchor: (_d = anchorDate === null || anchorDate === void 0 ? void 0 : anchorDate.getTime()) !== null && _d !== void 0 ? _d : null,
            monthlyDay: schedule === 'monthly' && day !== 'last' ? Number(day) : null,
            shortMonthPolicy: shortMonth === 'skip' ? 'skip' : 'last',
        };
    }
    if (Object.keys(fields).some(key => !['v', 'name', 'date', 'time', 'type', 'mode', 'instructions'].includes(key)) ||
        !validDate(date) ||
        !(0, dailySchedule_1.isDailyTime)(time !== null && time !== void 0 ? time : ''))
        return null;
    return {
        ...common,
        times: [time],
        startDate: date,
        endDate: date,
        scheduleKind: 'daily',
    };
}
/** Create a test-host link until the production host is verified. */
function createSetupLink(input, intervalAnchorLocal) {
    var _a, _b, _c;
    const fields = [
        ['v', '1'],
        ['name', input.name],
        ['type', input.type],
        ['mode', input.mode],
    ];
    if ((0, dailySchedule_1.isOneOffSchedule)(input)) {
        fields.push(['date', input.startDate], ['time', input.times[0]]);
    }
    else {
        const kind = (_a = input.scheduleKind) !== null && _a !== void 0 ? _a : 'daily';
        fields.push(['schedule', kind], ['start', input.startDate]);
        if (input.endDate)
            fields.push(['end', input.endDate]);
        if (kind === 'interval') {
            const anchor = new Date(input.intervalAnchor);
            const time = `${String(anchor.getHours()).padStart(2, '0')}:${String(anchor.getMinutes()).padStart(2, '0')}`;
            fields.push(['hours', String(input.intervalHours)], ['anchor', intervalAnchorLocal !== null && intervalAnchorLocal !== void 0 ? intervalAnchorLocal : `${(0, dailySchedule_1.localDateString)(anchor)}T${time}`]);
        }
        else {
            fields.push(['times', input.times.join(',')]);
            if (kind === 'weekday')
                fields.push(['weekdays', input.weekdays.join(',')]);
            if (kind === 'monthly')
                fields.push(['day', String((_b = input.monthlyDay) !== null && _b !== void 0 ? _b : 'last')], ['shortMonth', (_c = input.shortMonthPolicy) !== null && _c !== void 0 ? _c : 'last']);
        }
    }
    if (input.type === 'medicine' && input.instructions)
        fields.push(['instructions', input.instructions]);
    return `https://ding-reminders.surge.sh/setup?${fields
        .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
        .join('&')}`;
}

},
"src/creationRules": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.scheduleFrequencies = exports.alertModes = exports.shortMonthPolicies = exports.reminderTypes = void 0;
exports.isMonthlyDay = isMonthlyDay;
exports.isReminderType = isReminderType;
exports.isAlertMode = isAlertMode;
exports.hasReminderName = hasReminderName;
exports.isIntervalHours = isIntervalHours;
exports.reminderTypes = ['reminder', 'medicine'];
exports.shortMonthPolicies = ['last', 'skip'];
function isMonthlyDay(value) {
    return /^(last|[1-9]|[12]\d|3[01])$/.test(value);
}
exports.alertModes = ['notification', 'alarm'];
exports.scheduleFrequencies = [
    'once',
    'daily',
    'weekday',
    'interval',
    'monthly',
];
function isReminderType(value) {
    return exports.reminderTypes.some(option => option === value);
}
function isAlertMode(value) {
    return exports.alertModes.some(option => option === value);
}
function hasReminderName(name) {
    return !!name.trim();
}
function isIntervalHours(value) {
    return (/^[1-9]\d*$/.test(value) &&
        Number.isSafeInteger(Number(value)) &&
        Number(value) <= 2147483647);
}

},
"src/dailySchedule": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isDailyTime = isDailyTime;
exports.nextDailyOccurrences = nextDailyOccurrences;
exports.localDate = localDate;
exports.localDateString = localDateString;
exports.finalDailyOccurrence = finalDailyOccurrence;
exports.isOneOffSchedule = isOneOffSchedule;
function isDailyTime(time) {
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
}
/** Future local clock-time occurrences, including daylight-saving adjustments. */
function nextDailyOccurrences(times, after, count, startDate, endDate) {
    const clockTimes = [...new Set(times)].map(time => {
        if (!isDailyTime(time)) {
            throw new Error('Invalid daily time');
        }
        return time.split(':').map(Number);
    });
    if (clockTimes.length === 0 || count <= 0)
        return [];
    const result = [];
    const start = startDate
        ? localDate(startDate)
        : new Date(after.getFullYear(), after.getMonth(), after.getDate());
    const end = endDate ? localDate(endDate) : null;
    const first = new Date(Math.max(start.getTime(), new Date(after.getFullYear(), after.getMonth(), after.getDate()).getTime()));
    for (let day = 0; result.length < count; day++) {
        const current = new Date(first.getFullYear(), first.getMonth(), first.getDate() + day);
        if (end && current > end)
            break;
        const candidates = clockTimes.map(([hour, minute]) => new Date(current.getFullYear(), current.getMonth(), current.getDate(), hour, minute));
        candidates.sort((a, b) => a.getTime() - b.getTime());
        result.push(...candidates.filter((date, index) => date.getTime() > after.getTime() &&
            (index === 0 || date.getTime() !== candidates[index - 1].getTime())));
    }
    return result.slice(0, count);
}
function localDate(value) {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
}
function localDateString(date) {
    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0'),
    ].join('-');
}
function finalDailyOccurrence(times, endDate) {
    const day = localDate(endDate);
    return times
        .map(time => {
        const [hour, minute] = time.split(':').map(Number);
        return new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, minute);
    })
        .sort((a, b) => b.getTime() - a.getTime())[0];
}
/** A single daily time bounded to one date represents a one-off reminder. */
function isOneOffSchedule(schedule) {
    return ((schedule.scheduleKind == null || schedule.scheduleKind === 'daily') &&
        !!schedule.startDate &&
        schedule.startDate === schedule.endDate &&
        schedule.times.length === 1);
}

},
"src/recurringCreation": function(require, module, exports) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createRecurringProposal = createRecurringProposal;
exports.createIntervalProposalLink = createIntervalProposalLink;
const creationRules_1 = require("./creationRules");
const setupLink_1 = require("./setupLink");
function createRecurringProposal(input) {
    return (0, setupLink_1.parseSetupLink)((0, setupLink_1.createSetupLink)({
        ...input,
        name: input.name.trim(),
        instructions: input.type === 'medicine' ? input.instructions.trim() : '',
    }));
}
/** Keep the anchor as wall time until the recipient opens the link. */
function createIntervalProposalLink(input) {
    const base = createRecurringProposal({
        ...input,
        scheduleKind: 'daily',
        times: ['12:00'],
        weekdays: [],
    });
    const anchor = createRecurringProposal({
        ...input,
        scheduleKind: 'daily',
        startDate: input.anchorDate,
        endDate: '',
        times: [input.anchorTime],
        weekdays: [],
    });
    if (!base || !anchor || !(0, creationRules_1.isIntervalHours)(input.hours))
        return null;
    return (0, setupLink_1.createSetupLink)({ ...base, scheduleKind: 'interval', intervalHours: Number(input.hours) }, `${input.anchorDate}T${input.anchorTime}`);
}

}};
const cache = {};
function load(id) { if (cache[id]) return cache[id].exports; const module = cache[id] = {exports:{}}; modules[id](function(name) { const parts = id.split('/'); parts.pop(); for (const part of name.split('/')) { if (part === '..') parts.pop(); else if (part !== '.') parts.push(part); } return load(parts.join('/')); }, module, module.exports); return module.exports; }
load("web/creator");
})();
