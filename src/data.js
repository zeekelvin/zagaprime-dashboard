export const BRANDS = {
  'ZagaPrime AI Hub': '#185FA5',
  'Apex Builders':    '#3B6D11',
  'Zaga Vibez':       '#534AB7',
  'StyleByZaga':      '#993556',
  'Tinash':           '#0F6E56',
  'MMD':              '#854F0B',
  'Client':           '#5F5E5A',
}

export const STATUS = {
  active:       { label: 'Active',       cls: 'badge-active' },
  'in-progress':{ label: 'In Progress',  cls: 'badge-inprogress' },
  blocked:      { label: 'Blocked',      cls: 'badge-blocked' },
  paused:       { label: 'Paused',       cls: 'badge-paused' },
}

const td = new Date().toISOString().split('T')[0]

export const INIT_PROJECTS = [
  { name: 'ZagaPrime Academy', url: 'https://zagaprime-builders.vercel.app/admin/dashboard', status: 'active', brand: 'ZagaPrime AI Hub', type: 'webapp', description: 'Apex Builders SaaS platform for creators & entrepreneurs. Packaging n8n automation workflows as sellable products. Tiered community offering.', last_updated: td },
  { name: 'ZagaPrime Lead System (Claude)', url: 'https://zagaprime-leads.vercel.app/', status: 'active', brand: 'ZagaPrime AI Hub', type: 'webapp', description: 'Lead generation system powered by Claude AI with Google Maps scraping, Hunter.io enrichment, email sequences, and VAPI phone calling.', last_updated: td },
  { name: 'ZagaPrime Lead System (GPT)', url: 'https://zagaprime-system.vercel.app/', status: 'active', brand: 'ZagaPrime AI Hub', type: 'webapp', description: 'Lead generation system powered by GPT-4o with same architecture as the Claude version. Parallel stack for A/B performance comparison.', last_updated: td },
  { name: 'ZagaPrime Airdosa (StyleByZaga)', url: 'https://sbza.vercel.app/', status: 'active', brand: 'StyleByZaga', type: 'webapp', description: 'StyleByZaga luxury fashion & lifestyle platform with curated drops model, personal concierge styling, and an "Other Brands" luxury section. Vercel + Supabase + Stripe + Sanity stack.', last_updated: td },
  { name: 'Sarah Consulting Platform', url: 'https://sarah-consult.vercel.app/', status: 'active', brand: 'Client', type: 'webapp', description: 'Integrity Compliance & Consulting LLC + OMNI Care Solutions SaaS for NJ DDD compliance (client: Sarah Powell). Includes developer agreement with David Aboh.', last_updated: td },
  { name: 'KCreator Plan', url: 'https://kcreator.vercel.app/', status: 'active', brand: 'ZagaPrime AI Hub', type: 'webapp', description: 'Personalized AI Creator curriculum covering brand voice training, content pipelines, ad creation, and digital product distribution across all three ZagaPrime brands.', last_updated: td },
  { name: 'Viral Clip Autopilot V1.3', url: 'https://zagaprime.app.n8n.cloud', status: 'in-progress', brand: 'ZagaPrime AI Hub', type: 'workflow', description: '44-node n8n workflow: video ingestion → Whisper transcription → Gemini viral detection → clip cutting → subtitle burning → publish to TikTok, YouTube Shorts, Instagram Reels, Facebook, LinkedIn, X. Workflow ID: 0dYNA6qQUVGm1mKN', last_updated: td },
  { name: 'Lead Gen Workflow (n8n)', url: 'https://zagaprime.app.n8n.cloud', status: 'blocked', brand: 'ZagaPrime AI Hub', type: 'workflow', description: 'Google Maps scraping → Hunter.io → GPT-4o-mini lead scoring → AI email sequences → VAPI phone calling. BLOCKED: missing OAuth connections & env vars. Workflow ID: 2MxgUdtxWNCb80It', last_updated: td },
  { name: 'AI Hub Course Factory (n8n)', url: 'https://zagaprime.app.n8n.cloud', status: 'blocked', brand: 'ZagaPrime AI Hub', type: 'workflow', description: 'Course content generation pipeline. BROKEN: unconfigured Airtable nodes. Workflow ID: HoGpgwnofo5uMAdw. 5 additional workflows still need to be built from scratch.', last_updated: td },
  { name: 'Zaga Vibez Brand', url: '', status: 'active', brand: 'Zaga Vibez', type: 'brand', description: 'Events & nightlife promotion brand. DJ Spinall NJ show (Motion Tour 2026) investor pitch deck, investor partnership docs, and logo concepts complete. Stan Store active.', last_updated: td },
  { name: 'Apex Builders PPC Service', url: '', status: 'active', brand: 'Apex Builders', type: 'brand', description: 'PPC/Google Ads consulting service. Tiered SaaS/community targeting creators & entrepreneurs. Templated service offerings and ad creation in development.', last_updated: td },
  { name: 'Tinash Homecare Agency', url: '', status: 'active', brand: 'Tinash', type: 'brand', description: 'Full-service home care agency plus niche consulting and digital products helping others start their own home care agencies — from LLC setup through branding, documentation, and policy templates.', last_updated: td },
  { name: 'MMD Tech & IT Manager', url: '', status: 'active', brand: 'MMD', type: 'service', description: 'Tech & IT Manager role at MMD. Ongoing billing reconciliation, SOPs, tracking, and process improvement. Long-term support across billing, meetings, and operations.', last_updated: td },
]

