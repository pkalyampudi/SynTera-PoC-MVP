// Application Data
const appData = {
    demographics_options: {
        age_ranges: ["18-24", "25-34", "35-44", "45-54", "55-64", "65+"],
        genders: ["Male", "Female", "LGBTQ", "Non-binary / Third Gender"],
        income_india: ["<3L", "3-6L", "6-12L", "12-18L", "18-24L", "24-30L", ">30L"],
        income_us: ["<$25K", "$25-49K", "$50-74K", "$75-99K", "$100-149K", "$150-199K", "$200K+"],
        education_india: ["Primary", "Secondary", "Graduate", "Postgraduate"],
        education_us: ["Less than High School", "High School/GED", "Some College", "Associate Degree", "Bachelor's", "Postgraduate"],
        occupations: ["Professionals", "Senior Executives", "Skilled Workers", "Unskilled Workers", "Farmers", "Homemaker", "Student", "Retired"]
    },
    psychographics_options: {
        lifestyle: ["Health-conscious", "Family-oriented", "Career-driven", "Luxury-seeking", "Eco-friendly", "Convenience-seeker", "Adventurous", "Traditional", "Tech-savvy"],
        values: ["Achievement", "Security", "Independence", "Altruism", "Tradition", "Innovation", "Status", "Equality", "Environmental"],
        personality: ["Openness", "Conscientiousness", "Extraversion", "Agreeableness", "Neuroticism"],
        interests: ["Sports & Fitness", "Travel", "Arts & Culture", "Technology", "Fashion", "Food & Cooking", "Finance", "Music", "Gaming", "Social Causes", "Parenting"],
        motivations: ["Achievement", "Belonging", "Self-expression", "Security", "Enjoyment", "Influence", "Impact"]
    },
    behavioral_options: {
        decision_making: ["Impulse purchase", "Considered purchase", "Peer-influenced", "Expert-dependent", "Brand-driven", "Emotional"],
        purchase_frequency: ["Daily", "Weekly", "Monthly", "Rarely"],
        purchase_channels: ["Online", "Offline retail", "D2C", "Modern Trade", "Subscription", "Informal channel"],
        price_sensitivity: ["Bargain-seeker", "Value-for-money", "Premium willing", "Price indifferent"]
    },
    pricing_tiers: [
        {
            name: "Free",
            price: "$0/month",
            features: ["5 personas", "Basic surveys", "Standard support"],
            cta: "Get Started"
        },
        {
            name: "Basic", 
            price: "$49/month",
            features: ["50 personas", "Advanced surveys", "Email support", "Export data"],
            cta: "Start Free Trial"
        },
        {
            name: "Pro",
            price: "$199/month", 
            features: ["Unlimited personas", "Advanced analytics", "API access", "Priority support"],
            cta: "Start Free Trial"
        },
        {
            name: "Enterprise",
            price: "$999/month",
            features: ["White-label", "Custom integrations", "Dedicated manager", "SLA"],
            cta: "Contact Sales"
        }
    ]
};

// Application State
let currentUser = null;
let currentStep = 1;
let personas = [];
let surveys = [];
let currentPersona = {};
let currentSurvey = {};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Initialize pricing grid
    renderPricingTiers();
    
    // Set up event listeners
    setupEventListeners();
    
    // Initialize form options
    initializeFormOptions();
    
    // Load sample data
    loadSampleData();
    
    // Show landing page by default
    showPage('landingPage');
}

function setupEventListeners() {
    // Navigation
    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn) loginBtn.addEventListener('click', () => showAuthModal('login'));

    const registerBtn = document.getElementById('registerBtn');
    if (registerBtn) registerBtn.addEventListener('click', () => showAuthModal('register'));

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', logout);

    const getStartedBtn = document.getElementById('getStartedBtn');
    if (getStartedBtn) getStartedBtn.addEventListener('click', () => showAuthModal('register'));

    const learnMoreBtn = document.getElementById('learnMoreBtn');
    if (learnMoreBtn) learnMoreBtn.addEventListener('click', () => {
        const problemEl = document.querySelector('.problem');
        if (problemEl && typeof problemEl.scrollIntoView === 'function') {
            problemEl.scrollIntoView({ behavior: 'smooth' });
        }
    });

    // Quick chat starter
    const askBtn = document.getElementById('askBtn');
    if (askBtn) askBtn.addEventListener('click', handleQuickQuestion);

    // Import personas CSV
    const importBtn = document.getElementById('importPersonasBtn');
    if (importBtn) importBtn.addEventListener('click', handleImportCsv);

    // Logo click navigation
    const navBrand = document.querySelector('.nav__brand');
    if (navBrand) navBrand.addEventListener('click', () => {
        if (currentUser) {
            showPage('dashboardPage');
        } else {
            showPage('landingPage');
        }
    });

    // Modal controls
    const closeAuthModal = document.getElementById('closeAuthModal');
    if (closeAuthModal) closeAuthModal.addEventListener('click', hideAuthModal);

    const showRegisterBtn = document.getElementById('showRegister');
    if (showRegisterBtn) showRegisterBtn.addEventListener('click', () => switchAuthForm('register'));

    const showLoginBtn = document.getElementById('showLogin');
    if (showLoginBtn) showLoginBtn.addEventListener('click', () => switchAuthForm('login'));

    // Auth forms
    const loginFormElement = document.getElementById('loginFormElement');
    if (loginFormElement) loginFormElement.addEventListener('submit', handleLogin);

    const registerFormElement = document.getElementById('registerFormElement');
    if (registerFormElement) registerFormElement.addEventListener('submit', handleRegister);

    // Dashboard navigation
    const createPersonaBtn = document.getElementById('createPersonaBtn');
    if (createPersonaBtn) createPersonaBtn.addEventListener('click', () => {
        resetPersonaBuilder();
        showPage('personaBuilderPage');
    });

    const createSurveyBtn = document.getElementById('createSurveyBtn');
    if (createSurveyBtn) createSurveyBtn.addEventListener('click', () => showPage('surveyBuilderPage'));
    
    // Persona builder navigation
    const backToDashboard = document.getElementById('backToDashboard');
    if (backToDashboard) backToDashboard.addEventListener('click', () => showPage('dashboardPage'));

    const nextStepBtn = document.getElementById('nextStep');
    if (nextStepBtn) nextStepBtn.addEventListener('click', nextStep);

    const prevStepBtn = document.getElementById('prevStep');
    if (prevStepBtn) prevStepBtn.addEventListener('click', prevStep);

    const savePersonaBtn = document.getElementById('savePersona');
    if (savePersonaBtn) savePersonaBtn.addEventListener('click', savePersona);

    // Progress step click navigation
    document.querySelectorAll('.progress-step').forEach((step, index) => {
        step.addEventListener('click', () => {
            const stepNumber = index + 1;
            if (stepNumber <= currentStep || validateStepsUpTo(stepNumber - 1)) {
                currentStep = stepNumber;
                updateStepDisplay();
            }
        });
    });

    // Survey builder navigation
    const backToDashboardFromSurvey = document.getElementById('backToDashboardFromSurvey');
    if (backToDashboardFromSurvey) backToDashboardFromSurvey.addEventListener('click', () => showPage('dashboardPage'));

    const addQuestionBtn = document.getElementById('addQuestion');
    if (addQuestionBtn) addQuestionBtn.addEventListener('click', addQuestion);

    const saveSurveyBtn = document.getElementById('saveSurvey');
    if (saveSurveyBtn) saveSurveyBtn.addEventListener('click', saveSurvey);

    // Survey results navigation
    const backToDashboardFromResults = document.getElementById('backToDashboardFromResults');
    if (backToDashboardFromResults) backToDashboardFromResults.addEventListener('click', () => showPage('dashboardPage'));

    const exportDataBtn = document.getElementById('exportData');
    if (exportDataBtn) exportDataBtn.addEventListener('click', exportData);

    const shareResultsBtn = document.getElementById('shareResults');
    if (shareResultsBtn) shareResultsBtn.addEventListener('click', shareResults);

    // Form validation and preview updates
    setupFormListeners();

    // Modal click outside to close
    const authModal = document.getElementById('authModal');
    if (authModal) {
        authModal.addEventListener('click', (e) => {
            if (e.target.id === 'authModal') hideAuthModal();
        });
    }
}

