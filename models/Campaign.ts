import mongoose, { Schema, Document, Model } from 'mongoose'

export interface ICampaign extends Document {
  userId: string
  name: string
  description?: string
  templateId: string
  leadIds: string[]
  status: 'draft' | 'scheduled' | 'active' | 'paused' | 'completed' | 'failed'
  scheduledAt?: Date
  startedAt?: Date
  completedAt?: Date
  settings: {
    delayBetweenEmails: number // ms
    dailyLimit: number
    trackOpens: boolean
    trackClicks: boolean
    fromEmail?: string
    fromName?: string
    replyTo?: string
  }
  stats: {
    total: number
    sent: number
    opened: number
    clicked: number
    bounced: number
    unsubscribed: number
    failed: number
  }
  createdAt: Date
  updatedAt: Date
}

const CampaignSchema = new Schema<ICampaign>(
  {
    userId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String },
    templateId: { type: String, required: true },
    leadIds: [{ type: String }],
    status: {
      type: String,
      enum: ['draft', 'scheduled', 'active', 'paused', 'completed', 'failed'],
      default: 'draft',
    },
    scheduledAt: { type: Date },
    startedAt: { type: Date },
    completedAt: { type: Date },
    settings: {
      delayBetweenEmails: { type: Number, default: 3000 },
      dailyLimit: { type: Number, default: 100 },
      trackOpens: { type: Boolean, default: true },
      trackClicks: { type: Boolean, default: true },
      fromEmail: String,
      fromName: String,
      replyTo: String,
    },
    stats: {
      total: { type: Number, default: 0 },
      sent: { type: Number, default: 0 },
      opened: { type: Number, default: 0 },
      clicked: { type: Number, default: 0 },
      bounced: { type: Number, default: 0 },
      unsubscribed: { type: Number, default: 0 },
      failed: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
)

const Campaign: Model<ICampaign> =
  mongoose.models.Campaign || mongoose.model<ICampaign>('Campaign', CampaignSchema)
export default Campaign
