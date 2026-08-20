// ═══════════════════════════════════════════
// app.js  |  Visa 101 Ghana Visa Portal
// Main application logic
// ═══════════════════════════════════════════

// ── STATE ──
const state = {
  currentStep: 1,
  totalSteps: 9,
  dest: '',
  vtype: '',
  numApplicants: 1,
  selTier: null,
  selTierDays: 15,
  selMethod: null,
  selApptDate: null,
  selApptTime: null,
  calYear: 0,
  calMonth: 0,
  lang: 'en',
  appRef: '',
  totalFee: 0,
};

// ── FEE DATA ──
const feeMap = {
  CA:{tourism:850,business:1100,student:650,work:1250,family:850,transit:400,medical:850},
  US:{tourism:1300,business:1500,student:800,work:1600,family:1300,transit:500,medical:1300},
  UK:{tourism:1150,business:1350,student:900,work:1450,family:1150,transit:450,medical:1150},
  AU:{tourism:1050,business:1250,student:750,work:1400,family:1050,transit:400,medical:1050},
  DE:{tourism:700,business:850,student:600,work:950,family:700,transit:300,medical:700},
  FR:{tourism:700,business:850,student:600,work:950,family:700,transit:300,medical:700},
  NL:{tourism:700,business:850,student:600,work:950,family:700,transit:300,medical:700},
  NG:{tourism:300,business:400,student:250,work:450,family:300,transit:150,medical:300},
  ZA:{tourism:500,business:650,student:400,work:700,family:500,transit:200,medical:500},
  AE:{tourism:650,business:800,student:500,work:900,family:650,transit:300,medical:650},
  CN:{tourism:750,business:900,student:600,work:1000,family:750,transit:350,medical:750},
  JP:{tourism:600,business:750,student:500,work:850,family:600,transit:250,medical:600},
};

const tierMult = {standard:1, express:1.7, priority:2.82};

const countryNames = {
  CA:'Canada', US:'United States', UK:'United Kingdom',
  AU:'Australia', DE:'Germany', FR:'France', NL:'Netherlands',
  NG:'Nigeria', ZA:'South Africa', AE:'UAE', CN:'China', JP:'Japan'
};

// ── DOCUMENT REQUIREMENTS BY VISA TYPE ──
const docRequirements = {
  tourism:[
    {id:'pp',label:'Passport Biodata Page',icon:'🛂',req:true},
    {id:'ph',label:'Passport-Sized Photo (white background)',icon:'🖼️',req:true},
    {id:'id',label:'Ghana Card (National ID)',icon:'🪪',req:true},
    {id:'bk',label:'Bank Statement — Last 3 Months',icon:'🏦',req:true},
    {id:'ac',label:'Hotel / Accommodation Booking',icon:'🏨',req:false},
    {id:'fl',label:'Flight Itinerary / Return Ticket',icon:'✈️',req:false},
    {id:'in',label:'Travel Insurance Certificate',icon:'🛡️',req:false},
  ],
  business:[
    {id:'pp',label:'Passport Biodata Page',icon:'🛂',req:true},
    {id:'ph',label:'Passport-Sized Photo',icon:'🖼️',req:true},
    {id:'id',label:'Ghana Card (National ID)',icon:'🪪',req:true},
    {id:'bk',label:'Bank Statement — Last 6 Months',icon:'🏦',req:true},
    {id:'em',label:'Employment / Business Registration Letter',icon:'💼',req:true},
    {id:'bi',label:'Business Invitation Letter from Host',icon:'📨',req:true},
    {id:'fl',label:'Flight Itinerary',icon:'✈️',req:false},
    {id:'in',label:'Travel Insurance',icon:'🛡️',req:false},
  ],
  student:[
    {id:'pp',label:'Passport Biodata Page',icon:'🛂',req:true},
    {id:'ph',label:'Passport-Sized Photo',icon:'🖼️',req:true},
    {id:'id',label:'Ghana Card (National ID)',icon:'🪪',req:true},
    {id:'bk',label:'Bank Statement (Sponsor\'s)',icon:'🏦',req:true},
    {id:'ad',label:'Admission Letter from Institution',icon:'🎓',req:true},
    {id:'sf',label:'Proof of Scholarship / Funding',icon:'💰',req:false},
    {id:'tr',label:'Academic Transcripts',icon:'📄',req:false},
  ],
  work:[
    {id:'pp',label:'Passport Biodata Page',icon:'🛂',req:true},
    {id:'ph',label:'Passport-Sized Photo',icon:'🖼️',req:true},
    {id:'id',label:'Ghana Card (National ID)',icon:'🪪',req:true},
    {id:'bk',label:'Bank Statement',icon:'🏦',req:true},
    {id:'jo',label:'Job Offer / Contract Letter',icon:'📋',req:true},
    {id:'em',label:'Current Employment Certificate',icon:'💼',req:true},
    {id:'qf',label:'Qualifications / Credentials',icon:'🎓',req:false},
  ],
  family:[
    {id:'pp',label:'Passport Biodata Page',icon:'🛂',req:true},
    {id:'ph',label:'Passport-Sized Photo',icon:'🖼️',req:true},
    {id:'id',label:'Ghana Card (National ID)',icon:'🪪',req:true},
    {id:'bk',label:'Bank Statement (Sponsor\'s)',icon:'🏦',req:true},
    {id:'sp',label:'Sponsor\'s Proof of Status (PR/Citizenship)',icon:'🪪',req:true},
    {id:'iv',label:'Invitation Letter from Sponsor',icon:'📨',req:true},
    {id:'re',label:'Proof of Relationship (Marriage/Birth Cert)',icon:'💍',req:true},
    {id:'in',label:'Travel Insurance',icon:'🛡️',req:false},
  ],
  transit:[
    {id:'pp',label:'Passport Biodata Page',icon:'🛂',req:true},
    {id:'ph',label:'Passport-Sized Photo',icon:'🖼️',req:true},
    {id:'id',label:'Ghana Card (National ID)',icon:'🪪',req:true},
    {id:'fl',label:'Onward Flight Ticket (to final destination)',icon:'✈️',req:true},
    {id:'tv',label:'Final Destination Visa',icon:'🛂',req:true},
  ],
  medical:[
    {id:'pp',label:'Passport Biodata Page',icon:'🛂',req:true},
    {id:'ph',label:'Passport-Sized Photo',icon:'🖼️',req:true},
    {id:'id',label:'Ghana Card (National ID)',icon:'🪪',req:true},
    {id:'bk',label:'Bank Statement — Last 3 Months',icon:'🏦',req:true},
    {id:'ml',label:'Medical Referral Letter from Ghanaian Doctor',icon:'🏥',req:true},
    {id:'mh',label:'Hospital Appointment Confirmation Abroad',icon:'📋',req:true},
    {id:'in',label:'Medical Travel Insurance',icon:'🛡️',req:true},
  ],
};