function handleImportCsv() {
    const fileInput = document.getElementById('personaCsvFile');
    const status = document.getElementById('importStatus');
    if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
        if (status) status.textContent = 'Please select a CSV file first.';
        return;
    }
    const file = fileInput.files[0];
    const reader = new FileReader();
    reader.onload = async function(e) {
        const text = e.target.result;
        // Send CSV to server for import
        try {
            const resp = await fetch('/api/personas/import', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'csv', data: text }) });
            const json = await resp.json();
            if (resp.ok) {
                if (status) status.textContent = `Imported ${json.imported} personas.`;
                // refresh persona list
                await loadPersonasFromDb();
            } else {
                if (status) status.textContent = `Import failed: ${json.error || 'unknown'}`;
            }
        } catch (err) {
            console.error('Import error', err);
            if (status) status.textContent = 'Import failed - see console for details.';
        }
    };
    reader.readAsText(file);
}

async function loadPersonasFromDb() {
    try {
        const resp = await fetch('/api/personas');
        const data = await resp.json();
        // map into personas array used by UI
        personas = (data || []).map(r => {
            try { return r.data || JSON.parse(r.raw_json || '{}'); } catch { return r; }
        });
        updateDashboard();
        renderPersonaGrid();
        // also populate SyntBot persona selector if panel exists
        try { populateSyntBotPersonaList(); } catch (e) { /* ignore */ }
    } catch (err) {
        console.error('Failed to load personas from DB', err);
    }
}

/* Chat UI helpers */
function handleQuickQuestion(e) {
    const input = document.getElementById('quickQuestion');
    if (!input || !input.value.trim()) {
        showMessage('Please enter a question to ask', 'error');
        return;
    }
    const question = input.value.trim();
    renderChatMessage('user', question);
    input.value = '';
    // ensure SyntBot panel exists and send message to LLM endpoint
    createSyntBotPanel();
    sendToSyntBot(question).catch(err => {
        console.error('SyntBot error', err);
        renderChatMessage('bot', 'Sorry, the assistant is unavailable right now.');
    });
}

function renderChatMessage(who, text, personas) {
    // Prefer rendering inside SyntBot panel if it exists
    const syntBody = document.getElementById('syntbotBody');
    let container = syntBody;
    let usingSynt = !!syntBody;

    // Fallback chatPanel for legacy usage
    if (!container) {
        let panel = document.getElementById('chatPanel');
        if (!panel) {
            panel = document.createElement('div');
            panel.id = 'chatPanel';
            panel.style = 'position:fixed;right:18px;bottom:18px;width:320px;max-height:60vh;overflow:auto;background:#fff;border:1px solid #e6eef8;border-radius:8px;padding:10px;box-shadow:0 6px 20px rgba(16,38,62,0.12);z-index:9999;';
            const header = document.createElement('div');
            header.style = 'font-weight:600;margin-bottom:8px;';
            header.textContent = 'Research Assistant';
            panel.appendChild(header);
            document.body.appendChild(panel);
        }
        container = panel;
    }

    const bubble = document.createElement('div');
    bubble.style = who === 'user' ? 'text-align:right;margin:6px 0;' : 'text-align:left;margin:6px 0;';
    const msg = document.createElement('div');
    msg.textContent = text;
    msg.style = who === 'user' ? 'display:inline-block;background:#1FB8CD;color:#fff;padding:8px 10px;border-radius:14px;' : 'display:inline-block;background:#f1f5fb;color:#0f2b44;padding:8px 10px;border-radius:14px;';
    bubble.appendChild(msg);
    container.appendChild(bubble);

    if (personas && Array.isArray(personas)) {
        const list = document.createElement('div');
        list.style = 'margin-top:6px;font-size:12px;color:#27475f;';
        list.textContent = 'Sample personas:';
        personas.forEach(p => {
            const li = document.createElement('div');
            li.style = 'padding:6px 8px;border-radius:6px;background:#fcfdff;margin-top:6px;border:1px solid #eef6ff;';
            li.textContent = p.name || JSON.stringify(p.data || {});
            list.appendChild(li);
        });
        container.appendChild(list);
    }

    // auto-scroll
    container.scrollTop = container.scrollHeight;

    // persist message into SyntBot history if SyntBot is used
    if (usingSynt) saveSyntBotMessage(who, text, personas);
}

