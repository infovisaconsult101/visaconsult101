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

    // Collect form values
    const dest    = document.getElementById('destCountry')?.value;
    const vtEl    = document.querySelector('input[name="vtype"]:checked');
    const centre  = document.getElementById('appCentre')?.value;
    const ppNum   = document.getElementById('ppNum')?.value?.toUpperCase();
    const ppExp   = document.getElementById('ppExpiry')?.value;
    const arrDate = document.getElementById('arrDate')?.value;
    const depDate = document.getElementById('depDate')?.value;
    const accom   = document.getElementById('accommodation')?.value;

    // Read values from the portal's own variables (not state object)
    const numApplicants = parseInt(document.getElementById('numApplicants')?.value) || 1;
    const totalFeeEl    = document.getElementById('fs-total');
    const totalFee      = totalFeeEl ? parseFloat(totalFeeEl.textContent.replace(/[^0-9.]/g,'')) || 0 : 0;
    const apptDateEl    = document.querySelector('.cal-day.sel');
    const apptTimeEl    = document.querySelector('.tslot.sel');
    const apptDateStr   = apptDateEl ? apptDateEl.dataset.fulldate || apptDateEl.textContent.trim() : null;
    const apptTimeStr   = apptTimeEl ? apptTimeEl.textContent.trim().split('\n')[0] : null;

    // Insert into APPLICATIONS table
    const { data: app, error: appErr } = await db
      .from('applications')
      .insert({
        status:         'submitted',
        dest_country:   dest,
        visa_type:      vtEl?.value || 'tourism',
        num_applicants: numApplicants,
        app_centre:     centre,
        form_data: {
          passport_number:  ppNum,
          passport_expiry:  ppExp,
          arrival_date:     arrDate,
          departure_date:   depDate,
          accommodation:    accom,
          visa_tier:        typeof selTier !== 'undefined' ? selTier : null,
          payment_method:   typeof selMethod !== 'undefined' ? selMethod : null,
          total_fee_ghs:    totalFee,
          appointment: apptDateStr ? {
            date: apptDateStr,
            time: apptTimeStr,
          } : null,
        },
        email:        document.querySelector('#aform-1 input[type="email"]')?.value || null,
        submitted_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (appErr) throw appErr;

    // Insert into APPLICANTS table (primary applicant)
    const surname    = document.querySelector('#aform-1 input[placeholder="e.g. MENSAH"]')?.value;
    const givenNames = document.querySelector('#aform-1 input[placeholder="e.g. KOFI ASANTE"]')?.value;
    const dob        = document.querySelector('#aform-1 input[type="date"]')?.value;
    const ghCard     = document.querySelector('#aform-1 input[placeholder="GHA-XXXXXXXXX-X"]')?.value;

    await db.from('applicants').insert({
      application_id:  app.id,
      is_primary:      true,
      surname:         surname    || 'NOT PROVIDED',
      given_names:     givenNames || 'NOT PROVIDED',
      dob:             dob        || '2000-01-01',
      ghana_card:      ghCard     || 'NOT PROVIDED',
      passport_number: ppNum      || 'NOT PROVIDED',
      passport_expiry: ppExp      || '2030-01-01',
    });

    // Insert into APPOINTMENTS table (if booked)
    if (apptDateStr && apptTimeStr) {
      await db.from('appointments').insert({
        application_id: app.id,
        centre:         centre,
        appt_date:      apptDateStr,
        appt_time:      apptTimeStr,
        status:         'booked',
      });
    }

    // Insert into PAYMENTS table
    if (totalFee > 0) {
      await db.from('payments').insert({
        application_id: app.id,
        amount_ghs:     totalFee,
        method:         (typeof selMethod !== 'undefined' ? selMethod : null) || 'card',
        provider:       (typeof selMethod !== 'undefined' && selMethod === 'momo') ? 'hubtel' : 'paystack',
        tier:           (typeof selTier !== 'undefined' ? selTier : null) || 'standard',
        status:         'pending',
      });
    }

    // Clear the local draft
    localStorage.removeItem('v101_draft');

    // Return the reference number Supabase auto-generated
    return { success: true, ref: app.ref_number };

  } catch (err) {
    console.error('Supabase submit error:', err.message);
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