// ── BACKGROUND QUESTIONS ──
const bgQs = [
  'Have you ever been refused a visa, permit, or denied entry to any country?',
  'Have you ever been convicted of, arrested for, or charged with a criminal offence?',
  'Have you ever overstayed a visa or breached visa conditions in any country?',
  'Have you ever been deported or removed from any country?',
  'Do you have any serious medical or communicable health condition?',
  'Are you or have you been affiliated with any military, paramilitary, or security forces?',
  'Do you intend to work, study, or reside in the destination without proper authorisation?',
];

// ── FAQ DATA ──
const faqData = {
  en:[
    {q:'How long does visa processing take?',a:'Standard processing is 15 working days. Express takes 7 working days, and Priority takes 3 working days.'},
    {q:'Can my application be refunded if rejected?',a:'No. Visa application fees are non-refundable regardless of the outcome, including rejections.'},
    {q:'What is a Ghana Card and why is it required?',a:'The Ghana Card is the National Identification Authority (NIA) biometric card. It is required as proof of Ghanaian citizenship and identity.'},
    {q:'What if my passport is expiring soon?',a:'Your passport must be valid for at least 6 months beyond your intended return date. Renew at the Ghana Immigration Service before applying.'},
    {q:'Can I apply for multiple family members?',a:'Yes. Select the number of applicants in Step 1. One submission and one payment covers the whole family.'},
    {q:'What bank statement format is accepted?',a:'Original documents stamped and signed by the bank, covering the last 3 months (6 months for business visas).'},
    {q:'How do I book a biometric appointment?',a:'Biometric appointments are booked in Step 7 of the application. Select an available date and time at your nearest centre.'},
    {q:'What payment methods are accepted?',a:'We accept Debit/Credit Cards (Visa, Mastercard, Verve), Mobile Money (MTN MoMo, Telecel, AirtelTigo), Bank Transfer, and GhIPSS Instant Pay.'},
  ],
  tw:[
    {q:'Viiza mu mmere bɛyɛ dɛn?',a:'Standard mmere ne nnwuma da 15. Express de nnwuma da 7, na Priority de nnwuma da 3.'},
    {q:'Sɛ wɔyi m\'application no, wobɛtua m\'sika bio?',a:'Daabi. Viiza application sika no gyina hɔ, ɛkwan biara mu.'},
  ],
  ha:[
    {q:'Nawa lokaci yake ɗaukan visa?',a:'Tsarin al\'ada yana ɗaukan kwanaki 15 na aiki. Express yana ɗaukan kwanaki 7, kuma Priority yana ɗaukan kwanaki 3.'},
    {q:'Za a mayar da kuɗin idan an ƙi aikina?',a:'A\'a. Ana biyan kuɗin ƙaddamar da visa ba tare da la\'akari da sakamakon ba.'},
  ],
};

// ── LANGUAGE STRINGS ──
const langStrings = {
  en:{logoTitle:'Ghana Visa Application Portal',track:'Track Application',resume:'Resume',help:'Help',sh1:'Select Visa Type',sp1:'Choose your destination and purpose of travel.'},
  tw:{logoTitle:'Ghana Viiza Application Portal',track:'Hwehwɛ Application',resume:'San Fa',help:'Mmoa',sh1:'Yi Viiza Suahu',sp1:'Yi wo akwantu aman ne amammui ho asieɛ.'},
  ha:{logoTitle:'Tashar Neman Visa ta Ghana',track:'Bibiyar Aikace-aikace',resume:'Ci gaba',help:'Taimako',sh1:'Zaɓi Nau\'in Visa',sp1:'Zaɓi ƙasarka da manufar balaguro.'},
};

// ════════════════════════════════════
// STEP NAVIGATION
// ════════════════════════════════════
function goTo(step) {
  if (step > 1 && !validateStep(state.currentStep)) return;
  const prev = state.currentStep;
  const prevEl = document.getElementById(prev <= state.totalSteps ? 'step'+prev : 'stepDone');
  if (prevEl) prevEl.classList.remove('active');
  document.querySelectorAll('.stab').forEach((t,i) => {
    t.classList.remove('active','done');
    if (i+1 < step) t.classList.add('done');
  });
  const tab = document.querySelector(`.stab[data-step="${step}"]`);
  if (tab) tab.classList.add('active');
  state.currentStep = step;
  const newEl = document.getElementById('step'+step);
  if (newEl) newEl.classList.add('active');
  updateSidebar();
  window.scrollTo({top:0,behavior:'smooth'});
  onStepEnter(step);
}

function onStepEnter(step) {
  if (step === 2) buildApplicantForms();
  if (step === 5) buildBgQuestions();
  if (step === 6) buildDocUploads();
  if (step === 7) { initCalendar(); updateCentreDisplay(); }
  if (step === 8) updateFees();
  if (step === 9) buildReview();
}

// ════════════════════════════════════
// VALIDATION
// ════════════════════════════════════
function validateStep(step) {
  if (step === 1) {
    const dest = document.getElementById('destCountry').value;
    const vtype = document.querySelector('input[name="vtype"]:checked');
    const centre = document.getElementById('appCentre').value;
    if (!dest) { showNotif('error','Please select a destination country'); return false; }
    if (!vtype) { showNotif('error','Please select a purpose of visit'); return false; }
    if (!centre) { showNotif('error','Please select an application centre'); return false; }
  }
  if (step === 3) {
    const ppNum = document.getElementById('ppNum').value.trim();
    if (!ppNum || ppNum.length < 6) { showNotif('error','Please enter a valid passport number'); return false; }
    const ppExpiry = document.getElementById('ppExpiry').value;
    if (!ppExpiry) { showNotif('error','Please enter your passport expiry date'); return false; }
    const expDate = new Date(ppExpiry);
    const sixMonths = new Date();
    sixMonths.setMonth(sixMonths.getMonth() + 6);
    if (expDate < sixMonths) { showNotif('warn','⚠️ Your passport expires within 6 months — you may need to renew it first'); }
  }
  return true;
}