function saveSyntBotMessage(who, text, personas) {
    try {
        const key = 'syntbot_history_v1';
        const raw = localStorage.getItem(key);
        const list = raw ? JSON.parse(raw) : [];
        list.push({ who, text, personas: personas || null, ts: Date.now() });
        // cap history to last 200 messages
        const capped = list.slice(-200);
        localStorage.setItem(key, JSON.stringify(capped));
    } catch (e) {
        // ignore storage errors
        console.error('Failed to save SyntBot history', e);
    }
}

function loadSyntBotHistory() {
    try {
        const key = 'syntbot_history_v1';
        const raw = localStorage.getItem(key);
        if (!raw) return [];
        return JSON.parse(raw);
    } catch (e) {
        console.error('Failed to load SyntBot history', e);
        return [];
    }
}

/* SyntBot panel: create on demand and wire send actions */
function createSyntBotPanel() {
    let panel = document.getElementById('syntbotPanel');
    if (panel) return panel;

    panel = document.createElement('div');
    panel.id = 'syntbotPanel';
    panel.style = 'position:fixed;right:18px;bottom:18px;width:360px;max-height:70vh;overflow:auto;background:#fff;border:1px solid #e6eef8;border-radius:8px;padding:0;box-shadow:0 6px 24px rgba(16,38,62,0.12);z-index:9999;display:flex;flex-direction:column;';

    const header = document.createElement('div');
    header.style = 'font-weight:700;padding:10px 12px;border-bottom:1px solid #f1f5fb;background:linear-gradient(90deg,#fbfdff,#f7fbff);display:flex;justify-content:space-between;align-items:center;';
    header.innerHTML = `<div style="display:flex;align-items:center;gap:8px;"><div style="width:36px;height:36px;border-radius:18px;background:#1FB8CD;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700">SB</div><div>SyntBot</div></div><button id="closeSyntBot" style="background:none;border:none;color:#0f2b44;cursor:pointer">✕</button>`;
    panel.appendChild(header);
    header.querySelector('#closeSyntBot').addEventListener('click', () => panel.remove());

    const body = document.createElement('div');
    body.id = 'syntbotBody';
    body.style = 'padding:10px;flex:1;overflow:auto;';
    panel.appendChild(body);

    // persona selector area
    const personaSelector = document.createElement('div');
    personaSelector.id = 'syntbotPersonaSelector';
    personaSelector.style = 'padding:8px;border-top:1px solid #f6f9fc;background:#fbfdff;font-size:13px;';
    personaSelector.innerHTML = '<div style="font-weight:600;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center;gap:8px;"><span>Run against personas</span><span style="font-size:12px;color:#6b8596">(numeric IDs only)</span></div>\
        <div style="display:flex;gap:6px;margin:6px 0;align-items:center;">\
            <select id="syntbotFilterCountry" style="flex:1;padding:6px;border:1px solid #e6eef8;border-radius:6px;font-size:12px"><option value="">All countries</option></select>\
            <select id="syntbotFilterAge" style="flex:1;padding:6px;border:1px solid #e6eef8;border-radius:6px;font-size:12px"><option value="">All ages</option></select>\
        </div>\
        <div style="display:flex;gap:6px;margin-bottom:6px;">\
            <button id="syntbotSelectAll" class="btn btn--sm btn--outline" style="font-size:12px;padding:4px 8px">Select all</button>\
            <button id="syntbotClear" class="btn btn--sm btn--outline" style="font-size:12px;padding:4px 8px">Clear</button>\
        </div>\
        <div id="syntbotPersonaList" style="max-height:120px;overflow:auto"></div>';
    panel.appendChild(personaSelector);

    // input area
    const inputBar = document.createElement('div');
    inputBar.style = 'display:flex;gap:8px;padding:8px;border-top:1px solid #eef6ff;background:#fff;align-items:center;';
    const input = document.createElement('input');
    input.id = 'syntbotInput';
    input.placeholder = 'Ask SyntBot... e.g. "I want to start an ice cream shop"';
    input.style = 'flex:1;padding:8px;border:1px solid #e6eef8;border-radius:6px;';
    inputBar.appendChild(input);
    const sendBtn = document.createElement('button');
    sendBtn.textContent = 'Send';
    sendBtn.id = 'syntbotSend';
    sendBtn.className = 'btn btn--primary';
    sendBtn.style = 'padding:8px 10px;border-radius:6px;';
    inputBar.appendChild(sendBtn);
    panel.appendChild(inputBar);

    sendBtn.addEventListener('click', () => {
        const val = input.value && input.value.trim();
        if (!val) return;
        renderChatMessage('user', val);
        input.value = '';
        sendToSyntBot(val).catch(err => {
            console.error('SyntBot send error', err);
            renderChatMessage('bot', 'Failed to reach SyntBot.');
        });
    });

    // allow enter to send
    input.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') {
            ev.preventDefault();
            sendBtn.click();
        }
    });

    document.body.appendChild(panel);

    // populate personas if we have them
    populateSyntBotPersonaList();

    // wire select all / clear and filters
    try {
        const selectAllBtn = document.getElementById('syntbotSelectAll');
        const clearBtn = document.getElementById('syntbotClear');
        const countryFilter = document.getElementById('syntbotFilterCountry');
        const ageFilter = document.getElementById('syntbotFilterAge');
        if (selectAllBtn) selectAllBtn.addEventListener('click', () => {
            document.querySelectorAll('#syntbotPersonaList input[type="checkbox"]').forEach(ch => { ch.checked = true; });
        });
        if (clearBtn) clearBtn.addEventListener('click', () => {
            document.querySelectorAll('#syntbotPersonaList input[type="checkbox"]').forEach(ch => { ch.checked = false; });
        });
        if (countryFilter) countryFilter.addEventListener('change', populateSyntBotPersonaList);
        if (ageFilter) ageFilter.addEventListener('change', populateSyntBotPersonaList);
        // populate filter options from personas
        populateSyntBotFilters();
    } catch (e) { /* ignore */ }

    // restore history
    try {
        const history = loadSyntBotHistory();
        if (history && history.length) {
            history.forEach(item => {
                renderChatMessage(item.who, item.text, item.personas || null);
            });
        }
    } catch (e) { /* ignore */ }

    return panel;
}

