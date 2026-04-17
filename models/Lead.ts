import mongoose, { Schema, Document, Model } from 'mongoose'

export interface ILead extends Document {
  _id: mongoose.Types.ObjectId
  userId: string
  firstName: string
  lastName: string
  email: string
  company?: string
  title?: string
  phone?: string
  website?: string
  linkedIn?: string
  niche?: string
  tags: string[]
  status: 'new' | 'contacted' | 'replied' | 'converted' | 'unsubscribed' | 'bounced'
  notes?: string
  customFields: Record<string, string>
  lastContactedAt?: Date
  createdAt: Date
  updatedAt: Date
  fullName: string
}

const LeadSchema = new Schema<ILead>(
  {
    userId: { type: String, required: true, index: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, trim: true, default: '' },
    email: { type: String, required: true, lowercase: true, trim: true },
    company: { type: String, trim: true },
    title: { type: String, trim: true },
    phone: { type: String, trim: true },
    website: { type: String, trim: true },
    linkedIn: { type: String, trim: true },
    niche: { type: String, trim: true },
    tags: [{ type: String, trim: true }],
    status: {
      type: String,
      enum: ['new', 'contacted', 'replied', 'converted', 'unsubscribed', 'bounced'],
      default: 'new',
    },
    notes: { type: String },
    customFields: { type: Map, of: String, default: {} },
    lastContactedAt: { type: Date },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
)

LeadSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`.trim()
})

// Compound index for unique email per user
LeadSchema.index({ userId: 1, email: 1 }, { unique: true })
LeadSchema.index({ userId: 1, status: 1 })
LeadSchema.index({ userId: 1, tags: 1 })

const Lead: Model<ILead> = mongoose.models.Lead || mongoose.model<ILead>('Lead', LeadSchema)
export default Lead
