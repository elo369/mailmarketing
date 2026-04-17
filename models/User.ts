import mongoose, { Schema, Document, Model } from 'mongoose'
import bcrypt from 'bcryptjs'

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId
  name: string
  email: string
  password?: string
  image?: string
  role: 'admin' | 'user'
  plan: 'free' | 'pro' | 'agency'
  emailsUsedThisMonth: number
  emailsLimit: number
  settings: {
    smtpHost?: string
    smtpPort?: number
    smtpUser?: string
    smtpPass?: string
    resendApiKey?: string
    emailProvider: 'smtp' | 'resend'
    fromEmail?: string
    fromName?: string
    replyTo?: string
    signature?: string
  }
  createdAt: Date
  updatedAt: Date
  comparePassword(password: string): Promise<boolean>
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, select: false },
    image: { type: String },
    role: { type: String, enum: ['admin', 'user'], default: 'user' },
    plan: { type: String, enum: ['free', 'pro', 'agency'], default: 'free' },
    emailsUsedThisMonth: { type: Number, default: 0 },
    emailsLimit: { type: Number, default: 500 },
    settings: {
      smtpHost: String,
      smtpPort: Number,
      smtpUser: String,
      smtpPass: String,
      resendApiKey: String,
      emailProvider: { type: String, enum: ['smtp', 'resend'], default: 'resend' },
      fromEmail: String,
      fromName: String,
      replyTo: String,
      signature: String,
    },
  },
  {
    timestamps: true,
  }
)

UserSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

UserSchema.methods.comparePassword = async function (password: string): Promise<boolean> {
  if (!this.password) return false
  return bcrypt.compare(password, this.password)
}

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema)
export default User
