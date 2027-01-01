// ═══════════════════════════════════════════════
// supabase-connect.js  |  Visa 101
// Connects your visa form to the Supabase database
// ═══════════════════════════════════════════════

// ── YOUR CREDENTIALS ──
// ⚠️  After testing, regenerate your anon key in
//     Supabase → Settings → API → Regenerate
//     then update the key below with the new one.
const SUPABASE_URL = 'https://wigxadoymwfregrfzwad.supabase.co';
// ✅ Your project uses the NEW Supabase key system (sb_publishable_...)
// This replaces the old eyJ... anon key — works exactly the same way
// Replace the value below with YOUR publishable key from Supabase → Settings → API Keys
const SUPABASE_KEY = 'sb_publishable_gXvRv9Ev3wMW3h79AF-GZQ_3AX4gC3u';

// ── INITIALISE THE DATABASE CLIENT ──
const { createClient } = supabase;
const db = createClient(SUPABASE_URL, SUPABASE_KEY);

// ── SAVE DRAFT LOCALLY ON EVERY STEP ──
// Lets applicants close the browser and come back later
function saveDraftLocally(stepData) {
  const existing = JSON.parse(localStorage.getItem('v101_draft') || '{}');
  localStorage.setItem('v101_draft', JSON.stringify({ ...existing, ...stepData }));
}

function loadDraftLocally() {
  return JSON.parse(localStorage.getItem('v101_draft') || '{}');
}

// ── SUBMIT APPLICATION TO SUPABASE ──
// Called when applicant clicks Submit on Step 9
async function submitToSupabase() {
  try {
    const field = (step, label) => [...document.querySelectorAll(`#${step} .fg`)]
      .find(f => f.querySelector('label')?.textContent.trim().startsWith(label))
      ?.querySelector('input, select, textarea')?.value.trim() || null;

    const p = {
      dest_country: document.getElementById('destCountry')?.value || null,
      visa_type: document.querySelector('input[name="vtype"]:checked')?.value || 'tourism',
      app_centre: field('step1', 'Application Centre'),
      email: field('step2', 'Email'),
      surname: field('step2', 'Surname'),
      given_names: field('step2', 'First'),
      dob: field('step2', 'Date of Birth'),
      ghana_card: document.querySelector('input[placeholder="GHA-XXXXXXXXX-X"]')?.value.trim() || null,
      passport_number: field('step3', 'Passport Number')?.toUpperCase(),
      passport_expiry: field('step3', 'Date of Expiry'),
      appt_date: document.getElementById('apptDate')?.value || null,
      appt_time: document.querySelector('.tslot.sel')?.textContent.trim().split('\n')[0] || null
    };

    const missing = ['email', 'surname', 'given_names', 'dob', 'passport_number', 'passport_expiry'].filter(k => !p[k]);
    if (missing.length) throw new Error('Please fill in: ' + missing.join(', ').replaceAll('_', ' '));

    p.form_data = {
      passport_number: p.passport_number,
      passport_expiry: p.passport_expiry,
      arrival_date: field('step4', 'Intended Arrival'),
      departure_date: field('step4', 'Intended Departure'),
      accommodation: field('step4', 'Accommodation'),
      appointment: p.appt_date ? { date: p.appt_date, time: p.appt_time } : null
    };

    const { data, error } = await submitWithDocs(p);
    if (error) throw error;

    localStorage.removeItem('v101_draft');
    return { success: true, ref: data };
  } catch (err) {
    console.error('Supabase submit error:', err.message);
    alert('Your application was not saved. ' + err.message);
    return { success: false, error: err.message };
  }
}
// ── TRACK APPLICATION STATUS ──
// Used on the tracker page — looks up by reference number
async function fetchStatus(refNumber) {
  const { data, error } = await db
    .from('applications')
    .select(`
      *,
      status_history (from_status, to_status, changed_at),
      appointments   (centre, appt_date, appt_time, status),
      payments       (amount_ghs, status, paid_at)
    `)
    .eq('ref_number', refNumber.trim().toUpperCase())
    .single();

  if (error) return null;
  return data;
}

