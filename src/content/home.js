/* Home page copy, section by section. Components show it as written here.
   In titles, *words between stars* are shown in gold. `label` is the small gold line above a title. */
import { YEAR } from './site.js';

export const HERO = {
  promises: ['More revenue.', 'Less time.', 'Fewer errors.'],
  who: 'An AI-Native IT Advisory & Implementation Software Firm',
  lead: [
    'We design and deploy bespoke Applications, Automations & AI agents, that plug into your real operations.',
    'Growth as a Service — nothing less.',
  ],
  more: 'See what we do',
  chips: [['50–60%', 'ROI'], ['24/7', 'OPERATION'], ['0', 'NEW HIRES']],
  place: '9.07°N  7.40°E — ABUJA · NG',
};

/* ---- Services: the pinned scroll section. DRAFT wording, waiting for the owner's pick
   from the copy options document. `services` are [icon, name, one line].
   `tag` is the small gold line above a title, shown as typed; without one it is the name in capitals. ---- */
export const SERVICES_LABEL = 'What we do';
export const SERVICES_MOVES = { skip: 'Skip', skipLong: 'Skip to Why Laive AI' };
export const SERVICES_INTRO = {
  tag: 'WE FIX',
  title: 'The stale way of working.',
  lead: 'You probably send quotes manually on WhatsApp and build month-end in Excel. The same customer is typed into several systems, and approvals wait on a phone call.',
};

export const SERVICES = [
  {
    key: 'sell', name: 'Sell more', tag: 'We help you: SELL MORE', title: 'Every enquiry lands in one place, with a next step.',
    lead: 'Leads and quotes come out of personal WhatsApp chats and into one pipeline your whole sales team can see.',
    services: [
      ['users', 'CRM and sales pipeline', 'who asked, what you quoted, who follows up'],
      ['globe', 'Websites and customer apps', 'built for your brand, or under your label'],
      ['bot', 'AI sales agents', 'answer, qualify and book, day or night'],
    ],
  },
  {
    key: 'run', name: 'Run leaner', tag: 'We help you: RUN LEANER', title: 'Month-end comes out of the system, not a spreadsheet.',
    lead: 'Sales, stock and finance work from one record, so a transaction is typed once and turns up everywhere it should.',
    services: [
      ['database', 'ERP deployment', 'finance, stock, HR and purchasing together'],
      ['workflow', 'Workflow automation', 'documents move without being re-typed'],
      ['headset', 'Managed IT support', 'someone to call when it stops working'],
    ],
  },
  {
    key: 'control', name: 'Stay in control', tag: 'We help you: STAY IN CONTROL', title: 'You can see who approved it, and when.',
    lead: 'Approvals follow one route and leave a record at every step, on infrastructure that somebody is watching.',
    services: [
      ['layers', 'Enterprise architecture', 'what connects to what, and what to retire'],
      ['cloud', 'Cloud and infrastructure', 'hosting, backup and access, set up properly'],
      ['bar-chart', 'Data and BI dashboards', 'the figures management asks for, kept current'],
    ],
  },
];

export const AI_SERVICE = {
  key: 'ai', name: 'Automate with AI', tag: 'We help you: AUTOMATE WITH AI', title: 'One AI service, working across all three.',
  lead: 'It answers enquiries, sorts support requests and moves documents between your systems. When something needs judgement, it goes to a person with the full history attached.',
  services: [
    ['message-circle', 'Answers', 'quotes and enquiries, day or night'],
    ['database', 'Sorts', 'one record, filed in every system'],
    ['check', 'Processes', 'approvals moved on, with a record kept'],
  ],
  cta: 'See it on your operation',
};

export const WHY = { label: 'Why Choose Laive AI', title: 'The right AI to help you *dominate your industry*' };
export const REASONS = [
  { icon: 'target', i: '01', title: 'Outcome-driven, not tool-driven', text: 'We start with your business goals, then design the right AI workflows to achieve them. Growth as a Service — nothing less.' },
  { icon: 'user-minus', i: '02', title: 'Zero hiring burden', text: 'New capability without new headcount. Your AI workforce scales up and down with demand.' },
  { icon: 'shield-check', i: '03', title: 'Risk-managed deployment', text: 'Architecture, security, and integration handled end-to-end — governed by recognised AI frameworks.' },
  { icon: 'sliders-horizontal', i: '04', title: 'Tailored to you', text: 'Not one-size-fits-all. Every agent and workflow is built around your real operations.' },
];

export const NUMBERS = { label: 'The Numbers', figure: 60, caption: 'UP TO 50–60% RETURN ON INVESTMENT, REALIZED BY CLIENTS' };
export const STATS = [
  ['24/7', 'Always-on operation', 'Agents that never sleep, never churn, never call in sick.'],
  ['0', 'New hires required', 'New capability with zero recruiting burden.'],
  ['4', 'Governance frameworks', 'EU AI Act · IEEE 7000 · NIST AI RMF · ISO/IEC 42001'],
];

export const FRAMEWORKS = ['EU AI Act', 'IEEE 7000 Series', 'NIST AI RMF', 'ISO/IEC 42001'];

