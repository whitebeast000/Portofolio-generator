/* ═══════════════════════════════════════════════════
   PORTFOLIOFORGE — script.js
   ═══════════════════════════════════════════════════ */

'use strict';

/* ── SAMPLE DATA ── */
const SAMPLE_DATA = {
  name: 'Alex Rivera',
  role: 'Full-Stack Developer',
  tagline: 'Building the web, one commit at a time.',
  about: `I'm a passionate full-stack developer with 5+ years of experience crafting high-performance web applications. I love working at the intersection of design and engineering — turning complex problems into elegant, user-centric solutions.\n\nWhen I'm not shipping features, I contribute to open source, write technical blog posts, and mentor junior developers in my community.`,
  profile_image: 'https://i.pravatar.cc/300?img=4',
  email: 'alex@portfolioforge.dev',
  phone: '+1 (555) 012-3456',
  location: 'San Francisco, CA',
  website: 'https://github.com/whitebeast000',
  github: 'https://github.com/whitebeast000',
  linkedin: 'www.linkedin.com/in/abdul-m-384ba936a',
  twitter: '@moiz_dev',
  skills: [
    { name: 'TypeScript / JavaScript', level: 95 },
    { name: 'React & Next.js', level: 90 },
    { name: 'Node.js & Express', level: 85 },
    { name: 'PostgreSQL / MongoDB', level: 80 },
    { name: 'Docker & Kubernetes', level: 70 },
    { name: 'System Design', level: 75 },
  ],
  projects: [
    {
      name: 'NovaCMS',
      desc: 'A headless CMS built with Next.js 14 and Tiptap editor. Features real-time collaboration, version history, and a robust plugin API used by 800+ teams.',
      tags: 'Next.js, TypeScript, Prisma, Redis',
      url: 'https://novacms.io',
    },
    {
      name: 'FlowMetrics',
      desc: 'Open-source analytics dashboard for SaaS products. Provides funnel analysis, retention cohorts, and custom event tracking with zero PII exposure.',
      tags: 'React, D3.js, ClickHouse, Go',
      url: 'https://github.com/alexrivera/flowmetrics',
    },
    {
      name: 'Synapse API',
      desc: 'A GraphQL gateway that unifies REST microservices behind a type-safe schema. Handles 50M+ requests/month with sub-20ms median latency.',
      tags: 'GraphQL, Node.js, Apollo, K8s',
      url: '',
    },
    {
      name: 'PortfolioForge',
      desc: 'The very tool you\'re using right now — a premium portfolio generator with live preview, multiple themes, and one-click PDF export.',
      tags: 'HTML, CSS, Vanilla JS',
      url: '',
    },
  ],
  experience: [
    {
      role: 'Senior Engineer',
      company: 'Stripe · San Francisco',
      start: '2022',
      end: 'Present',
      desc: 'Lead engineer on the Billing team. Architected a new invoice rendering pipeline that cut PDF generation time by 70% and reduced support tickets by 40%.',
    },
    {
      role: 'Full-Stack Developer',
      company: 'Vercel · Remote',
      start: '2020',
      end: '2022',
      desc: 'Built and maintained dashboard features for 100k+ teams. Shipped the monorepo detection feature and improved cold-start performance across the platform.',
    },
    {
      role: 'Frontend Engineer',
      company: 'Figma · San Francisco',
      start: '2018',
      end: '2020',
      desc: 'Worked on the editor\'s plugin marketplace and component library tooling. Contributed performance improvements that shaved 200ms from initial load.',
    },
  ],
  education: [
    { degree: 'B.Sc. Computer Science', school: 'UC Berkeley', year: '2018' },
    { degree: 'AWS Solutions Architect', school: 'Amazon Web Services', year: '2021' },
  ],
};

/* ── STATE ── */
let state = {
  theme: 'dark',
  zoom: 100,
  skills: [],
  projects: [],
  experience: [],
  education: [],
};

let zoomLevel = 100;