export const INIT_SUBS = [
  { name: 'Claude AI Pro',    url: 'https://claude.ai',             login: 'mijejgeorge32@gmail.com',   cost: 100,  period: 'monthly', category: 'paid',  notes: 'Primary AI — agentic workflows, automation, code, all projects' },
  { name: 'ChatGPT Plus',     url: 'https://chatgpt.com',           login: 'mikejgeorge32@gmail.com',   cost: 20,   period: 'monthly', category: 'paid',  notes: 'GPT-4o access for lead system' },
  { name: 'Google Workspace', url: 'https://workspace.google.com',  login: 'mikejgeorge32@gmail.com',   cost: 10,   period: 'monthly', category: 'paid',  notes: 'Gmail, Drive, Calendar' },
  { name: 'Higgsfield AI',    url: 'https://higgsfield.ai',         login: 'zagaprime@gmail.com',       cost: 800,  period: 'yearly',  category: 'paid',  notes: 'AI video generation — annual plan' },
  { name: 'Base44',           url: 'https://app.base44.com/',       login: 'mikejgeorge32@gmail.com',   cost: 0,    period: 'monthly', category: 'paid',  notes: 'App development platform — plan TBD' },
  { name: 'n8n Cloud',        url: 'https://zagaprime.app.n8n.cloud/signin', login: 'zagaprime',        cost: 20,   period: 'monthly', category: 'paid',  notes: '3 active workflows, 5 to build. Automation hub.' },
  { name: 'Canva Pro',        url: 'https://canva.com',             login: 'mikejgeorge32@gmail.com',   cost: 150,  period: 'yearly',  category: 'paid',  notes: 'Design platform — annual' },
  { name: 'Adobe Creative',   url: 'https://adobe.com',             login: 'zagaprime@gmail.com',       cost: 100,  period: 'yearly',  category: 'paid',  notes: 'Creative suite — annual 100+' },
  { name: 'Lovable',          url: 'https://lovable.dev/projects/', login: '',                          cost: 20,   period: 'monthly', category: 'trial', notes: 'AI app builder — trial $20/mo' },
  { name: 'Stan Store',       url: 'https://stan.store/zagaprime',  login: 'zagaprime',                 cost: 0,    period: 'monthly', category: 'trial', notes: 'Creator storefront — free tier' },
]

export const INIT_TOOLS = [
  { name: 'Resend',        url: 'https://resend.com/',                                               category: 'Email',     notes: 'Transactional email API used across app projects' },
  { name: 'Hunter.io',     url: 'https://hunter.io/api-keys',                                        category: 'Lead Gen',  notes: 'Email finder & verification — used in Lead Gen n8n workflow' },
  { name: 'Supabase',      url: 'https://supabase.com/dashboard/org/byipswlcjhefmaklcqpd',           category: 'Database',  notes: 'PostgreSQL backend, auth & storage — org: byipswlcjhefmaklcqpd' },
  { name: 'Vercel',        url: 'https://vercel.com/zagas-projects-ef111f51',                        category: 'Hosting',   notes: 'All frontend deployments — zagas-projects-ef111f51' },
  { name: 'Instantly AI',  url: 'https://app.instantly.ai/app/settings/integrations',                category: 'Outreach',  notes: 'Cold email sequences & outreach campaigns' },
  { name: 'Hostinger',     url: 'https://hostinger.com',                                             category: 'Hosting',   notes: 'Domain registration & web hosting' },
  { name: 'Outscraper',    url: 'https://app.outscraper.cloud/api-docs#tag/businesses--poi',          category: 'Lead Gen',  notes: 'Google Maps business data scraper — used in Lead Gen workflow' },
]