export const PROCESS = {
  label: 'How We Work', title: 'A clear, proven process',
  lead: 'From first audit to continuous optimization — we carry the risk of implementation so you keep the upside.',
};
export const STEPS = [
  { icon: 'search', title: 'Discover', text: 'Stakeholder interviews, workflow & data audits, roadmap design. We find where you lose money, time, and accuracy.' },
  { icon: 'pen-tool', title: 'Design & Build', text: 'Architecture, agent logic & UI development, data pipelines and deep integration with your stack.' },
  { icon: 'rocket', title: 'Deploy', text: 'Rigorous testing, pilot & gradual rollout, training & onboarding. Nothing ships until it performs.' },
  { icon: 'repeat', title: 'Optimize', text: 'Real-time tracking, feedback & error handling, incremental enhancements — your agents keep getting better.' },
];

export const clientLogo = (slug) => `/assets/clients/${slug}.webp`;
export const partnerLogo = (slug) => `/assets/partners/${slug}.webp`;

export const CLIENTS_HEAD = { label: 'Some of Our Clients', title: 'Teams that already moved first' };
/** [logo file name in /public/assets/clients, company name] */
export const CLIENTS = [
  ['grain-graze', 'Grain-Graze Agricultural & Consultancy'], ['alxal', 'ALXAL'], ['ocean', 'Ocean'],
  ['jdaniya', 'J Daniya Luxury Textile'], ['flybird', 'Flybird'], ['vision', 'Vision Concept Aviation'],
  ['yoshi', 'Yoshi Football Academy'], ['house10', 'House 10 Apartments'], ['smn', 'SMN Motorsport'],
];

export const PARTNERS_HEAD = {
  label: 'Our Partners', title: 'We don’t build *alone*',
  lead: 'Platform, engineering, and security alliances — so every deployment lands with the right muscle behind it.',
};
/** slug = logo file in /public/assets/partners; inv = white logo, inverted to show on white. */
export const PARTNERS = [
  {
    slug: 'stellar', inv: false,
    name: 'Stellar Technologies', role: 'TECHNOLOGY PARTNER',
    text: 'Experts in Financial Services IT combining core banking, payment architectures, and fintech engineering with strict regulatory compliance.',
  },
  {
    slug: 'zoho', inv: false,
    name: 'Zoho', role: 'PLATFORM PARTNER',
    text: 'Your agents plug straight into the tools you already run — CRM, desk, and finance — built on the Zoho ecosystem.',
  },
  {
    slug: 'vendetta', inv: true,
    name: 'Vendetta Security', role: 'SECURITY PARTNER',
    text: 'Independent security eyes on every rollout. Your data, your guardrails — reviewed and verified.',
  },
];

export const QUOTE = {
  tag: 'The thesis',
  text: `It's ${YEAR}. AI adoption is no longer optional. The question isn't if AI will reshape your market — it's who moves first.`,
  highlightLastWords: 3, /* "who moves first." */
  cite: '“AI IS UNDERHYPED.” — ERIC SCHMIDT, FORMER CEO, GOOGLE',
};

export const TESTIMONIALS_HEAD = { label: 'What Clients Say', title: 'Results, *in their words*' };
/** In the owner's order. `site` adds a link to the client's website. */
export const TESTIMONIALS = [
  {
    q: 'The application looks absolutely amazing! It’s clean, intuitive, and exceptionally well put together. The attention to detail and overall user experience are impressive, and the final result is even better than we had imagined.',
    name: 'Capt. Aminu M', role: 'Founder — Grain-Graze', ini: 'AM', site: 'graingraze.org',
  },
  {
    q: 'We used to lose real time on processing leads via WhatsApp. Laive AI put a system in place that handles most of it for us — quotes go out faster, and my team can focus on the customer instead of driving conversations.',
    name: 'Capt. Amir G', role: 'Deputy MD — Flybird', ini: 'AG', site: 'flybird.aero',
  },
  {
    q: 'Parents look at your website before they trust you with their child. Our old one didn’t do justice to what we do on the pitch. Laive AI rebuilt it properly — enquiries have gone up, we’re taken more seriously, and I didn’t have to break the bank to get there.',
    name: 'Coach Ahmad G', role: 'Founder & Head Coach — Yoshi Football Academy', ini: 'AG', site: 'yoshifa.com',
  },
  {
    q: 'Invoicing used to be something I had to sit down and do manually — every client, every month. Laive AI automated the whole thing. Now it just runs. I get my time back, the numbers are always right, and I look more professional to my clients without spending a fortune.',
    name: 'Engr. Abbas J', role: 'Founder — Alxal Nigeria Limited', ini: 'AJ',
  },
];

export const CONTACT_COPY = {
  label: 'Contact Us For A Quick Demo',
  title: ['Move', 'first.'],
  lead: 'Tell us where your operation loses money, time, or accuracy — we’ll show you exactly what AI can recover, in a 30-minute demo.',
  email: 'Email us',
  note: 'RESPONSE WITHIN ONE BUSINESS DAY',
};