/* ── UTILS ── */
const $ = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);
const esc = s => (s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

function debounce(fn, ms = 80) {
  let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}

/* ── TOAST ── */
function toast(msg, type = 'info', duration = 3000) {
  const container = $('toast-container');
  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  const el = document.createElement('div');
  el.className = `toast toast--${type}`;
  el.innerHTML = `<span class="toast-icon">${icons[type]}</span><span>${esc(msg)}</span>`;
  container.appendChild(el);
  setTimeout(() => {
    el.classList.add('fade-out');
    setTimeout(() => el.remove(), 350);
  }, duration);
}

/* ── THEME ── */
function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  $$('.theme-btn').forEach(b => b.classList.toggle('active', b.dataset.theme === theme));
  saveToStorage();
  renderPreview();
}

/* ── TABS ── */
function initTabs() {
  $$('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      $$('.tab').forEach(t => t.classList.remove('active'));
      $$('.form-section').forEach(s => s.classList.remove('active'));
      tab.classList.add('active');
      $(`section-${tab.dataset.section}`).classList.add('active');
    });
  });
}

/* ── DYNAMIC LIST HELPERS ── */
function makeCard(id, title, content) {
  const card = document.createElement('div');
  card.className = 'dyn-card';
  card.dataset.id = id;
  card.innerHTML = `
    <div class="dyn-card__header">
      <span class="dyn-card__title">${title}</span>
      <button class="btn btn--danger" data-remove="${id}">Remove</button>
    </div>
    ${content}
  `;
  card.querySelector(`[data-remove]`).addEventListener('click', () => {
    card.style.opacity = '0';
    card.style.transform = 'scale(0.95)';
    card.style.transition = 'all 0.2s ease';
    setTimeout(() => { card.remove(); renderPreview(); }, 200);
  });
  // live update on any input change
  card.querySelectorAll('input, textarea, select').forEach(el => {
    el.addEventListener('input', debounce(renderPreview));
  });
  return card;
}

/* SKILLS */
function addSkill(data = {}) {
  const id = 'skill-' + Date.now();
  const level = data.level ?? 80;
  const card = makeCard(id, 'Skill', `
    <div class="field">
      <label>Skill Name</label>
      <input class="input" type="text" name="skill_name" placeholder="JavaScript" value="${esc(data.name || '')}" />
    </div>
    <div class="field">
      <label>Proficiency (%)</label>
      <div class="skill-level-row">
        <input class="input" type="number" name="skill_level" min="1" max="100" value="${level}" />
        <div class="skill-level-visual">
          <div class="level-track"><div class="level-fill" style="width:${level}%"></div></div>
        </div>
      </div>
    </div>
  `);
  // sync level bar
  const levelInput = card.querySelector('[name="skill_level"]');
  const fill = card.querySelector('.level-fill');
  levelInput.addEventListener('input', () => {
    const v = Math.min(100, Math.max(0, parseInt(levelInput.value) || 0));
    fill.style.width = v + '%';
  });
  $('skills-list').appendChild(card);
}

/* PROJECTS */
function addProject(data = {}) {
  const id = 'proj-' + Date.now();
  const card = makeCard(id, 'Project', `
    <div class="field">
      <label>Project Name</label>
      <input class="input" type="text" name="proj_name" placeholder="My Awesome App" value="${esc(data.name || '')}" />
    </div>
    <div class="field">
      <label>Description</label>
      <textarea class="input input--textarea" name="proj_desc" rows="3" placeholder="What it does, your impact...">${esc(data.desc || '')}</textarea>
    </div>
    <div class="field">
      <label>Tech Stack (comma-separated)</label>
      <input class="input" type="text" name="proj_tags" placeholder="React, Node.js, PostgreSQL" value="${esc(data.tags || '')}" />
    </div>
    <div class="field">
      <label>URL (optional)</label>
      <input class="input" type="url" name="proj_url" placeholder="https://..." value="${esc(data.url || '')}" />
    </div>
  `);
  $('projects-list').appendChild(card);
}

/* EXPERIENCE */
function addExperience(data = {}) {
  const id = 'exp-' + Date.now();
  const card = makeCard(id, 'Experience', `
    <div class="field">
      <label>Job Title / Role</label>
      <input class="input" type="text" name="exp_role" placeholder="Senior Developer" value="${esc(data.role || '')}" />
    </div>
    <div class="field">
      <label>Company & Location</label>
      <input class="input" type="text" name="exp_company" placeholder="Acme Corp · New York" value="${esc(data.company || '')}" />
    </div>
    <div class="field-row">
      <div class="field">
        <label>Start Year</label>
        <input class="input" type="text" name="exp_start" placeholder="2020" value="${esc(data.start || '')}" />
      </div>
      <div class="field">
        <label>End Year</label>
        <input class="input" type="text" name="exp_end" placeholder="Present" value="${esc(data.end || '')}" />
      </div>
    </div>
    <div class="field">
      <label>Description</label>
      <textarea class="input input--textarea" name="exp_desc" rows="3" placeholder="Key responsibilities, achievements...">${esc(data.desc || '')}</textarea>
    </div>
  `);
  $('experience-list').appendChild(card);
}