function populateSyntBotPersonaList() {
    const listContainer = document.getElementById('syntbotPersonaList');
    if (!listContainer) return;
    listContainer.innerHTML = '';
    if (!personas || personas.length === 0) {
        listContainer.innerHTML = '<div style="font-size:12px;color:#6b8596">No personas loaded</div>';
        return;
    }
    // apply filters
    const countryFilter = document.getElementById('syntbotFilterCountry');
    const ageFilter = document.getElementById('syntbotFilterAge');
    const countryVal = countryFilter ? countryFilter.value : '';
    const ageVal = ageFilter ? ageFilter.value : '';

    // only include personas that have numeric ids
    const numericPersonas = personas.map((p, idx) => ({ p, idx })).filter(({ p }) => {
        return p && p.id !== undefined && p.id !== null && Number.isFinite(Number(p.id));
    }).map(({ p, idx }) => ({ p, idx }));

    // filter by country/age if provided
    const filtered = numericPersonas.filter(({ p }) => {
        try {
            if (countryVal && p.demographics && p.demographics.country) {
                if ((p.demographics.country || '') !== countryVal) return false;
            }
            if (ageVal && p.demographics && p.demographics.age) {
                if ((p.demographics.age || '') !== ageVal) return false;
            }
            return true;
        } catch (e) { return true; }
    });

    if (filtered.length === 0) {
        listContainer.innerHTML = '<div style="font-size:12px;color:#6b8596">No personas match the filters</div>';
        return;
    }

    filtered.forEach(({ p, idx }, displayIndex) => {
        const id = `syntbot_persona_${p.id}`;
        const wrapper = document.createElement('label');
        wrapper.style = 'display:flex;align-items:center;gap:8px;padding:4px 0;';
        const valueAttr = String(p.id);
        wrapper.innerHTML = `<input type="checkbox" id="${id}" value="${valueAttr}"> <span style="font-size:13px">${p.name || (p.demographics && p.demographics.age) || ('Persona ' + (displayIndex+1))}</span>`;
        listContainer.appendChild(wrapper);
        // auto-select top-3 visible personas
        try {
            const chk = wrapper.querySelector('input');
            if (chk && displayIndex < 3) chk.checked = true;
        } catch (e) { /* ignore */ }
    });
}

function populateSyntBotFilters() {
    try {
        const countryFilter = document.getElementById('syntbotFilterCountry');
        const ageFilter = document.getElementById('syntbotFilterAge');
        if (!countryFilter || !ageFilter) return;
        // collect unique countries and ages from numeric personas
        const countries = new Set();
        const ages = new Set();
        personas.forEach(p => {
            if (p && p.id !== undefined && Number.isFinite(Number(p.id))) {
                if (p.demographics && p.demographics.country) countries.add(p.demographics.country);
                if (p.demographics && p.demographics.age) ages.add(p.demographics.age);
            }
        });
        // reset
        const curC = countryFilter.value;
        const curA = ageFilter.value;
        countryFilter.innerHTML = '<option value="">All countries</option>';
        ageFilter.innerHTML = '<option value="">All ages</option>';
        Array.from(countries).sort().forEach(c => {
            const opt = document.createElement('option'); opt.value = c; opt.textContent = c; countryFilter.appendChild(opt);
        });
        Array.from(ages).sort().forEach(a => {
            const opt = document.createElement('option'); opt.value = a; opt.textContent = a; ageFilter.appendChild(opt);
        });
        if (curC) countryFilter.value = curC;
        if (curA) ageFilter.value = curA;
    } catch (e) { /* ignore */ }
}

async function sendToSyntBot(message) {
    // collect selected persona ids
    const rawSelected = Array.from(document.querySelectorAll('#syntbotPersonaList input[type="checkbox"]:checked')).map(ch => ch.value);
    // only include strictly numeric ids
    const selected = rawSelected.map(v => Number(v)).filter(n => Number.isFinite(n));
    const payload = { message };
    if (selected.length) payload.persona_ids = selected;

    // show typing indicator (also disables input/send)
    showSyntBotTyping(true);

    const resp = await fetch('/api/llm-chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (!resp.ok) {
        const txt = await resp.text();
        showSyntBotTyping(false);
        throw new Error(`SyntBot server error ${resp.status}: ${txt}`);
    }
    const json = await resp.json();
    if (json && json.replies && Array.isArray(json.replies)) {
        json.replies.forEach(r => renderChatMessage('bot', r.text, r.personas));
    } else if (json && json.text) {
        renderChatMessage('bot', json.text);
    } else {
        renderChatMessage('bot', 'SyntBot did not return a usable reply.');
    }
    showSyntBotTyping(false);
}

function showSyntBotTyping(show) {
    const body = document.getElementById('syntbotBody');
    if (!body) return;
    const existing = document.getElementById('syntbotTyping');
    const input = document.getElementById('syntbotInput');
    const send = document.getElementById('syntbotSend');
    if (show) {
        if (existing) return;
        const el = document.createElement('div');
        el.id = 'syntbotTyping';
        el.style = 'display:flex;align-items:center;gap:8px;padding:6px 0;';
        // small CSS spinner (SVG)
        el.innerHTML = `<svg width="18" height="18" viewBox="0 0 50 50" xmlns="http://www.w3.org/2000/svg"><circle cx="25" cy="25" r="20" stroke="#1FB8CD" stroke-width="5" stroke-linecap="round" fill="none" stroke-dasharray="31.4 31.4"><animateTransform attributeName="transform" type="rotate" values="0 25 25;360 25 25" dur="0.9s" repeatCount="indefinite"/></circle></svg><div style="font-size:13px;color:#6b8596;">SyntBot is typing...</div>`;
        body.appendChild(el);
        body.scrollTop = body.scrollHeight;
        if (input) input.disabled = true;
        if (send) send.disabled = true;
    } else {
        if (existing) existing.remove();
        if (input) input.disabled = false;
        if (send) send.disabled = false;
    }
}