// ════════════════════════════════════
// SIDEBAR
// ════════════════════════════════════
function updateSidebar() {
  const s = state.currentStep;
  const pct = Math.round(((s-1)/state.totalSteps)*100);
  const pctEl = document.getElementById('progressPct');
  const fillEl = document.getElementById('progressFill');
  if (pctEl) pctEl.textContent = pct+'%';
  if (fillEl) fillEl.style.width = pct+'%';
  const items = document.querySelectorAll('#sbStepsList li');
  items.forEach((li,i) => {
    li.classList.remove('active','done');
    if (i+1 < s) li.classList.add('done');
    else if (i+1 === s) li.classList.add('active');
  });
}

// ════════════════════════════════════
// STEP 1
// ════════════════════════════════════
function onDestChange() {
  state.dest = document.getElementById('destCountry').value;
  showReqPreview();
  updateFeePreview();
}

function onVtypeChange() {
  const el = document.querySelector('input[name="vtype"]:checked');
  state.vtype = el ? el.value : '';
  showReqPreview();
  updateFeePreview();
  const ss = document.getElementById('sponsorSection');
  if (ss) ss.style.display = state.vtype === 'family' ? 'block' : 'none';
}

function onApplicantChange() {
  state.numApplicants = parseInt(document.getElementById('numApplicants').value) || 1;
}

