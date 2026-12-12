/* Home page copy. Components render these lists in order. */

export const HERO_CHIPS = [['50–60%', 'ROI'], ['24/7', 'OPERATION'], ['0', 'NEW HIRES']];

export const PRODUCTS = [
  {
    i: '01', key: 'engage', icon: 'bot', tag: 'AI SALES AGENTS', name: 'Laive Engage',
    lead: 'Bespoke AI sales agents that engage prospects, qualify leads, and book meetings — around the clock.',
    caps: ['Inbound & outbound engagement', 'Lead qualification & routing', 'Appointment scheduling', 'CRM updates & sales insights'],
    outcome: 'Faster sales cycles. Higher conversion.',
  },
  {
    i: '02', key: 'assist', icon: 'headset', tag: 'AI SUPPORT AGENTS', name: 'Laive Assist',
    lead: 'Always-on support that resolves tickets, escalates intelligently, and learns from every interaction.',
    caps: ['24/7 customer support', 'Ticket handling & resolution', 'Intelligent human escalation', 'Continuous learning'],
    outcome: 'Lower support costs. Faster responses.',
  },
  {
    i: '03', key: 'auto', icon: 'workflow', tag: 'PROCESS AUTOMATION', name: 'Laive Automation Suite',
    lead: 'AI-powered workflows that connect your systems, data, and teams — removing manual work and bottlenecks.',
    caps: ['End-to-end process automation', 'System & API integration', 'Data orchestration & handoffs', 'Intelligent decision logic'],
    outcome: 'Greater efficiency. Fewer errors.',
  },
];

export const REASONS = [
  { icon: 'target', i: '01', title: 'Outcome-driven, not tool-driven', text: 'We start with your business goals, then design the right AI workflows to achieve them. Outcome as a Service — nothing less.' },
  { icon: 'user-minus', i: '02', title: 'Zero hiring burden', text: 'New capability without new headcount. Your AI workforce scales up and down with demand.' },
  { icon: 'shield-check', i: '03', title: 'Risk-managed deployment', text: 'Architecture, security, and integration handled end-to-end — governed by recognised AI frameworks.' },
  { icon: 'sliders-horizontal', i: '04', title: 'Tailored to you', text: 'Not one-size-fits-all. Every agent and workflow is built around your real operations.' },
];

export const STATS = [
  ['24/7', 'Always-on operation', 'Agents that never sleep, never churn, never call in sick.'],
  ['0', 'New hires required', 'New capability with zero recruiting burden.'],
  ['4', 'Governance frameworks', 'EU AI Act · IEEE 7000 · NIST AI RMF · ISO/IEC 42001'],
];

export const FRAMEWORKS = ['EU AI Act', 'IEEE 7000 Series', 'NIST AI RMF', 'ISO/IEC 42001'];

export const STEPS = [
  { icon: 'search', title: 'Discover', text: 'Stakeholder interviews, workflow & data audits, roadmap design. We find where you lose money, time, and accuracy.' },
  { icon: 'pen-tool', title: 'Design & Build', text: 'Architecture, agent logic & UI development, data pipelines and deep integration with your stack.' },
  { icon: 'rocket', title: 'Deploy', text: 'Rigorous testing, pilot & gradual rollout, training & onboarding. Nothing ships until it performs.' },
  { icon: 'repeat', title: 'Optimize', text: 'Real-time tracking, feedback & error handling, incremental enhancements — your agents keep getting better.' },
];

/** [logo file name in /public/assets/clients, company name] */
export const CLIENTS = [
  ['aerofocus', 'AeroFocus'], ['alxal', 'ALXAL'], ['ocean', 'Ocean'],
  ['jdaniya', 'J Daniya Luxury Textile'], ['flybird', 'Flybird'], ['vision', 'Vision Concept Aviation'],
  ['yoshi', 'Yoshi Football Academy'], ['house10', 'House 10 Apartments'], ['smn', 'SMN Motorsport'],
];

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
  text: "It's 2026. AI adoption is no longer optional. The question isn't if AI will reshape your market — it's who moves first.",
  highlightLastWords: 3, /* "who moves first." */
  cite: '“AI IS UNDERHYPED.” — ERIC SCHMIDT, FORMER CEO, GOOGLE',
};

export const TESTIMONIALS = [
  {
    q: 'Invoicing used to be something I had to sit down and do manually — every client, every month. Laive AI automated the whole thing. Now it just runs. I get my time back, the numbers are always right, and I look more professional to my clients without spending a fortune.',
    name: 'Engr. Abbas J', role: 'Founder — Alxal Nigeria Limited', ini: 'AJ',
  },
  {
    q: 'We used to lose real time on processing leads via WhatsApp. Laive AI put a system in place that handles most of it for us — quotes go out faster, and my team can focus on the customer instead of driving conversations.',
    name: 'Capt. Amir G', role: 'Deputy MD — Flybird', ini: 'AG', site: 'flybird.aero',
  },
  {
    q: 'Parents look at your website before they trust you with their child. Our old one didn’t do justice to what we do on the pitch. Laive AI rebuilt it properly — enquiries have gone up, we’re taken more seriously, and I didn’t have to break the bank to get there.',
    name: 'Coach Ahmad G', role: 'Founder & Head Coach — Yoshi Football Academy', ini: 'AG', site: 'yoshifa.com',
  },
];