function setupFormListeners() {
    // Demographics form listeners
    const demographicsInputs = ['personaName', 'ageRange', 'gender', 'country', 'income', 'education', 'occupation'];
    demographicsInputs.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('change', updatePersonaPreview);
            element.addEventListener('input', updatePersonaPreview);
        }
    });

    // Country-specific income/education updates
    document.getElementById('country').addEventListener('change', updateCountrySpecificOptions);
}

function renderPricingTiers() {
    const pricingGrid = document.getElementById('pricingGrid');
    pricingGrid.innerHTML = '';

    appData.pricing_tiers.forEach((tier, index) => {
        const tierCard = document.createElement('div');
        tierCard.className = `pricing-card ${index === 1 ? 'pricing-card--featured' : ''}`;
        
        tierCard.innerHTML = `
            <h3 class="pricing-card__name">${tier.name}</h3>
            <div class="pricing-card__price">${tier.price}</div>
            <ul class="pricing-card__features">
                ${tier.features.map(feature => `<li>${feature}</li>`).join('')}
            </ul>
            <button class="btn ${index === 1 ? 'btn--primary' : 'btn--outline'} btn--full-width">${tier.cta}</button>
        `;
        
        pricingGrid.appendChild(tierCard);
    });
}

function showAuthModal(type) {
    document.getElementById('authModal').classList.remove('hidden');
    switchAuthForm(type);
}

function hideAuthModal() {
    document.getElementById('authModal').classList.add('hidden');
}

function switchAuthForm(type) {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    if (type === 'login') {
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
    } else {
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
    }
}

function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    if (validateLogin(email, password)) {
        currentUser = {
            email: email,
            name: email.split('@')[0] // Extract name from email
        };
        
        hideAuthModal();
        showUserInterface();
        showPage('dashboardPage');
        updateDashboard();
        showMessage('Login successful!', 'success');
    }
}

function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const company = document.getElementById('registerCompany').value;
    
    if (validateRegistration(name, email, password)) {
        currentUser = {
            name: name,
            email: email,
            company: company
        };
        
        hideAuthModal();
        showUserInterface();
        showPage('dashboardPage');
        updateDashboard();
        showMessage('Registration successful!', 'success');
    }
}

function validateLogin(email, password) {
    if (!email || !password) {
        showMessage('Please fill in all fields', 'error');
        return false;
    }
    if (!isValidEmail(email)) {
        showMessage('Please enter a valid email address', 'error');
        return false;
    }
    return true;
}

function validateRegistration(name, email, password) {
    if (!name || !email || !password) {
        showMessage('Please fill in all required fields', 'error');
        return false;
    }
    if (!isValidEmail(email)) {
        showMessage('Please enter a valid email address', 'error');
        return false;
    }
    if (password.length < 6) {
        showMessage('Password must be at least 6 characters long', 'error');
        return false;
    }
    return true;
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function logout() {
    currentUser = null;
    showGuestInterface();
    showPage('landingPage');
    showMessage('Logged out successfully', 'success');
}

function showUserInterface() {
    document.getElementById('userNav').classList.remove('hidden');
    document.querySelector('.nav__menu').classList.add('hidden');
    document.getElementById('userName').textContent = `Welcome, ${currentUser.name}`;
}

function showGuestInterface() {
    document.getElementById('userNav').classList.add('hidden');
    document.querySelector('.nav__menu').classList.remove('hidden');
}

function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.add('hidden');
    });
    document.getElementById(pageId).classList.remove('hidden');
    
    // Scroll to top when changing pages
    window.scrollTo(0, 0);
}

function initializeFormOptions() {
    // Populate age ranges
    const ageSelect = document.getElementById('ageRange');
    appData.demographics_options.age_ranges.forEach(age => {
        const option = document.createElement('option');
        option.value = age;
        option.textContent = age;
        ageSelect.appendChild(option);
    });

    // Populate genders
    const genderSelect = document.getElementById('gender');
    appData.demographics_options.genders.forEach(gender => {
        const option = document.createElement('option');
        option.value = gender;
        option.textContent = gender;
        genderSelect.appendChild(option);
    });

    // Populate occupations
    const occupationSelect = document.getElementById('occupation');
    appData.demographics_options.occupations.forEach(occupation => {
        const option = document.createElement('option');
        option.value = occupation;
        option.textContent = occupation;
        occupationSelect.appendChild(option);
    });

    // Populate psychographic options
    populateCheckboxGroup('lifestyleOptions', appData.psychographics_options.lifestyle);
    populateCheckboxGroup('valuesOptions', appData.psychographics_options.values);
    populateCheckboxGroup('personalityOptions', appData.psychographics_options.personality);
    populateCheckboxGroup('interestsOptions', appData.psychographics_options.interests);
    populateCheckboxGroup('motivationsOptions', appData.psychographics_options.motivations);

    // Populate behavioral options
    populateCheckboxGroup('decisionMakingOptions', appData.behavioral_options.decision_making);
    populateCheckboxGroup('purchaseFrequencyOptions', appData.behavioral_options.purchase_frequency);
    populateCheckboxGroup('purchaseChannelsOptions', appData.behavioral_options.purchase_channels);
    populateCheckboxGroup('priceSensitivityOptions', appData.behavioral_options.price_sensitivity);
}

function populateCheckboxGroup(containerId, options) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = '';
    options.forEach(option => {
        const label = document.createElement('label');
        label.innerHTML = `
            <input type="checkbox" value="${option}"> ${option}
        `;
        container.appendChild(label);
        
        // Add event listener for preview update
        label.querySelector('input').addEventListener('change', updatePersonaPreview);
    });
}