function showReqPreview() {
  const previewEl = document.getElementById('reqPreview');
  const contentEl = document.getElementById('reqContent');
  if (!state.dest || !state.vtype || !feeMap[state.dest]) { if(previewEl) previewEl.style.display='none'; return; }
  const baseFee = feeMap[state.dest][state.vtype];
  const docs = docRequirements[state.vtype] || [];
  const destName = countryNames[state.dest] || state.dest;
  const vtypeName = state.vtype.charAt(0).toUpperCase()+state.vtype.slice(1);
  if (contentEl) {
    contentEl.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:16px;">
        <div style="background:var(--green-light);border-radius:9px;padding:12px 14px;text-align:center;">
          <div style="font-size:0.68rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--muted);margin-bottom:3px;">Destination</div>
          <div style="font-weight:700;color:var(--green2);font-size:1rem;">${destName}</div>
        </div>
        <div style="background:var(--green-light);border-radius:9px;padding:12px 14px;text-align:center;">
          <div style="font-size:0.68rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--muted);margin-bottom:3px;">Base Fee (Standard)</div>
          <div style="font-weight:700;color:var(--green2);font-size:1rem;">GHS ${baseFee.toLocaleString()}</div>
        </div>
      </div>
      <div style="font-size:0.78rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--green2);margin-bottom:8px;">📋 Required Documents for ${vtypeName} Visa</div>
      <div style="display:flex;flex-direction:column;gap:6px;">
        ${docs.map(d=>`
          <div style="display:flex;align-items:center;gap:8px;padding:7px 10px;background:${d.req?'var(--green-light)':'var(--cream)'};border-radius:7px;border:1px solid ${d.req?'var(--green-mid)':'var(--border)'};font-size:0.82rem;">
            <span>${d.icon}</span>
            <span style="flex:1;">${d.label}</span>
            <span style="font-size:0.68rem;font-weight:700;padding:2px 7px;border-radius:10px;background:${d.req?'var(--red)':'var(--muted)'};color:white;">${d.req?'REQUIRED':'OPTIONAL'}</span>
          </div>`).join('')}
      </div>`;
  }
  if (previewEl) previewEl.style.display = 'block';
}

function updateFeePreview() {
  const card = document.getElementById('feePreviewCard');
  const content = document.getElementById('feePreviewContent');
  if (!state.dest || !state.vtype || !feeMap[state.dest]) { if(card) card.style.display='none'; return; }
  const base = feeMap[state.dest][state.vtype];
  if (content) {
    content.innerHTML = `
      <div style="margin-bottom:8px;color:var(--text);font-weight:600;font-size:0.84rem;">${countryNames[state.dest]} — ${state.vtype}</div>
      <div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid var(--border);">
        <span>Standard (15 days)</span><span style="font-weight:600;color:var(--green2);">GHS ${base.toLocaleString()}</span>
      </div>
      <div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid var(--border);">
        <span>Express (7 days)</span><span style="font-weight:600;color:var(--green2);">GHS ${Math.round(base*1.7).toLocaleString()}</span>
      </div>
      <div style="display:flex;justify-content:space-between;padding:5px 0;">
        <span>Priority (3 days)</span><span style="font-weight:600;color:var(--green2);">GHS ${Math.round(base*2.82).toLocaleString()}</span>
      </div>
      <div style="margin-top:8px;font-size:0.71rem;color:var(--muted);">+ GHS 270 fixed fees apply</div>`;
  }
  if (card) card.style.display = 'block';
}

// ════════════════════════════════════
// STEP 2 — MULTI-APPLICANT FORMS
// ════════════════════════════════════
function buildApplicantForms() {
  const n = state.numApplicants;
  const tabsEl = document.getElementById('applicantTabs');
  const formsEl = document.getElementById('applicantForms');
  if (!formsEl) return;
  if (n <= 1) {
    if (tabsEl) tabsEl.style.display = 'none';
    formsEl.innerHTML = buildPersonalForm(1, 'Primary Applicant');
    return;
  }
  if (tabsEl) { tabsEl.style.display = 'flex'; tabsEl.style.gap = '8px'; tabsEl.style.flexWrap = 'wrap'; tabsEl.innerHTML = ''; }
  formsEl.innerHTML = '';
  const names = ['Primary','Applicant 2','Applicant 3','Applicant 4','Applicant 5'];
  for (let i = 1; i <= n; i++) {
    if (tabsEl) {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.textContent = names[i-1] || `Applicant ${i}`;
      tab.style.cssText = `padding:8px 16px;border-radius:8px;border:1.5px solid var(--border);background:${i===1?'var(--green)':'var(--white)'};color:${i===1?'white':'var(--text)'};font-family:Outfit,sans-serif;font-size:0.82rem;font-weight:600;cursor:pointer;`;
      tab.onclick = () => switchApplicant(i, n);
      tab.id = `atab-${i}`;
      tabsEl.appendChild(tab);
    }
    const form = document.createElement('div');
    form.id = `aform-${i}`;
    form.style.display = i===1?'block':'none';
    form.innerHTML = buildPersonalForm(i, names[i-1]||`Applicant ${i}`);
    formsEl.appendChild(form);
  }
}

function switchApplicant(idx, total) {
  for(let i=1;i<=total;i++){
    const f=document.getElementById(`aform-${i}`);
    const t=document.getElementById(`atab-${i}`);
    if(f) f.style.display=i===idx?'block':'none';
    if(t){ t.style.background=i===idx?'var(--green)':'var(--white)';t.style.color=i===idx?'white':'var(--text)'; }
  }
}

function buildPersonalForm(idx, label) {
  const isFirst = idx === 1;
  return `
  <div class="card">
    <div class="card-title"><span class="ctag">👤</span> ${label} — Personal Details</div>
    <div class="fgrid">
      <div class="fg"><label>Surname <span class="req">*</span></label><input type="text" placeholder="e.g. MENSAH" style="text-transform:uppercase;"/></div>
      <div class="fg"><label>First &amp; Middle Names <span class="req">*</span></label><input type="text" placeholder="e.g. KOFI ASANTE"/></div>
      <div class="fg"><label>Former / Maiden Name</label><input type="text" placeholder="If applicable"/></div>
      <div class="fg"><label>Sex <span class="req">*</span></label><select><option value="">—</option><option>Male</option><option>Female</option><option>Other</option></select></div>
      <div class="fg"><label>Date of Birth <span class="req">*</span></label><input type="date"/></div>
      <div class="fg"><label>Place of Birth <span class="req">*</span></label><input type="text" placeholder="City, Country"/></div>
      <div class="fg"><label>Region of Origin <span class="req">*</span></label><select><option value="">—</option>${ghanaRegions()}</select></div>
      <div class="fg"><label>Marital Status <span class="req">*</span></label><select><option value="">—</option><option>Single</option><option>Married</option><option>Divorced</option><option>Widowed</option><option>Separated</option></select></div>
      <div class="fg"><label>Religion</label><select><option value="">— Optional —</option><option>Christianity</option><option>Islam</option><option>Traditional</option><option>Other</option><option>Prefer not to say</option></select></div>
      <div class="fg"><label>Ghana Card (NIA) <span class="req">*</span></label><input type="text" placeholder="GHA-XXXXXXXXX-X" style="font-family:monospace;letter-spacing:0.06em;"/></div>
      ${isFirst ? `
      <div class="fg"><label>Mobile (Ghana) <span class="req">*</span></label><input type="tel" placeholder="+233 XX XXX XXXX"/></div>
      <div class="fg"><label>Email Address <span class="req">*</span></label><input type="email" placeholder="your@email.com"/></div>
      <div class="fg"><label>Confirm Email <span class="req">*</span></label><input type="email" placeholder="Repeat email"/></div>
      <div class="fg"><label>Alternate Phone</label><input type="tel" placeholder="+233 XX XXX XXXX"/></div>
      <div class="fg full"><label>Residential Address <span class="req">*</span></label><input type="text" placeholder="House No., Street, Area, City"/></div>
      <div class="fg"><label>Digital Address (GPS)</label><input type="text" placeholder="e.g. GA-144-1234"/></div>
      <div class="fg"><label>Region of Residence <span class="req">*</span></label><select><option value="">—</option>${ghanaRegions()}</select></div>
      ` : ''}
    </div>
  </div>`;
}

function ghanaRegions() {
  return ['Greater Accra','Ashanti','Western','Central','Eastern','Volta','Northern',
    'Upper East','Upper West','Brong-Ahafo','Oti','Ahafo','Bono East','North East',
    'Savannah','Western North'].map(r=>`<option>${r}</option>`).join('');
}

// ════════════════════════════════════
// STEP 5 — BACKGROUND QUESTIONS
// ════════════════════════════════════
function buildBgQuestions() {
  const el = document.getElementById('bgQuestions');
  if (!el) return;
  el.innerHTML = bgQs.map((q,i) => `
    <div class="bgq">
      <div class="bgq-text">${i+1}. ${q}</div>
      <div class="rpills">
        <label><input type="radio" name="bq${i}" value="yes" onchange="toggleBgD('bd${i}',true)"/> Yes</label>
        <label><input type="radio" name="bq${i}" value="no" checked onchange="toggleBgD('bd${i}',false)"/> No</label>
      </div>
      <div class="bgq-detail" id="bd${i}">
        <div class="fg" style="margin-top:8px;"><label>Please provide details</label><textarea rows="2" placeholder="Country, year, circumstances..."></textarea></div>
      </div>
    </div>`).join('');
}

function toggleBgD(id, show) {
  const el = document.getElementById(id);
  if (el) el.classList.toggle('show', show);
}

// ════════════════════════════════════
// STEP 6 — DYNAMIC DOCUMENT UPLOADS
// ════════════════════════════════════
function buildDocUploads() {
  const vtype = state.vtype || 'tourism';
  const docs = docRequirements[vtype] || docRequirements.tourism;
  const checklistEl = document.getElementById('docChecklist');
  const uploadsEl = document.getElementById('docUploads');
  if (!uploadsEl) return;
  if (checklistEl) {
    checklistEl.style.display = 'block';
    checklistEl.innerHTML = `<h4>📋 Required for ${vtype.charAt(0).toUpperCase()+vtype.slice(1)} Visa — ${countryNames[state.dest]||'Selected Country'}</h4><ul>${docs.map(d=>`<li>${d.icon} ${d.label} ${d.req?'<span style="color:var(--red);font-weight:700;font-size:0.68rem;">(REQUIRED)</span>':''}</li>`).join('')}</ul>`;
  }
  uploadsEl.innerHTML = docs.map(d => `
    <div>
      <label style="font-size:0.71rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;display:block;margin-bottom:6px;">${d.icon} ${d.label} ${d.req?'<span style="color:var(--red);">*</span>':''}</label>
      <div class="upzone" onclick="trigUp('fu-${d.id}')">
        <input type="file" id="fu-${d.id}" accept=".pdf,.jpg,.jpeg,.png" onchange="handleF(this,'ff-${d.id}')"/>
        <div class="upi">${d.icon}</div>
        <p><strong>Click to upload</strong> or drag &amp; drop — PDF · JPG · PNG — Max 5MB</p>
      </div>
      <div class="ufiles" id="ff-${d.id}"></div>
    </div>`).join('');

  const familyCard = document.getElementById('familyDocsCard');
  const familyUploads = document.getElementById('familyDocUploads');
  if (state.numApplicants > 1 && familyCard && familyUploads) {
    familyCard.style.display = 'block';
    let html = '';
    for (let i = 2; i <= state.numApplicants; i++) {
      html += `<div style="border-bottom:1px solid var(--border);padding-bottom:16px;margin-bottom:16px;"><div style="font-size:0.82rem;font-weight:700;color:var(--green2);margin-bottom:10px;">Applicant ${i}</div>`;
      ['Passport Biodata Page','Passport-Sized Photo','Ghana Card (NIA)'].forEach((l,j) => {
        html += `<div style="margin-bottom:12px;"><label style="font-size:0.71rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;display:block;margin-bottom:6px;">${l} <span style="color:var(--red);">*</span></label><div class="upzone" onclick="trigUp('fa${i}-${j}')"><input type="file" id="fa${i}-${j}" accept=".pdf,.jpg,.jpeg,.png" onchange="handleF(this,'fab${i}-${j}')"/><div class="upi">📄</div><p><strong>Click to upload</strong></p></div><div class="ufiles" id="fab${i}-${j}"></div></div>`;
      });
      html += '</div>';
    }
    familyUploads.innerHTML = html;
  } else if (familyCard) {
    familyCard.style.display = 'none';
  }
}

// ════════════════════════════════════
// STEP 7 — APPOINTMENT CALENDAR
// ════════════════════════════════════
function initCalendar() {
  const now = new Date();
  const nextMo = new Date(now);
  nextMo.setMonth(nextMo.getMonth()+1);
  state.calYear = nextMo.getFullYear();
  state.calMonth = nextMo.getMonth();
  renderCalendar();
}

function updateCentreDisplay() {
  const centre = document.getElementById('appCentre');
  const el = document.getElementById('centreDisplay');
  if (el && centre) el.textContent = centre.value || 'Not selected';
}

function prevMonth() {
  state.calMonth--;
  if (state.calMonth < 0) { state.calMonth=11; state.calYear--; }
  renderCalendar();
}

function nextMonth() {
  state.calMonth++;
  if (state.calMonth > 11) { state.calMonth=0; state.calYear++; }
  renderCalendar();
}

function renderCalendar() {
  const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
  const titleEl = document.getElementById('calTitle');
  const grid = document.getElementById('calGrid');
  if (!grid) return;
  if (titleEl) titleEl.textContent = `${months[state.calMonth]} ${state.calYear}`;
  const today = new Date();
  const minDate = new Date(); minDate.setDate(minDate.getDate()+10);
  const maxDate = new Date(); maxDate.setMonth(maxDate.getMonth()+3);
  const dayNames=['Su','Mo','Tu','We','Th','Fr','Sa'];
  let html = dayNames.map(d=>`<div class="cal-day-name">${d}</div>`).join('');
  const first = new Date(state.calYear, state.calMonth, 1).getDay();
  for(let i=0;i<first;i++) html+=`<div></div>`;
  const daysInMonth = new Date(state.calYear, state.calMonth+1, 0).getDate();
  const unavail = [3,7,12,19,24,28];
  for(let d=1;d<=daysInMonth;d++){
    const dt = new Date(state.calYear,state.calMonth,d);
    const isWeekend = dt.getDay()===0||dt.getDay()===6;
    const isPast = dt < minDate;
    const isFuture = dt > maxDate;
    const isUnavail = unavail.includes(d)||isWeekend;
    const isSel = state.selApptDate && dt.toDateString()===state.selApptDate.toDateString();
    let cls = 'cal-day';
    let onclick = '';
    if (isPast||isFuture) cls+=' past';
    else if (isUnavail) cls+=' unavail';
    else { cls+=' avail'; onclick=`onclick="selectDate(${d})"` }
    if (isSel) cls+=' sel';
    html+=`<div class="${cls}" ${onclick}>${d}</div>`;
  }
  grid.innerHTML = html;
}

function selectDate(day) {
  state.selApptDate = new Date(state.calYear,state.calMonth,day);
  state.selApptTime = null;
  renderCalendar();
  const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
  const labelEl = document.getElementById('selDateLabel');
  if (labelEl) labelEl.textContent = `${day} ${months[state.calMonth]} ${state.calYear}`;
  const slots=['08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30','13:00','13:30','14:00','14:30','15:00','15:30','16:00','16:30'];
  const full=[1,4,7,11];
  const slotsEl = document.getElementById('timeSlots');
  if (slotsEl) {
    slotsEl.innerHTML = slots.map((t,i)=>`
      <div class="tslot ${full.includes(i)?'full':'avail'}" ${!full.includes(i)?`onclick="selectTime('${t}')"`:''}>${t}${full.includes(i)?'<br><small>Full</small>':''}</div>
    `).join('');
  }
  const wrap = document.getElementById('timeSlotsWrap');
  if (wrap) wrap.style.display='block';
}

function selectTime(t) {
  state.selApptTime = t;
  document.querySelectorAll('.tslot.avail').forEach(el=>{
    el.classList.toggle('sel', el.textContent.startsWith(t));
  });
  const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
  const d = state.selApptDate;
  const apptStr = `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()} at ${t}`;
  const centre = document.getElementById('appCentre')?.value || '';
  const summEl = document.getElementById('apptSummary');
  if (summEl) summEl.textContent = `${apptStr} — ${centre}`;
  const confirmEl = document.getElementById('apptConfirm');
  if (confirmEl) confirmEl.classList.add('show');
  const rvAppt = document.getElementById('rv-appt');
  if (rvAppt) rvAppt.textContent = apptStr;
  const doneAppt = document.getElementById('doneAppt');
  if (doneAppt) doneAppt.textContent = apptStr;
  showNotif('success',`Appointment reserved: ${apptStr}`);
}

// ════════════════════════════════════
// STEP 8 — FEES & PAYMENT
// ════════════════════════════════════
function updateFees() {
  if (!state.dest || !state.vtype || !feeMap[state.dest]) return;
  const base = feeMap[state.dest][state.vtype];
  ['standard','express','priority'].forEach(t=>{
    const el = document.getElementById('fp-'+t);
    if(el) el.textContent = 'GHS '+Math.round(base*tierMult[t]).toLocaleString();
  });
}

function selFee(el, tier, days) {
  document.querySelectorAll('.fcard').forEach(c=>c.classList.remove('sel'));
  el.classList.add('sel');
  el.querySelector('input').checked = true;
  state.selTier = tier;
  state.selTierDays = days;
  recalcFee();
  const doneDays = document.getElementById('doneDays');
  if (doneDays) doneDays.textContent = days+' working days';
  const rvTier = document.getElementById('rv-tier');
  if (rvTier) rvTier.textContent = tier.charAt(0).toUpperCase()+tier.slice(1)+` (${days} working days)`;
}

function recalcFee() {
  if (!state.dest || !state.vtype || !state.selTier) return;
  const base = feeMap[state.dest][state.vtype] || 850;
  const visa = Math.round(base * tierMult[state.selTier]) * state.numApplicants;
  const svc = 95, bio = 120 * state.numApplicants, vfs = 55;
  const total = visa + svc + bio + vfs;
  state.totalFee = total;
  const setT = (id,v) => { const e=document.getElementById(id); if(e) e.textContent=v; };
  setT('fs-count', state.numApplicants>1?` (×${state.numApplicants})`:'');
  setT('fs-visa','GHS '+visa.toLocaleString());
  setT('fs-svc','GHS '+svc);
  setT('fs-bio','GHS '+bio.toLocaleString());
  setT('fs-vfs','GHS '+vfs);
  setT('fs-total','GHS '+total.toLocaleString());
  setT('bankAmt','GHS '+total.toLocaleString());
  setT('rv-total','GHS '+total.toLocaleString());
  const note = document.getElementById('multiApplicantNote');
  const noteText = document.getElementById('multiNoteText');
  if (note && noteText) {
    if (state.numApplicants > 1) {
      note.style.display='flex';
      noteText.textContent = `Fee applies to ${state.numApplicants} applicants. Visa fee × ${state.numApplicants} and biometric fee × ${state.numApplicants}.`;
    } else {
      note.style.display='none';
    }
  }
}

function selPay(el, method) {
  document.querySelectorAll('.pmeth').forEach(p=>p.classList.remove('active'));
  el.classList.add('active');
  state.selMethod = method;
  ['pf-card','pf-ghipss'].forEach(id=>{
    const e=document.getElementById(id);
    if(e) e.style.display='none';
  });
  document.getElementById('pf-momo')?.classList.remove('show');
  document.getElementById('pf-bank')?.classList.remove('show');
  if(method==='card'){ const e=document.getElementById('pf-card'); if(e) e.style.display='block'; }
  if(method==='momo') document.getElementById('pf-momo')?.classList.add('show');
  if(method==='bank') document.getElementById('pf-bank')?.classList.add('show');
  if(method==='ghipss'){ const e=document.getElementById('pf-ghipss'); if(e) e.style.display='block'; }
  const mn = {card:'Debit/Credit Card',momo:'Mobile Money (MoMo)',bank:'Bank Transfer',ghipss:'GhIPSS Instant Pay'};
  const rvM = document.getElementById('rv-method');
  if (rvM) rvM.textContent = mn[method]||'—';
}

function selMomo(btn) {
  document.querySelectorAll('.momo-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
}

function fmtCard(inp) {
  let v=inp.value.replace(/\D/g,'').substring(0,16);
  v=v.replace(/(.{4})/g,'$1 ').trim();
  inp.value=v;
  const el=document.getElementById('cvNum');
  if(el) el.textContent=v||'•••• •••• •••• ••••';
}

function fmtExp(inp) {
  let v=inp.value.replace(/\D/g,'');
  if(v.length>2) v=v.substring(0,2)+'/'+v.substring(2,4);
  inp.value=v;
  const el=document.getElementById('cvExp');
  if(el) el.textContent=v||'MM/YY';
}

function detectCard(inp) {
  const v=inp.value.replace(/\s/g,'');
  let net='—';
  if(/^4/.test(v)) net='Visa';
  else if(/^5[1-5]/.test(v)) net='Mastercard';
  else if(/^6/.test(v)) net='Verve';
  const el=document.getElementById('cvNet');
  if(el) el.textContent=net;
}

// ════════════════════════════════════
// STEP 9 — REVIEW
// ════════════════════════════════════
function buildReview() {
  const dest = document.getElementById('destCountry');
  const vtEl = document.querySelector('input[name="vtype"]:checked');
  const centre = document.getElementById('appCentre');
  const ppNum = document.getElementById('ppNum');
  const ppExpiry = document.getElementById('ppExpiry');
  const arrDate = document.getElementById('arrDate');
  const depDate = document.getElementById('depDate');
  const accommodation = document.getElementById('accommodation');
  const rows = [
    ['Destination', countryNames[dest?.value]||'—'],
    ['Visa Type', vtEl?vtEl.value.charAt(0).toUpperCase()+vtEl.value.slice(1):'—'],
    ['No. of Applicants', state.numApplicants],
    ['Application Centre', centre?.value||'—'],
    ['Passport Number', ppNum?.value?.toUpperCase()||'—'],
    ['Passport Expiry', ppExpiry?.value?new Date(ppExpiry.value).toLocaleDateString('en-GH',{day:'numeric',month:'long',year:'numeric'}):'—'],
    ['Arrival Date', arrDate?.value?new Date(arrDate.value).toLocaleDateString('en-GH',{day:'numeric',month:'long',year:'numeric'}):'—'],
    ['Departure Date', depDate?.value?new Date(depDate.value).toLocaleDateString('en-GH',{day:'numeric',month:'long',year:'numeric'}):'—'],
    ['Accommodation', accommodation?.value||'—'],
  ];
  const tbl = document.getElementById('reviewTable');
  if (tbl) tbl.innerHTML = rows.map(([k,v])=>`<tr><td>${k}</td><td>${v}</td></tr>`).join('');
  const rvCentre = document.getElementById('rv-centre');
  if (rvCentre) rvCentre.textContent = centre?.value||'—';
}

// ════════════════════════════════════
// SUBMIT
// ════════════════════════════════════
async function submitApp() {
  const d1=document.getElementById('d1')?.checked;
  const d2=document.getElementById('d2')?.checked;
  const d3=document.getElementById('d3')?.checked;
  const d4=document.getElementById('d4')?.checked;
  if(!d1||!d2||!d3||!d4){ showNotif('error','Please accept all declarations before submitting.'); return; }

  // Try to submit to Supabase if connected
  let ref = 'VZA-'+new Date().getFullYear()+'-GH-'+Math.floor(10000+Math.random()*90000);
  if (typeof submitToSupabase === 'function') {
    showNotif('success','Submitting your application...');
    const result = await submitToSupabase();
    if (result.success) {
      ref = result.ref;
      showNotif('success','🎉 Application saved to database!');
    } else {
      showNotif('warn','Submitted locally — database error: '+result.error);
    }
  }

  state.appRef = ref;
  const refEl = document.getElementById('refNum');
  if (refEl) refEl.textContent = ref;
  const bankRef = document.getElementById('bankRef');
  if (bankRef) bankRef.textContent = ref;
  const now = new Date();
  const dest = document.getElementById('destCountry')?.value;
  const vtEl = document.querySelector('input[name="vtype"]:checked');
  const refSub = document.getElementById('refSub');
  if (refSub) refSub.textContent = `Issued ${now.toLocaleDateString('en-GH',{day:'numeric',month:'long',year:'numeric'})} — ${countryNames[dest]||''} ${vtEl?vtEl.value.charAt(0).toUpperCase()+vtEl.value.slice(1):''} Visa`;

  document.getElementById('step9')?.classList.remove('active');
  document.querySelectorAll('.stab').forEach(t=>{t.classList.remove('active');t.classList.add('done');});
  document.getElementById('stepDone')?.classList.add('active');
  updateSidebar();
  window.scrollTo({top:0,behavior:'smooth'});
  window._trackerData = {
    ref, dest:countryNames[dest]||dest, vtype:vtEl?vtEl.value:'—',
    submitted:now.toLocaleDateString('en-GH',{day:'numeric',month:'long',year:'numeric'}),
    expected:(()=>{ const d=new Date(); d.setDate(d.getDate()+state.selTierDays*1.4); return d.toLocaleDateString('en-GH',{day:'numeric',month:'long',year:'numeric'}); })(),
  };
}

function resetAll() {
  document.getElementById('stepDone')?.classList.remove('active');
  document.querySelectorAll('.stab').forEach((t,i)=>{t.classList.remove('active','done');if(i===0)t.classList.add('active');});
  state.currentStep=1;
  document.getElementById('step1')?.classList.add('active');
  updateSidebar();
  window.scrollTo({top:0,behavior:'smooth'});
}

// ════════════════════════════════════
// STATUS TRACKER
// ════════════════════════════════════
function showPage(page) {
  document.querySelectorAll('.page-view').forEach(p=>p.classList.remove('active'));
  document.getElementById('page-'+(page==='tracker'?'tracker':'app'))?.classList.add('active');
  window.scrollTo({top:0,behavior:'smooth'});
  if(page==='tracker' && state.appRef) {
    const ti = document.getElementById('trackInput');
    if (ti) ti.value = state.appRef;
    trackApp();
  }
}

async function trackApp() {
  const input = document.getElementById('trackInput')?.value.trim();
  if(!input){ showNotif('warn','Please enter a reference number'); return; }
  const result = document.getElementById('trackerResult');
  const empty = document.getElementById('trackerEmpty');
  if (result) result.style.display='block';
  if (empty) empty.style.display='none';

  // Try live lookup from Supabase
  let td = window._trackerData;
  if (!td && typeof fetchStatus === 'function') {
    const data = await fetchStatus(input);
    if (data) {
      td = {
        ref: data.ref_number,
        dest: countryNames[data.dest_country]||data.dest_country,
        vtype: data.visa_type,
        submitted: new Date(data.submitted_at).toLocaleDateString('en-GH',{day:'numeric',month:'long',year:'numeric'}),
        expected: '—',
        status: data.status,
        history: data.status_history,
      };
    }
  }
  if (!td) td = { ref:input, dest:'—', vtype:'—', submitted:'—', expected:'—', status:'unknown' };

  const setT=(id,v)=>{ const e=document.getElementById(id); if(e) e.textContent=v; };
  setT('trRefNum',td.ref);
  setT('trDest',td.dest);
  setT('trType',td.vtype);
  setT('trSubmit',td.submitted);
  setT('trExpected',td.expected);
  setT('trStatus',td.status||'Under Review');

  const steps=[
    {label:'Application Submitted',desc:'Application and payment received.',date:td.submitted,status:'done'},
    {label:'Documents Verified',desc:'Documents reviewed for completeness.',date:'Completed',status:'done'},
    {label:'Biometric Appointment',desc:'Attend your scheduled appointment.',date:state.selApptDate?state.selApptDate.toLocaleDateString('en-GH'):'Scheduled',status:'active'},
    {label:'Embassy Review',desc:'Application forwarded to the embassy.',date:'Pending',status:'pending'},
    {label:'Decision Made',desc:'A decision has been reached.',date:'—',status:'pending'},
    {label:'Passport Ready for Collection',desc:'Passport ready at the application centre.',date:'—',status:'pending'},
  ];
  const stepsEl = document.getElementById('trackerSteps');
  if (stepsEl) {
    stepsEl.innerHTML = steps.map(s=>`
      <div class="ts-item ${s.status}">
        <div class="ts-dot">${s.status==='done'?'✓':s.status==='active'?'●':'○'}</div>
        <div class="ts-content">
          <h4>${s.label}</h4>
          <p>${s.desc}</p>
          ${s.date!=='—'?`<div class="ts-date">${s.date}</div>`:''}
        </div>
      </div>`).join('');
  }
}

// ════════════════════════════════════
// SAVE & RESUME
// ════════════════════════════════════
function showModal(id) { document.getElementById(id)?.classList.add('show'); }
function closeModal(id) { document.getElementById(id)?.classList.remove('show'); }

async function saveProgress() {
  const email = document.getElementById('saveEmail')?.value;
  if(!email||!email.includes('@')){ showNotif('error','Please enter a valid email'); return; }
  let code = 'SAVE-GH-'+Math.floor(10000+Math.random()*90000);
  if (typeof saveProgressToDB === 'function') {
    const dbRef = await saveProgressToDB();
    if (dbRef) code = dbRef;
  }
  closeModal('saveModal');
  showNotif('success',`✅ Save link sent to ${email}. Code: ${code}`);
}

function resumeProgress() {
  const code = document.getElementById('resumeCode')?.value.trim();
  if(!code){ showNotif('error','Please enter your reference code'); return; }
  closeModal('resumeModal');
  showNotif('success','Application resumed from Step 3');
  goTo(3);
}

// ════════════════════════════════════
// FAQ
// ════════════════════════════════════
function showFaq() { document.getElementById('faqOverlay')?.classList.add('show'); buildFaq(); }
function closeFaq() { document.getElementById('faqOverlay')?.classList.remove('show'); }

function buildFaq() {
  const data = faqData[state.lang] || faqData.en;
  const el = document.getElementById('faqList');
  if (!el) return;
  el.innerHTML = data.map((f,i)=>`
    <div class="faq-item">
      <div class="faq-q" onclick="toggleFaq(${i})">
        <span>${f.q}</span><span id="fqa-${i}">+</span>
      </div>
      <div class="faq-a" id="faqans-${i}">${f.a}</div>
    </div>`).join('');
}

function toggleFaq(i) {
  const a=document.getElementById('faqans-'+i);
  const icon=document.getElementById('fqa-'+i);
  if(!a||!icon) return;
  const open=a.classList.toggle('show');
  icon.textContent=open?'−':'+';
}

// ════════════════════════════════════
// LANGUAGE
// ════════════════════════════════════
function setLang(l, btn) {
  state.lang = l;
  document.querySelectorAll('.lang-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  const strings = langStrings[l] || langStrings.en;
  Object.entries(strings).forEach(([k,v])=>{
    const el=document.getElementById(k);
    if(el) el.textContent=v;
  });
  buildFaq();
  showNotif('success',l==='en'?'Language: English':l==='tw'?'Kasa: Twi':'Harshe: Hausa');
}

// ════════════════════════════════════
// CHAT WIDGET
// ════════════════════════════════════
let chatOpen = false;
function toggleChat() {
  chatOpen = !chatOpen;
  document.getElementById('chatBubble')?.classList.toggle('show', chatOpen);
}
function openWhatsApp() {
  window.open('https://wa.me/233302000000?text=Hello%2C%20I%20need%20help%20with%20my%20Ghana%20Visa%20application.','_blank');
}

// ════════════════════════════════════
// NOTIFICATIONS
// ════════════════════════════════════
function showNotif(type, message) {
  const area = document.getElementById('notifArea');
  if (!area) return;
  const el = document.createElement('div');
  el.className = `notif-item ${type==='error'?'error':type==='warn'?'warn':''}`;
  const icon = type==='error'?'❌':type==='warn'?'⚠️':'✅';
  el.innerHTML = `<span style="font-size:16px;">${icon}</span><div><strong>${type==='error'?'Error':type==='warn'?'Warning':'Success'}</strong><span style="display:block;margin-top:2px;">${message}</span></div>`;
  area.appendChild(el);
  setTimeout(()=>{ el.style.opacity='0'; el.style.transform='translateX(120%)'; el.style.transition='all 0.3s ease'; setTimeout(()=>el.remove(),300); }, 4000);
}

// ════════════════════════════════════
// UTILITIES
// ════════════════════════════════════
function trigUp(id){ document.getElementById(id)?.click(); }

function handleF(input, cid) {
  const c = document.getElementById(cid);
  if(!c) return;
  Array.from(input.files).forEach(f=>{
    const tag = document.createElement('div');
    tag.className = 'ftag';
    tag.innerHTML = `<span>📎</span><span>${f.name}</span><button onclick="this.parentElement.remove()" title="Remove">✕</button>`;
    c.appendChild(tag);
  });
  input.value = '';
}

function calcStay() {
  const a = document.getElementById('arrDate')?.value;
  const d = document.getElementById('depDate')?.value;
  const el = document.getElementById('stayDur');
  if(a && d && el){
    const diff = Math.round((new Date(d)-new Date(a))/(1000*60*60*24));
    el.value = diff>0 ? diff+' day'+(diff!==1?'s':'') : 'Invalid range';
  }
}

function copyT(t){
  navigator.clipboard.writeText(t)
    .then(()=>showNotif('success','Copied: '+t))
    .catch(()=>showNotif('warn','Copy failed — please copy manually'));
}

// ── INIT ──
document.addEventListener('DOMContentLoaded', ()=>{
  updateSidebar();
  const apptDate = document.getElementById('apptDate');
  if (apptDate) apptDate.min = new Date().toISOString().split('T')[0];
  // Show chat bubble after 3 seconds
  setTimeout(()=>{
    document.getElementById('chatBubble')?.classList.add('show');
    setTimeout(()=>document.getElementById('chatBubble')?.classList.remove('show'), 5000);
  }, 3000);
  console.log('✅ Visa 101 app.js loaded');
});