/* EDUCATION */
function addEducation(data = {}) {
  const id = 'edu-' + Date.now();
  const card = makeCard(id, 'Education', `
    <div class="field">
      <label>Degree / Certification</label>
      <input class="input" type="text" name="edu_degree" placeholder="B.Sc. Computer Science" value="${esc(data.degree || '')}" />
    </div>
    <div class="field">
      <label>Institution</label>
      <input class="input" type="text" name="edu_school" placeholder="MIT" value="${esc(data.school || '')}" />
    </div>
    <div class="field">
      <label>Year</label>
      <input class="input" type="text" name="edu_year" placeholder="2022" value="${esc(data.year || '')}" />
    </div>
  `);
  $('education-list').appendChild(card);
}

/* ── COLLECT FORM DATA ── */
function collectData() {
  const g = id => ($$(id)[0] || { value: '' }).value || ($(`${id.slice(1)}`) || { value: '' }).value;

  // Basic fields by id
  const basics = ['name','role','tagline','about','profile_image','email','phone','location','website','github','linkedin','twitter'];
  const data = {};
  basics.forEach(id => { data[id] = $(id)?.value?.trim() || ''; });

  // Skills
  data.skills = [...$$('.dyn-card[data-id^="skill"]')].map(card => ({
    name: card.querySelector('[name="skill_name"]')?.value?.trim() || '',
    level: parseInt(card.querySelector('[name="skill_level"]')?.value) || 0,
  })).filter(s => s.name);

  // Projects
  data.projects = [...$$('.dyn-card[data-id^="proj"]')].map(card => ({
    name: card.querySelector('[name="proj_name"]')?.value?.trim() || '',
    desc: card.querySelector('[name="proj_desc"]')?.value?.trim() || '',
    tags: card.querySelector('[name="proj_tags"]')?.value?.trim() || '',
    url:  card.querySelector('[name="proj_url"]')?.value?.trim() || '',
  })).filter(p => p.name);

  // Experience
  data.experience = [...$$('.dyn-card[data-id^="exp"]')].map(card => ({
    role:    card.querySelector('[name="exp_role"]')?.value?.trim() || '',
    company: card.querySelector('[name="exp_company"]')?.value?.trim() || '',
    start:   card.querySelector('[name="exp_start"]')?.value?.trim() || '',
    end:     card.querySelector('[name="exp_end"]')?.value?.trim() || '',
    desc:    card.querySelector('[name="exp_desc"]')?.value?.trim() || '',
  })).filter(e => e.role);

  // Education
  data.education = [...$$('.dyn-card[data-id^="edu"]')].map(card => ({
    degree: card.querySelector('[name="edu_degree"]')?.value?.trim() || '',
    school: card.querySelector('[name="edu_school"]')?.value?.trim() || '',
    year:   card.querySelector('[name="edu_year"]')?.value?.trim() || '',
  })).filter(e => e.degree);

  return data;
}

