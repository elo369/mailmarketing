import mongoose, { Schema, Document, Model } from 'mongoose'

export interface ITemplate extends Document {
  _id: mongoose.Types.ObjectId
  userId: string
  name: string
  subject: string
  body: string
  niche?: string
  tone?: string
  offer?: string
  tags: string[]
  isAIGenerated: boolean
  usageCount: number
  createdAt: Date
  updatedAt: Date
}

const TemplateSchema = new Schema<ITemplate>(
  {
    userId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    subject: { type: String, required: true },
    body: { type: String, required: true },
    niche: { type: String },
    tone: { type: String },
    offer: { type: String },
    tags: [{ type: String }],
    isAIGenerated: { type: Boolean, default: false },
    usageCount: { type: Number, default: 0 },
  },
  { timestamps: true }
)

const Template: Model<ITemplate> =
  mongoose.models.Template || mongoose.model<ITemplate>('Template', TemplateSchema)
export default Template