// ── SAVE DRAFT TO DATABASE ──
// So applicants can resume from a different device
async function saveProgressToDB() {
  const draft = loadDraftLocally();
  const { data, error } = await db
    .from('applications')
    .insert({
      status:       'draft',
      dest_country: draft.dest_country || 'UNKNOWN',
      visa_type:    draft.visa_type    || 'tourism',
      form_data:    draft,
    })
    .select()
    .single();

  if (error) return null;
  return data?.ref_number;
}

console.log('✅ Visa 101 — Supabase connected to', SUPABASE_URL);
function fillReview() {
  const val = (step, label) => [...document.querySelectorAll(`#${step} .fg`)]
    .find(f => f.querySelector('label')?.textContent.trim().startsWith(label))
    ?.querySelector('input, select, textarea')?.value.trim() || '';

  const dest = document.getElementById('destCountry');
  const values = {
    'Destination': dest?.value ? dest.selectedOptions[0].text : '',
    'Applicant Name': `${val('step2', 'First')} ${val('step2', 'Surname')}`.trim(),
    'Date of Birth': val('step2', 'Date of Birth'),
    'Region of Origin': val('step2', 'Region'),
    'Ghana Card No.': document.querySelector('input[placeholder="GHA-XXXXXXXXX-X"]')?.value,
    'Passport No.': val('step3', 'Passport Number'),
    'Travel Dates': [val('step4', 'Intended Arrival'), val('step4', 'Intended Departure')].filter(Boolean).join(' to '),
    'Accommodation': val('step4', 'Accommodation')
  };

  document.querySelectorAll('#step8 .rev-table tr').forEach(row => {
    const [label, cell] = row.cells;
    const key = label.textContent.trim();
    if (key in values) cell.textContent = values[key] || 'Not provided';
    if (key === 'Employment') row.style.display = 'none';
  });
}
document.addEventListener('click', () => setTimeout(fillReview, 0));
function fillDuration() {
  const input = label => [...document.querySelectorAll('#step4 .fg')]
    .find(f => f.querySelector('label')?.textContent.trim().startsWith(label))
    ?.querySelector('input');

  const arrive = input('Intended Arrival')?.value;
  const depart = input('Intended Departure')?.value;
  const box = document.getElementById('stayDuration');
  if (!box) return;

  if (!arrive || !depart) { box.value = ''; return; }

  const days = Math.round((new Date(depart) - new Date(arrive)) / 86400000);
  box.value = days < 0 ? 'Departure is before arrival' : `${days} day${days === 1 ? '' : 's'}`;
}
document.addEventListener('change', () => setTimeout(fillDuration, 0));
const legal = {
  'Terms': `Terms & Conditions
Visa 101 is a private visa consultancy, not a government agency or embassy.
We help prepare applications. We cannot guarantee that a visa will be granted.
You are responsible for giving true and complete information.
Our fees and refund terms will be told to you before you pay.`,
  'Privacy': `Privacy Policy
Visa 101 collects the personal, passport, travel and contact details you enter, to prepare your visa application and contact you.
We use online service providers to store data and send messages, which may process it outside Ghana.
We share it only as needed for your application or as required by law.
We keep it for as long as needed to handle your application and meet legal duties.
To see, correct or delete your data, email info@visaconsult101.com.`
};

document.addEventListener('click', e => {
  const link = e.target.closest('#step8 a');
  const key = link && Object.keys(legal).find(k => link.textContent.includes(k));
  if (!key) return;
  e.preventDefault();

  const box = document.createElement('dialog');
  box.style.cssText = 'margin:auto;max-width:520px;width:90%;padding:24px;border-radius:10px';
  const text = document.createElement('p');
  text.style.cssText = 'white-space:pre-line;margin-bottom:16px';
  text.textContent = legal[key];
  const close = document.createElement('button');
  close.textContent = 'Close';
  close.className = 'btn btn-primary';
  close.onclick = () => box.remove();
  box.append(text, close);
  document.body.append(box);
  box.showModal();
});
const CONTACT_EMAIL = 'info@visaconsult101.com';