function updateCountrySpecificOptions() {
    const country = document.getElementById('country').value;
    const incomeSelect = document.getElementById('income');
    const educationSelect = document.getElementById('education');
    
    // Clear existing options
    incomeSelect.innerHTML = '<option value="">Select income range</option>';
    educationSelect.innerHTML = '<option value="">Select education</option>';
    
    // Populate income options based on country
    let incomeOptions = [];
    let educationOptions = [];
    
    if (country === 'India') {
        incomeOptions = appData.demographics_options.income_india;
        educationOptions = appData.demographics_options.education_india;
    } else if (country === 'United States') {
        incomeOptions = appData.demographics_options.income_us;
        educationOptions = appData.demographics_options.education_us;
    } else {
        incomeOptions = appData.demographics_options.income_us; // Default to US
        educationOptions = appData.demographics_options.education_us;
    }
    
    incomeOptions.forEach(income => {
        const option = document.createElement('option');
        option.value = income;
        option.textContent = income;
        incomeSelect.appendChild(option);
    });
    
    educationOptions.forEach(education => {
        const option = document.createElement('option');
        option.value = education;
        option.textContent = education;
        educationSelect.appendChild(option);
    });
    
    updatePersonaPreview();
}

function resetPersonaBuilder() {
    currentStep = 1;
    currentPersona = {};
    
    // Clear all form fields
    document.querySelectorAll('#personaBuilderPage input, #personaBuilderPage select, #personaBuilderPage textarea').forEach(element => {
        if (element.type === 'checkbox') {
            element.checked = false;
        } else {
            element.value = '';
        }
    });
    
    updateStepDisplay();
    updatePersonaPreview();
}

function nextStep() {
    if (validateCurrentStep()) {
        if (currentStep < 4) {
            currentStep++;
            updateStepDisplay();
        }
    }
}

function prevStep() {
    if (currentStep > 1) {
        currentStep--;
        updateStepDisplay();
    }
}

function updateStepDisplay() {
    // Update progress indicators
    document.querySelectorAll('.progress-step').forEach((step, index) => {
        if (index + 1 === currentStep) {
            step.classList.add('active');
        } else {
            step.classList.remove('active');
        }
    });
    
    // Show current step form
    document.querySelectorAll('.form-step').forEach((step, index) => {
        if (index + 1 === currentStep) {
            step.classList.add('active');
        } else {
            step.classList.remove('active');
        }
    });
    
    // Update buttons
    const prevBtn = document.getElementById('prevStep');
    const nextBtn = document.getElementById('nextStep');
    const saveBtn = document.getElementById('savePersona');
    
    prevBtn.disabled = currentStep === 1;
    
    if (currentStep === 4) {
        nextBtn.classList.add('hidden');
        saveBtn.classList.remove('hidden');
    } else {
        nextBtn.classList.remove('hidden');
        saveBtn.classList.add('hidden');
    }
}

function validateCurrentStep() {
    if (currentStep === 1) {
        const requiredFields = ['personaName', 'ageRange', 'gender', 'country', 'income', 'education', 'occupation'];
        for (let field of requiredFields) {
            const element = document.getElementById(field);
            if (!element || !element.value.trim()) {
                showMessage(`Please fill in the ${field.replace(/([A-Z])/g, ' $1').toLowerCase().replace('persona ', '')} field`, 'error');
                return false;
            }
        }
    }
    return true;
}

function validateStepsUpTo(stepNumber) {
    const currentStepBackup = currentStep;
    for (let i = 1; i <= stepNumber; i++) {
        currentStep = i;
        if (!validateCurrentStep()) {
            currentStep = currentStepBackup;
            return false;
        }
    }
    currentStep = currentStepBackup;
    return true;
}

function updatePersonaPreview() {
    const preview = {
        name: document.getElementById('personaName').value || 'Persona Name',
        demographics: buildDemographicsPreview(),
        traits: buildTraitsPreview(),
        behavior: buildBehaviorPreview()
    };
    
    document.getElementById('previewName').textContent = preview.name;
    document.getElementById('previewDemographics').textContent = preview.demographics || 'Complete the form to see preview';
    document.getElementById('previewTraits').textContent = preview.traits || '-';
    document.getElementById('previewBehavior').textContent = preview.behavior || '-';
}

function buildDemographicsPreview() {
    const age = document.getElementById('ageRange').value;
    const gender = document.getElementById('gender').value;
    const country = document.getElementById('country').value;
    const income = document.getElementById('income').value;
    const education = document.getElementById('education').value;
    const occupation = document.getElementById('occupation').value;
    
    const parts = [];
    if (age) parts.push(`${age} years old`);
    if (gender) parts.push(gender.toLowerCase());
    if (country) parts.push(`from ${country}`);
    if (income) parts.push(`income ${income}`);
    if (education) parts.push(`${education.toLowerCase()} education`);
    if (occupation) parts.push(occupation.toLowerCase());
    
    return parts.join(', ');
}

function buildTraitsPreview() {
    const traits = [];
    
    // Get checked lifestyle options
    document.querySelectorAll('#lifestyleOptions input:checked').forEach(input => {
        traits.push(input.value);
    });
    
    // Get checked values
    document.querySelectorAll('#valuesOptions input:checked').forEach(input => {
        traits.push(input.value);
    });
    
    // Get checked interests
    document.querySelectorAll('#interestsOptions input:checked').forEach(input => {
        traits.push(input.value);
    });
    
    return traits.slice(0, 5).join(', ') + (traits.length > 5 ? '...' : '');
}

function buildBehaviorPreview() {
    const behaviors = [];
    
    // Get behavioral traits
    document.querySelectorAll('#decisionMakingOptions input:checked').forEach(input => {
        behaviors.push(input.value);
    });
    
    document.querySelectorAll('#priceSensitivityOptions input:checked').forEach(input => {
        behaviors.push(input.value);
    });
    
    document.querySelectorAll('#purchaseChannelsOptions input:checked').forEach(input => {
        behaviors.push(input.value);
    });
    
    return behaviors.slice(0, 3).join(', ') + (behaviors.length > 3 ? '...' : '');
}