/* ── RENDER PORTFOLIO PREVIEW ── */
function renderPreview() {
  const d = collectData();
  saveToStorage();

  const preview = $('portfolio-preview');

  // Navigation links
  const navItems = ['About','Skills','Projects','Experience','Education','Contact'];

  // Avatar HTML
  let avatarHtml = '';
  if (d.profile_image) {
    avatarHtml = `<img class="pf-avatar" src="${esc(d.profile_image)}" alt="${esc(d.name)}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'" />
                  <div class="pf-avatar-placeholder" style="display:none">👤</div>`;
  } else {
    avatarHtml = `<div class="pf-avatar-placeholder">👤</div>`;
  }

  // Update avatar preview in form
  const avatarImg = $('avatar-img');
  const avatarPh  = $('avatar-ph');
  if (d.profile_image) {
    avatarImg.src = d.profile_image;
    avatarImg.style.display = 'block';
    avatarPh.style.display = 'none';
  } else {
    avatarImg.style.display = 'none';
    avatarPh.style.display = 'block';
  }

  // Skills HTML
  let skillsHtml = '';
  if (d.skills.length) {
    skillsHtml = `
      <div class="pf-section" id="pf-skills">
        <div class="pf-section-label">Expertise</div>
        <h2 class="pf-section-title">Skills</h2>
        <div class="pf-skills-grid">
          ${d.skills.map(s => `
            <div class="pf-skill-row">
              <div class="pf-skill-meta">
                <span class="pf-skill-name">${esc(s.name)}</span>
                <span class="pf-skill-pct">${s.level}%</span>
              </div>
              <div class="pf-skill-track">
                <div class="pf-skill-bar" style="width:${s.level}%"></div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>`;
  }

  // Projects HTML
  let projectsHtml = '';
  if (d.projects.length) {
    projectsHtml = `
      <div class="pf-section" id="pf-projects">
        <div class="pf-section-label">Work</div>
        <h2 class="pf-section-title">Featured Projects</h2>
        <div class="pf-projects-grid">
          ${d.projects.map(p => {
            const tags = p.tags.split(',').map(t => t.trim()).filter(Boolean);
            return `
              <div class="pf-project-card">
                <div class="pf-project-header">
                  <span class="pf-project-name">${esc(p.name)}</span>
                  ${p.url ? `<a class="pf-project-link" href="${esc(p.url)}" target="_blank" rel="noopener" title="Visit project">↗</a>` : ''}
                </div>
                <p class="pf-project-desc">${esc(p.desc)}</p>
                <div class="pf-project-tags">
                  ${tags.map(t => `<span class="pf-tag">${esc(t)}</span>`).join('')}
                </div>
              </div>`;
          }).join('')}
        </div>
      </div>`;
  }

  // Experience HTML
  let experienceHtml = '';
  if (d.experience.length) {
    experienceHtml = `
      <div class="pf-section" id="pf-experience">
        <div class="pf-section-label">Career</div>
        <h2 class="pf-section-title">Experience</h2>
        <div class="pf-timeline">
          ${d.experience.map(e => `
            <div class="pf-timeline-item">
              <div class="pf-timeline-left">
                <div class="pf-timeline-date">${esc(e.start)}${e.end ? '&nbsp;—&nbsp;' + esc(e.end) : ''}</div>
              </div>
              <div class="pf-timeline-right">
                <div class="pf-tl-role">${esc(e.role)}</div>
                <div class="pf-tl-company">${esc(e.company)}</div>
                ${e.desc ? `<div class="pf-tl-desc">${esc(e.desc)}</div>` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      </div>`;
  }

  // Education HTML
  let educationHtml = '';
  if (d.education.length) {
    educationHtml = `
      <div class="pf-section" id="pf-education">
        <div class="pf-section-label">Background</div>
        <h2 class="pf-section-title">Education</h2>
        <div class="pf-education-list">
          ${d.education.map(e => `
            <div class="pf-edu-item">
              <div>
                <div class="pf-edu-degree">${esc(e.degree)}</div>
                <div class="pf-edu-school">${esc(e.school)}</div>
              </div>
              <div class="pf-edu-year">${esc(e.year)}</div>
            </div>
          `).join('')}
        </div>
      </div>`;
  }

  // Contact & social HTML
  const contactItems = [
    d.email    ? { icon: '✉', label: 'Email',    val: d.email,    href: `mailto:${d.email}` } : null,
    d.phone    ? { icon: '☎', label: 'Phone',    val: d.phone,    href: `tel:${d.phone}` } : null,
    d.location ? { icon: '⌖', label: 'Location', val: d.location, href: '#' } : null,
    d.website  ? { icon: '⬡', label: 'Website',  val: d.website,  href: d.website.startsWith('http') ? d.website : 'https://' + d.website } : null,
  ].filter(Boolean);

  const socialItems = [
    d.github   ? { icon: '⌥', label: 'GitHub',   href: d.github.startsWith('http') ? d.github : 'https://' + d.github } : null,
    d.linkedin ? { icon: 'in', label: 'LinkedIn', href: d.linkedin.startsWith('http') ? d.linkedin : 'https://' + d.linkedin } : null,
    d.twitter  ? { icon: '𝕏', label: d.twitter,  href: `https://twitter.com/${d.twitter.replace('@','')}` } : null,
  ].filter(Boolean);

  let contactHtml = '';
  if (contactItems.length || socialItems.length) {
    contactHtml = `
      <div class="pf-section" id="pf-contact">
        <div class="pf-section-label">Reach Out</div>
        <h2 class="pf-section-title">Contact</h2>
        ${contactItems.length ? `
          <div class="pf-contact-grid">
            ${contactItems.map(c => `
              <a class="pf-contact-item" href="${esc(c.href)}" target="_blank" rel="noopener">
                <span class="pf-contact-icon">${c.icon}</span>
                <div class="pf-contact-info">
                  <div class="pf-contact-label">${c.label}</div>
                  <div class="pf-contact-value">${esc(c.val)}</div>
                </div>
              </a>`).join('')}
          </div>` : ''}
        ${socialItems.length ? `
          <div class="pf-socials">
            ${socialItems.map(s => `
              <a class="pf-social-btn" href="${esc(s.href)}" target="_blank" rel="noopener">
                <span>${s.icon}</span><span>${esc(s.label)}</span>
              </a>`).join('')}
          </div>` : ''}
      </div>`;
  }

  // Empty state check
  const hasContent = d.name || d.about || d.skills.length || d.projects.length;

  if (!hasContent) {
    preview.innerHTML = `
      <div class="pf-empty">
        <span class="pf-empty-icon">⬡</span>
        <h3>Your portfolio will appear here</h3>
        <p>Start filling in your details on the left<br>and watch your portfolio come to life in real time.</p>
      </div>`;
    return;
  }

  // Build visible nav based on content
  const activeNavItems = [
    d.about            ? 'About'      : null,
    d.skills.length    ? 'Skills'     : null,
    d.projects.length  ? 'Projects'   : null,
    d.experience.length? 'Experience' : null,
    d.education.length ? 'Education'  : null,
    (contactItems.length || socialItems.length) ? 'Contact' : null,
  ].filter(Boolean);

  preview.innerHTML = `
    <!-- HERO -->
    <div class="pf-hero">
      <div class="pf-hero-inner">
        ${avatarHtml}
        <div class="pf-hero-text">
          <h1 class="pf-name">${d.name ? `<span class="grad-text">${esc(d.name)}</span>` : '<span style="opacity:0.3">Your Name</span>'}</h1>
          ${d.role ? `<div class="pf-role"><span>◈</span>&nbsp;${esc(d.role)}</div>` : ''}
          ${d.tagline ? `<div class="pf-tagline">"${esc(d.tagline)}"</div>` : ''}
        </div>
      </div>
    </div>

    <!-- NAV -->
    ${activeNavItems.length ? `
      <nav class="pf-nav">
        ${activeNavItems.map(n => `<a href="#pf-${n.toLowerCase()}">${n}</a>`).join('')}
      </nav>` : ''}

    <!-- ABOUT -->
    ${d.about ? `
      <div class="pf-section" id="pf-about">
        <div class="pf-section-label">Introduction</div>
        <h2 class="pf-section-title">About Me</h2>
        <p class="pf-about-text">${esc(d.about).replace(/\n/g,'<br>')}</p>
      </div>` : ''}

    ${skillsHtml}
    ${projectsHtml}
    ${experienceHtml}
    ${educationHtml}
    ${contactHtml}

    <!-- FOOTER -->
    <div class="pf-footer">
      Built with <span>PortfolioForge</span> · ${new Date().getFullYear()}
    </div>
  `;

  // Animate skill bars after render
  requestAnimationFrame(() => {
    $$('.pf-skill-bar').forEach(bar => {
      const w = bar.style.width;
      bar.style.width = '0';
      requestAnimationFrame(() => { bar.style.width = w; });
    });
  });
}

const debouncedRender = debounce(renderPreview, 100);

/* ── POPULATE FORM FROM DATA ── */
function populateForm(data) {
  const basics = ['name','role','tagline','about','profile_image','email','phone','location','website','github','linkedin','twitter'];
  basics.forEach(id => { if ($(id) && data[id] !== undefined) $(id).value = data[id]; });

  $('skills-list').innerHTML = '';
  (data.skills || []).forEach(s => addSkill(s));

  $('projects-list').innerHTML = '';
  (data.projects || []).forEach(p => addProject(p));

  $('experience-list').innerHTML = '';
  (data.experience || []).forEach(e => addExperience(e));

  $('education-list').innerHTML = '';
  (data.education || []).forEach(e => addEducation(e));
}

/* ── LOCAL STORAGE ── */
const LS_KEY = 'portfolioforge_v2';

function saveToStorage() {
  try {
    const d = collectData();
    d.theme = state.theme;
    localStorage.setItem(LS_KEY, JSON.stringify(d));
  } catch(e) {}
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      return d;
    }
  } catch(e) {}
  return null;
}