const help = document.createElement('p');
help.style.cssText = 'text-align:center;margin:24px 16px;font-size:0.9rem';
help.append('Questions or concerns about your application or your data? Email us at ');
const mail = document.createElement('a');
mail.href = `mailto:${CONTACT_EMAIL}`;
mail.textContent = CONTACT_EMAIL;
help.append(mail, '.');
document.querySelector('main').append(help);
(() => {
  const KEY = 'v101_draft';
  const fields = [...document.querySelectorAll('main input, main select, main textarea')]
    .filter(el => !['file', 'password'].includes(el.type) && !['d1', 'd2', 'd3'].includes(el.id));
  const isTick = el => el.type === 'radio' || el.type === 'checkbox';

  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY)); } catch {}

  if (saved?.values?.length === fields.length && Date.now() - saved.time < 7 * 86400000) {
    fields.forEach((el, i) => {
      const v = saved.values[i];
      if (isTick(el)) {
        if (!v) return;
        el.closest('.vcard')?.click();
        el.checked = true;
      } else {
        if (!v) return;
        el.value = v;
      }
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        time: Date.now(),
        values: fields.map(el => isTick(el) ? el.checked : el.value)
      }));
    } catch {}
  };
  document.addEventListener('input', save);
  document.addEventListener('change', save);

  const note = document.createElement('p');
  note.style.cssText = 'text-align:center;margin:16px;font-size:0.85rem';
  note.textContent = 'Your answers are saved on this device for up to 7 days. On a shared computer, ';
  const clear = document.createElement('button');
  clear.type = 'button';
  clear.textContent = 'clear my answers';
  clear.onclick = () => { localStorage.removeItem(KEY); location.reload(); };
  note.append(clear, '.');
  document.querySelector('main').append(note);
})();
async function submitWithDocs(p) {
  const types = { 'f-pp': 'passport', 'f-ph': 'photo', 'f-id': 'ghana_card', 'f-bk': 'bank_statement',
                  'f-em': 'employment', 'f-ac': 'accommodation', 'f-fl': 'flight' };
  const required = ['f-pp', 'f-ph', 'f-id'];
  const picked = Object.keys(types).map(id => ({ id, file: pickedFiles[id] }));

  if (picked.some(x => required.includes(x.id) && !x.file))
    throw new Error('Please upload your passport page, photo and Ghana Card.');
  if (picked.some(x => x.file && (x.file.size > 5242880 || !['application/pdf', 'image/jpeg', 'image/png'].includes(x.file.type))))
    throw new Error('Each document must be a PDF, JPG or PNG under 5MB.');

  const folder = crypto.randomUUID();
  const docs = [];
  for (const { id, file } of picked) {
    if (!file) continue;
    const path = `${folder}/${types[id]}.${file.name.split('.').pop().toLowerCase()}`;
    const { error } = await db.storage.from('documents').upload(path, file, { contentType: file.type });
    if (error) throw error;
    docs.push({ type: types[id], path, name: file.name, kb: Math.ceil(file.size / 1024) });
  }
  return db.rpc('submit_with_documents', { p, docs });
}
const pickedFiles = {};

// Keep each file before the page empties the box
document.addEventListener('change', e => {
  if (e.target.type === 'file' && e.target.files[0]) pickedFiles[e.target.id] = e.target.files[0];
}, true);

// Forget a file when its ✕ is clicked
document.addEventListener('click', e => {
  if (!e.target.closest('#step6') || !/^[×✕✖❌x]$/i.test(e.target.textContent.trim())) return;
  const box = [...document.querySelectorAll('#step6 input[type="file"]')]
    .filter(i => i.compareDocumentPosition(e.target) & Node.DOCUMENT_POSITION_FOLLOWING).pop();
  if (box) delete pickedFiles[box.id];
}, true);
(() => {
  const done = document.getElementById('stepDone');
  if (!done) return;

  new MutationObserver(() => setTimeout(() => {
    const line = [...done.querySelectorAll('*')].reverse()
      .find(el => el.textContent.includes('Issued:'));
    const dest = document.getElementById('destCountry');
    if (!line || !dest?.value) return;

    const country = dest.selectedOptions[0].text.trim();
    const type = document.querySelector('input[name="vtype"]:checked')?.value || 'tourism';
    const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

    line.textContent = `Issued: ${date} · ${country} · ${type[0].toUpperCase() + type.slice(1)} visa`;
  }, 100)).observe(done, { attributes: true });
})();