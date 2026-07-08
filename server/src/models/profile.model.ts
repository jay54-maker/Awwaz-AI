import mongoose, { Schema, type InferSchemaType } from 'mongoose';

export const profileFields = [
  'name',
  'age',
  'gender',
  'occupation',
  'income',
  'state',
  'district',
  'education',
  'maritalStatus',
  'farmer',
  'student',
  'widow',
  'disability',
  'landOwner',
  'preferredLanguage',
] as const;

const profileSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    name: { type: String, trim: true },
    age: { type: Number, min: 0 },
    gender: { type: String, trim: true },
    occupation: { type: String, trim: true },
    income: { type: String, trim: true },
    state: { type: String, trim: true },
    district: { type: String, trim: true },
    education: { type: String, trim: true },
    maritalStatus: { type: String, trim: true },
    farmer: { type: Boolean },
    student: { type: Boolean },
    widow: { type: Boolean },
    disability: { type: Boolean },
    landOwner: { type: Boolean },
    preferredLanguage: { type: String, enum: ['English', 'Hindi', 'Marathi'], default: 'English' },
  },
  { timestamps: true },
);

export type ProfileDocument = InferSchemaType<typeof profileSchema>;
export type ProfileField = (typeof profileFields)[number];

export const Profile = mongoose.model<ProfileDocument>('Profile', profileSchema);