/* ── ZOOM ── */
function setZoom(z) {
  zoomLevel = Math.min(150, Math.max(50, z));
  $('portfolio-preview').style.transform = `scale(${zoomLevel / 100})`;
  $('zoom-label').textContent = zoomLevel + '%';
  // Adjust wrapper height to compensate for scale
  const frame = $('portfolio-preview');
  const wrap  = $('preview-wrap');
  if (zoomLevel < 100) {
    frame.style.marginBottom = `-${(100 - zoomLevel) / 100 * frame.offsetHeight * 0.5}px`;
  } else {
    frame.style.marginBottom = '0';
  }
}

/* ── PDF EXPORT ── */
function exportPDF() {
  toast('Preparing PDF export…', 'info', 2000);
  const frame  = $('portfolio-preview');
  const origTx = frame.style.transform;
  frame.style.transform = 'scale(1)';

  setTimeout(() => {
    window.print();
    frame.style.transform = origTx;
    toast('PDF dialog opened!', 'success');
  }, 300);
}

/* ── RESET ── */
function resetAll() {
  if (!confirm('Reset all data and load sample portfolio?')) return;
  localStorage.removeItem(LS_KEY);
  populateForm(SAMPLE_DATA);
  applyTheme('dark');
  renderPreview();
  toast('Sample data loaded', 'success');
}

