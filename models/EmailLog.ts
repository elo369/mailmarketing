import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IEmailLog extends Document {
  _id: mongoose.Types.ObjectId
  userId: string
  campaignId: string
  leadId: string
  leadEmail: string
  subject: string
  status: 'queued' | 'sent' | 'opened' | 'clicked' | 'bounced' | 'failed' | 'unsubscribed'
  trackingId: string
  sentAt?: Date
  openedAt?: Date
  clickedAt?: Date
  errorMessage?: string
  clickedLinks: string[]
  openCount: number
  createdAt: Date
  updatedAt: Date
}

const EmailLogSchema = new Schema<IEmailLog>(
  {
    userId: { type: String, required: true, index: true },
    campaignId: { type: String, required: true, index: true },
    leadId: { type: String, required: true },
    leadEmail: { type: String, required: true, lowercase: true },
    subject: { type: String, required: true },
    status: {
      type: String,
      enum: ['queued', 'sent', 'opened', 'clicked', 'bounced', 'failed', 'unsubscribed'],
      default: 'queued',
    },
    trackingId: { type: String, required: true, unique: true, index: true },
    sentAt: { type: Date },
    openedAt: { type: Date },
    clickedAt: { type: Date },
    errorMessage: { type: String },
    clickedLinks: [{ type: String }],
    openCount: { type: Number, default: 0 },
  },
  { timestamps: true }
)

EmailLogSchema.index({ campaignId: 1, status: 1 })
EmailLogSchema.index({ userId: 1, createdAt: -1 })

const EmailLog: Model<IEmailLog> =
  mongoose.models.EmailLog || mongoose.model<IEmailLog>('EmailLog', EmailLogSchema)
export default EmailLog