async function savePersona() {
    if (!validateCurrentStep()) return;

    const personaData = collectPersonaData();

    // Prepare payload (omit client-side id/created_at so server can assign)
    const { id, created_at, ...payload } = personaData;

    try {
        const resp = await fetch('/api/personas', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!resp.ok) {
            const text = await resp.text();
            throw new Error(`Server responded ${resp.status}: ${text}`);
        }

        const saved = await resp.json();
        // Add returned persona (with server-assigned id/created_at) to local state
        personas.push(saved);
        showMessage('Persona saved to server successfully!', 'success');
    } catch (err) {
        // Fallback: save locally and inform the user
        console.error('Failed to save persona to server:', err);
        personas.push(personaData);
        showMessage('Persona saved locally but failed to persist to server', 'warning');
    }

    // Reset form and go back to dashboard
    resetPersonaBuilder();
    showPage('dashboardPage');
    updateDashboard();
}

function collectPersonaData() {
    const data = {
        id: Date.now(),
        name: document.getElementById('personaName').value,
        demographics: {
            age: document.getElementById('ageRange').value,
            gender: document.getElementById('gender').value,
            country: document.getElementById('country').value,
            income: document.getElementById('income').value,
            education: document.getElementById('education').value,
            occupation: document.getElementById('occupation').value
        },
        psychographics: {
            lifestyle: getCheckedValues('#lifestyleOptions input:checked'),
            values: getCheckedValues('#valuesOptions input:checked'),
            personality: getCheckedValues('#personalityOptions input:checked'),
            interests: getCheckedValues('#interestsOptions input:checked'),
            motivations: getCheckedValues('#motivationsOptions input:checked')
        },
        behavioral: {
            decision_making: getCheckedValues('#decisionMakingOptions input:checked'),
            purchase_frequency: getCheckedValues('#purchaseFrequencyOptions input:checked'),
            purchase_channels: getCheckedValues('#purchaseChannelsOptions input:checked'),
            price_sensitivity: getCheckedValues('#priceSensitivityOptions input:checked')
        },
        other: {
            communication_style: document.getElementById('communicationStyle').value,
            social_networks: getCheckedValues('#step4 input[type="checkbox"]:checked'),
            additional_notes: document.getElementById('additionalNotes').value
        },
        created_at: new Date()
    };
    
    return data;
}

function getCheckedValues(selector) {
    return Array.from(document.querySelectorAll(selector)).map(input => input.value);
}

function loadSampleData() {
    // Add sample personas
    personas.push({
        id: 1,
        name: "Tech-Savvy Professional",
        demographics: {
            age: "25-34",
            gender: "Male",
            country: "United States",
            income: "$75-99K",
            education: "Bachelor's",
            occupation: "Professionals"
        },
        description: "Urban male, 25-34, high income, graduate",
        traits: "Career-driven, tech-savvy, convenience-seeker",
        behavior: "Online shopper, premium willing, considered purchase",
        created_at: new Date()
    });
    
    personas.push({
        id: 2,
        name: "Health-Conscious Mother",
        demographics: {
            age: "35-44",
            gender: "Female",
            country: "United States",
            income: "$50-74K",
            education: "Bachelor's",
            occupation: "Homemaker"
        },
        description: "Suburban female, 35-44, middle income, homemaker",
        traits: "Family-oriented, health-conscious, traditional",
        behavior: "Offline retail, value-for-money, peer-influenced",
        created_at: new Date()
    });
    
    // Add sample surveys
    surveys.push({
        id: 1,
        title: "Product Launch Feedback",
        description: "Gather feedback on our new product features",
        status: "Active",
        responses: 145,
        created_at: new Date()
    });
    
    surveys.push({
        id: 2,
        title: "Brand Perception Study",
        description: "Understanding customer perception of our brand",
        status: "Completed",
        responses: 89,
        created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // 7 days ago
    });
}

function updateDashboard() {
    // Update statistics
    document.getElementById('totalPersonas').textContent = personas.length;
    document.getElementById('activeSurveys').textContent = surveys.filter(s => s.status === 'Active').length;
    document.getElementById('totalResponses').textContent = surveys.reduce((total, survey) => total + survey.responses, 0);
    document.getElementById('monthlyInsights').textContent = '12';
    
    // Update persona grid
    renderPersonaGrid();
    
    // Update survey list
    renderSurveyList();
}

function renderPersonaGrid() {
    const grid = document.getElementById('personaGrid');
    grid.innerHTML = '';
    
    personas.forEach(persona => {
        const card = document.createElement('div');
        card.className = 'persona-card';
        card.innerHTML = `
            <div class="persona-card__header">
                <h4 class="persona-card__name">${persona.name}</h4>
                <div class="persona-card__actions">
                    <button class="btn btn--sm btn--outline" onclick="editPersona(${persona.id})">Edit</button>
                    <button class="btn btn--sm btn--outline" onclick="deletePersona(${persona.id})">Delete</button>
                </div>
            </div>
            <p class="persona-card__description">
                ${persona.description || buildPersonaDescription(persona)}
            </p>
        `;
        grid.appendChild(card);
    });
    
    if (personas.length === 0) {
        grid.innerHTML = '<p class="text-center">No personas created yet. <button class="btn btn--primary" onclick="showPage(\'personaBuilderPage\')">Create your first persona</button></p>';
    }
}

function buildPersonaDescription(persona) {
    const demo = persona.demographics;
    return `${demo.age} ${demo.gender.toLowerCase()}, ${demo.income}, ${demo.occupation.toLowerCase()}`;
}