/* ── BIND FORM INPUTS ── */
function bindFormInputs() {
  $$('#section-basics .input, #section-contact .input').forEach(el => {
    el.addEventListener('input', debouncedRender);
  });
}

/* ── INIT ── */
function init() {
  initTabs();
  bindFormInputs();

  // Load data
  const stored = loadFromStorage();
  const initialData = stored || SAMPLE_DATA;
  if (stored?.theme) {
    applyTheme(stored.theme);
  }
  populateForm(initialData);
  renderPreview();

  // Theme buttons
  $$('.theme-btn').forEach(btn => {
    btn.addEventListener('click', () => applyTheme(btn.dataset.theme));
  });

  // Add buttons
  $('add-skill').addEventListener('click', () => {
    addSkill();
    debouncedRender();
  });
  $('add-project').addEventListener('click', () => {
    addProject();
    debouncedRender();
  });
  $('add-experience').addEventListener('click', () => {
    addExperience();
    debouncedRender();
  });
  $('add-education').addEventListener('click', () => {
    addEducation();
    debouncedRender();
  });

  // Export & Reset
  $('btn-export').addEventListener('click', exportPDF);
  $('btn-reset').addEventListener('click', resetAll);

  // Zoom
  $('btn-zoom-in').addEventListener('click', () => setZoom(zoomLevel + 10));
  $('btn-zoom-out').addEventListener('click', () => setZoom(zoomLevel - 10));

  // Scroll to top of preview
  $('btn-scroll-top').addEventListener('click', () => {
    $('preview-frame-wrap').scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'p') {
      e.preventDefault();
      exportPDF();
    }
    if ((e.metaKey || e.ctrlKey) && e.key === '=') { e.preventDefault(); setZoom(zoomLevel + 10); }
    if ((e.metaKey || e.ctrlKey) && e.key === '-') { e.preventDefault(); setZoom(zoomLevel - 10); }
  });

  // Notify on first load
  if (!stored) {
    setTimeout(() => toast('Sample data loaded — start editing!', 'info', 4000), 600);
  } else {
    setTimeout(() => toast('Welcome back! Your data was restored.', 'success', 3000), 600);
  }
}

document.addEventListener('DOMContentLoaded', init);