#!/usr/bin/env node
/**
 * Seed script - run with: node scripts/seed.js
 * Or: npm run seed
 * Requires MONGODB_URI in .env
 */

require('dotenv').config({ path: '.env.local' })
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mailforge'

async function main() {
  console.log('🌱 Connecting to MongoDB...')
  await mongoose.connect(MONGODB_URI)
  console.log('✅ Connected')

  // ── Schemas (inline for standalone script) ──────────────────────────────
  const UserSchema = new mongoose.Schema({ name: String, email: String, password: String, role: String, plan: String, emailsUsedThisMonth: Number, emailsLimit: Number, settings: mongoose.Schema.Types.Mixed }, { timestamps: true })
  const LeadSchema = new mongoose.Schema({ userId: String, firstName: String, lastName: String, email: String, company: String, title: String, phone: String, niche: String, tags: [String], status: String, notes: String }, { timestamps: true })
  const TemplateSchema = new mongoose.Schema({ userId: String, name: String, subject: String, body: String, niche: String, tone: String, offer: String, tags: [String], isAIGenerated: Boolean, usageCount: Number }, { timestamps: true })
  const CampaignSchema = new mongoose.Schema({ userId: String, name: String, description: String, templateId: String, leadIds: [String], status: String, settings: mongoose.Schema.Types.Mixed, stats: mongoose.Schema.Types.Mixed }, { timestamps: true })
  const EmailLogSchema = new mongoose.Schema({ userId: String, campaignId: String, leadId: String, leadEmail: String, subject: String, status: String, trackingId: String, sentAt: Date, openedAt: Date, openCount: Number, clickedLinks: [String] }, { timestamps: true })

  const User = mongoose.models.User || mongoose.model('User', UserSchema)
  const Lead = mongoose.models.Lead || mongoose.model('Lead', LeadSchema)
  const Template = mongoose.models.Template || mongoose.model('Template', TemplateSchema)
  const Campaign = mongoose.models.Campaign || mongoose.model('Campaign', CampaignSchema)
  const EmailLog = mongoose.models.EmailLog || mongoose.model('EmailLog', EmailLogSchema)

  // ── Clear existing seed data ─────────────────────────────────────────────
  console.log('🧹 Clearing old seed data...')
  await User.deleteMany({ email: 'demo@mailforge.io' })

  // ── Create demo user ──────────────────────────────────────────────────────
  console.log('👤 Creating demo user...')
  const password = await bcrypt.hash('password123', 12)
  const user = await User.create({
    name: 'Alex Johnson',
    email: 'demo@mailforge.io',
    password,
    role: 'admin',
    plan: 'pro',
    emailsUsedThisMonth: 142,
    emailsLimit: 5000,
    settings: {
      emailProvider: 'resend',
      fromEmail: 'alex@mailforge.io',
      fromName: 'Alex at MailForge',
      replyTo: 'alex@mailforge.io',
    },
  })
  const userId = user._id.toString()
  console.log(`   ✅ User: demo@mailforge.io / password123`)

  // ── Create leads ──────────────────────────────────────────────────────────
  console.log('👥 Creating leads...')
  const leadsData = [
    { firstName: 'Sarah', lastName: 'Chen', email: 'sarah.chen@techstartup.io', company: 'TechStartup', title: 'Head of Growth', niche: 'SaaS', tags: ['saas', 'growth'], status: 'new' },
    { firstName: 'Marcus', lastName: 'Williams', email: 'marcus@ecomstore.com', company: 'EcomStore', title: 'CEO', niche: 'E-commerce', tags: ['ecom', 'founder'], status: 'contacted' },
    { firstName: 'Priya', lastName: 'Patel', email: 'priya.patel@ventures.co', company: 'Patel Ventures', title: 'Managing Partner', niche: 'Finance', tags: ['finance', 'investor'], status: 'replied' },
    { firstName: 'James', lastName: 'O\'Brien', email: 'james@digitalagency.io', company: 'Digital Agency Co', title: 'Founder', niche: 'Marketing Agency', tags: ['agency', 'digital'], status: 'new' },
    { firstName: 'Lisa', lastName: 'Thompson', email: 'lisa.t@realestatepro.com', company: 'RealEstate Pro', title: 'Director', niche: 'Real Estate', tags: ['realestate'], status: 'new' },
    { firstName: 'David', lastName: 'Kim', email: 'david@saasplatform.io', company: 'SaaS Platform', title: 'CTO', niche: 'SaaS', tags: ['saas', 'tech'], status: 'converted' },
    { firstName: 'Emma', lastName: 'Rodriguez', email: 'emma@healthtech.co', company: 'HealthTech', title: 'COO', niche: 'Healthcare', tags: ['health', 'tech'], status: 'new' },
    { firstName: 'Alex', lastName: 'Nguyen', email: 'alex.n@edtech.io', company: 'EdTech Solutions', title: 'VP Sales', niche: 'Education', tags: ['edtech', 'sales'], status: 'contacted' },
    { firstName: 'Rachel', lastName: 'Foster', email: 'rachel@consultgroup.com', company: 'Consult Group', title: 'Senior Consultant', niche: 'Consulting', tags: ['consulting'], status: 'new' },
    { firstName: 'Tom', lastName: 'Anderson', email: 'tom.a@fintech.io', company: 'FinTech Inc', title: 'CEO', niche: 'Finance', tags: ['fintech', 'founder'], status: 'new' },
    { firstName: 'Nina', lastName: 'Sharma', email: 'nina@growthco.io', company: 'GrowthCo', title: 'Marketing Lead', niche: 'SaaS', tags: ['saas', 'marketing'], status: 'new' },
    { firstName: 'Chris', lastName: 'Baker', email: 'chris.baker@logistics.com', company: 'Baker Logistics', title: 'Operations Manager', niche: 'Consulting', tags: ['logistics', 'ops'], status: 'new' },
  ]

  const createdLeads = await Lead.insertMany(leadsData.map(l => ({ ...l, userId })))
  console.log(`   ✅ ${createdLeads.length} leads created`)

  // ── Create templates ───────────────────────────────────────────────────────
  console.log('📝 Creating templates...')
  const templates = await Template.insertMany([
    {
      userId,
      name: 'SaaS Cold Outreach v1',
      subject: 'Quick question about {{company}}\'s growth strategy',
      body: `Hi {{firstName}},

I noticed {{company}} has been scaling quickly in the {{niche}} space — congrats on the traction.

I work with SaaS founders to reduce churn by identifying the exact drop-off points in their onboarding. Most teams we work with see a 20-35% improvement in trial-to-paid conversion within 90 days.

Would it make sense to have a 15-minute call this week to see if there's a fit? I can share a few quick wins specific to {{company}}'s stage.

Best,
{{senderName}}`,
      niche: 'SaaS',
      tone: 'professional',
      offer: 'Reduce churn and improve trial-to-paid conversion',
      tags: ['saas', 'cold-outreach'],
      isAIGenerated: true,
      usageCount: 23,
    },
    {
      userId,
      name: 'Agency Intro - Bold',
      subject: 'Doubling {{company}}\'s leads in 60 days',
      body: `Hey {{firstName}},

Direct question: is {{company}} happy with its current lead flow, or is there room to grow?

We've helped 3 agencies in the {{niche}} space double their qualified pipeline in under 60 days using a combination of targeted outreach and AI-personalized follow-ups.

No fluff — just results. I have 20 minutes open Thursday or Friday if you want to see the exact playbook we used.

— {{senderName}}`,
      niche: 'Marketing Agency',
      tone: 'bold',
      offer: 'Double qualified lead pipeline in 60 days',
      tags: ['agency', 'bold'],
      isAIGenerated: true,
      usageCount: 12,
    },
    {
      userId,
      name: 'E-commerce Revenue Boost',
      subject: 'Noticed something on {{company}}\'s site',
      body: `Hi {{firstName}},

I was browsing {{company}}'s site and noticed you might be leaving some revenue on the table with your checkout flow.

We specialize in helping e-commerce brands recover abandoned carts and increase average order value. Our clients typically see a 15-25% revenue lift in the first month.

I put together a quick 2-minute loom video with 3 specific improvements for {{company}}. Want me to send it over?

Best,
{{senderName}}`,
      niche: 'E-commerce',
      tone: 'friendly',
      offer: 'Increase e-commerce revenue through checkout optimization',
      tags: ['ecom', 'revenue'],
      isAIGenerated: false,
      usageCount: 8,
    },
  ])
  console.log(`   ✅ ${templates.length} templates created`)

  // ── Create campaigns ───────────────────────────────────────────────────────
  console.log('📧 Creating campaigns...')
  const saasLeadIds = createdLeads.filter(l => l.niche === 'SaaS' || l.niche === 'Marketing Agency').map(l => l._id.toString())
  const allLeadIds = createdLeads.map(l => l._id.toString())

  const campaigns = await Campaign.insertMany([
    {
      userId,
      name: 'Q3 SaaS Founders Outreach',
      description: 'Targeting SaaS founders and growth leads for our onboarding optimization service',
      templateId: templates[0]._id.toString(),
      leadIds: saasLeadIds,
      status: 'completed',
      startedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      settings: { delayBetweenEmails: 3000, dailyLimit: 100, trackOpens: true, trackClicks: true },
      stats: { total: saasLeadIds.length, sent: saasLeadIds.length, opened: 3, clicked: 1, bounced: 0, unsubscribed: 0, failed: 0 },
    },
    {
      userId,
      name: 'Agency Pipeline Builder',
      description: 'Bold outreach to agency owners and marketing directors',
      templateId: templates[1]._id.toString(),
      leadIds: allLeadIds,
      status: 'active',
      startedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      settings: { delayBetweenEmails: 5000, dailyLimit: 50, trackOpens: true, trackClicks: true },
      stats: { total: allLeadIds.length, sent: 4, opened: 2, clicked: 0, bounced: 0, unsubscribed: 0, failed: 0 },
    },
    {
      userId,
      name: 'E-com Black Friday Prep',
      description: 'Reaching out to e-commerce brands before peak season',
      templateId: templates[2]._id.toString(),
      leadIds: createdLeads.filter(l => l.niche === 'E-commerce').map(l => l._id.toString()),
      status: 'draft',
      settings: { delayBetweenEmails: 3000, dailyLimit: 100, trackOpens: true, trackClicks: true },
      stats: { total: 1, sent: 0, opened: 0, clicked: 0, bounced: 0, unsubscribed: 0, failed: 0 },
    },
  ])
  console.log(`   ✅ ${campaigns.length} campaigns created`)

  // ── Create email logs ──────────────────────────────────────────────────────
  console.log('📊 Creating email logs...')
  const now = new Date()
  const logs = []

  // Completed campaign logs
  for (let i = 0; i < saasLeadIds.length; i++) {
    const lead = createdLeads.find(l => l._id.toString() === saasLeadIds[i])
    if (!lead) continue
    const sentAt = new Date(now.getTime() - (7 - Math.floor(i / 2)) * 24 * 60 * 60 * 1000)
    const status = i < 3 ? 'opened' : i === 3 ? 'clicked' : 'sent'
    logs.push({
      userId,
      campaignId: campaigns[0]._id.toString(),
      leadId: lead._id.toString(),
      leadEmail: lead.email,
      subject: `Quick question about ${lead.company}'s growth strategy`,
      status,
      trackingId: Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2),
      sentAt,
      openedAt: status === 'opened' || status === 'clicked' ? new Date(sentAt.getTime() + 3600000) : undefined,
      clickedAt: status === 'clicked' ? new Date(sentAt.getTime() + 7200000) : undefined,
      openCount: status === 'opened' ? 1 : status === 'clicked' ? 2 : 0,
    })
  }

  // Active campaign logs
  const activeLeads = createdLeads.slice(0, 4)
  for (let i = 0; i < activeLeads.length; i++) {
    const lead = activeLeads[i]
    const sentAt = new Date(now.getTime() - (4 - i) * 3600000)
    const status = i < 2 ? 'opened' : 'sent'
    logs.push({
      userId,
      campaignId: campaigns[1]._id.toString(),
      leadId: lead._id.toString(),
      leadEmail: lead.email,
      subject: `Doubling ${lead.company}'s leads in 60 days`,
      status,
      trackingId: Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2),
      sentAt,
      openedAt: status === 'opened' ? new Date(sentAt.getTime() + 1800000) : undefined,
      openCount: status === 'opened' ? 1 : 0,
    })
  }

  await EmailLog.insertMany(logs)
  console.log(`   ✅ ${logs.length} email logs created`)

  // ── Summary ────────────────────────────────────────────────────────────────
  console.log('\n🎉 Seed complete!')
  console.log('─'.repeat(40))
  console.log('Login credentials:')
  console.log('  Email:    demo@mailforge.io')
  console.log('  Password: password123')
  console.log('─'.repeat(40))
  console.log(`  Users:     1`)
  console.log(`  Leads:     ${createdLeads.length}`)
  console.log(`  Templates: ${templates.length}`)
  console.log(`  Campaigns: ${campaigns.length}`)
  console.log(`  Logs:      ${logs.length}`)
  console.log('─'.repeat(40))

  await mongoose.disconnect()
  process.exit(0)
}

main().catch(err => {
  console.error('❌ Seed failed:', err)
  process.exit(1)
})