function renderSurveyList() {
    const list = document.getElementById('surveyList');
    list.innerHTML = '';
    
    surveys.forEach(survey => {
        const item = document.createElement('div');
        item.className = 'survey-item';
        item.innerHTML = `
            <div class="survey-item__info">
                <h4>${survey.title}</h4>
                <p>${survey.description} • ${survey.responses} responses • ${survey.status}</p>
            </div>
            <div class="survey-item__actions">
                <button class="btn btn--sm btn--primary" onclick="viewSurveyResults(${survey.id})">View Results</button>
                <button class="btn btn--sm btn--outline" onclick="editSurvey(${survey.id})">Edit</button>
            </div>
        `;
        list.appendChild(item);
    });
    
    if (surveys.length === 0) {
        list.innerHTML = '<p class="text-center">No surveys created yet. <button class="btn btn--primary" onclick="showPage(\'surveyBuilderPage\')">Create your first survey</button></p>';
    }
}

function addQuestion() {
    const questionsList = document.getElementById('questionsList');
    const questionCount = questionsList.children.length + 1;
    
    const questionDiv = document.createElement('div');
    questionDiv.className = 'question-item';
    questionDiv.innerHTML = `
        <div class="question-header">
            <h4>Question ${questionCount}</h4>
            <button class="btn btn--sm btn--outline" onclick="this.parentElement.parentElement.remove()">Remove</button>
        </div>
        <div class="form-group">
            <label class="form-label">Question Text</label>
            <input type="text" class="form-control" placeholder="Enter your question">
        </div>
        <div class="form-group">
            <label class="form-label">Question Type</label>
            <select class="form-control">
                <option value="multiple-choice">Multiple Choice</option>
                <option value="rating">Rating Scale</option>
                <option value="text">Text Response</option>
                <option value="yes-no">Yes/No</option>
            </select>
        </div>
    `;
    
    questionsList.appendChild(questionDiv);
}

async function saveSurvey() {
    const title = document.getElementById('surveyTitle').value;
    const description = document.getElementById('surveyDescription').value;

    if (!title.trim()) {
        showMessage('Please enter a survey title', 'error');
        return;
    }

    const surveyPayload = {
        title: title,
        description: description,
        status: 'Active',
        responses: Math.floor(Math.random() * 100) + 20 // Mock responses
    };

    try {
        const resp = await fetch('/api/surveys', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(surveyPayload)
        });

        if (!resp.ok) {
            const text = await resp.text();
            throw new Error(`Server responded ${resp.status}: ${text}`);
        }

        const saved = await resp.json();
        surveys.push(saved);
        showMessage('Survey saved to server successfully!', 'success');
    } catch (err) {
        console.error('Failed to save survey to server:', err);
        // Fallback: keep local copy
        const fallback = { id: Date.now(), ...surveyPayload, created_at: new Date() };
        surveys.push(fallback);
        showMessage('Survey saved locally but failed to persist to server', 'warning');
    }

    // Clear form
    document.getElementById('surveyTitle').value = '';
    document.getElementById('surveyDescription').value = '';
    document.getElementById('questionsList').innerHTML = '';

    showPage('dashboardPage');
    updateDashboard();
}

function viewSurveyResults(surveyId) {
    const survey = surveys.find(s => s.id === surveyId);
    if (!survey) return;
    
    document.getElementById('surveyResultsTitle').textContent = survey.title;
    document.getElementById('surveyResponses').textContent = survey.responses;
    
    showPage('surveyResultsPage');
    
    // Initialize charts
    setTimeout(() => {
        initializeResultCharts();
    }, 100);
}

function initializeResultCharts() {
    if (typeof Chart === 'undefined') {
        // Chart.js not loaded; skip chart initialization
        console.warn('Chart.js not found - skipping result chart initialization');
        return;
    }

    // Response Distribution Chart
    try {
        const responseCanvas = document.getElementById('responseChart');
        if (responseCanvas) {
            const ctx = responseCanvas.getContext ? responseCanvas.getContext('2d') : responseCanvas;
            new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: ['Positive', 'Neutral', 'Negative'],
                    datasets: [{
                        data: [65, 25, 10],
                        backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C']
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom'
                        }
                    }
                }
            });
        }
    } catch (err) {
        console.error('Failed to initialize responseChart:', err);
    }

    // Persona Breakdown Chart
    try {
        const personaCanvas = document.getElementById('personaChart');
        if (personaCanvas) {
            const ctx = personaCanvas.getContext ? personaCanvas.getContext('2d') : personaCanvas;
            new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: ['Tech Professional', 'Health-Conscious', 'Budget Shopper', 'Luxury Seeker'],
                    datasets: [{
                        label: 'Responses',
                        data: [45, 38, 32, 28],
                        backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5']
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
        }
    } catch (err) {
        console.error('Failed to initialize personaChart:', err);
    }
}

function exportData() {
    const data = {
        personas: personas,
        surveys: surveys,
        exported_at: new Date()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = 'synthetic-people-data.json';
    link.click();
    
    showMessage('Data exported successfully!', 'success');
}

function shareResults() {
    const url = window.location.href;
    if (navigator.share) {
        navigator.share({
            title: 'Survey Results - Synthetic-People.ai',
            url: url
        });
    } else {
        navigator.clipboard.writeText(url).then(() => {
            showMessage('Results URL copied to clipboard!', 'success');
        });
    }
}

function editPersona(personaId) {
    showMessage('Edit functionality coming soon!', 'info');
}

function deletePersona(personaId) {
    if (confirm('Are you sure you want to delete this persona?')) {
        personas = personas.filter(p => p.id !== personaId);
        updateDashboard();
        showMessage('Persona deleted successfully!', 'success');
    }
}

function editSurvey(surveyId) {
    showMessage('Edit functionality coming soon!', 'info');
}

function showMessage(message, type) {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.message');
    existingMessages.forEach(msg => msg.remove());
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message message--${type}`;
    messageDiv.textContent = message;
    
    // Insert at the top of the current page
    const currentPage = document.querySelector('.page:not(.hidden)');
    const container = currentPage.querySelector('.container');
    if (container) {
        container.insertBefore(messageDiv, container.firstChild);
    }
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        messageDiv.remove();
    }, 5000);
}

// Global functions for onclick handlers
window.editPersona = editPersona;
window.deletePersona = deletePersona;
window.editSurvey = editSurvey;
window.viewSurveyResults = viewSurveyResults;
window.showPage = showPage;