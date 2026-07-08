import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const eligibilityRulesSchema = new Schema(
  {
    summary: { type: String, required: true, trim: true },
    criteria: [{ type: String, required: true, trim: true }],
  },
  { _id: false },
);

const schemeSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 3, maxlength: 160 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be URL friendly'],
    },
    category: { type: String, required: true, trim: true, index: true },
    description: { type: String, required: true, trim: true, minlength: 20 },
    state: { type: String, required: true, trim: true, index: true },
    benefits: [{ type: String, required: true, trim: true }],
    eligibilityRules: { type: eligibilityRulesSchema, required: true },
    requiredDocuments: [{ type: String, required: true, trim: true }],
    applicationSteps: [{ type: String, required: true, trim: true }],
    officialWebsite: {
      type: String,
      required: true,
      trim: true,
      match: [/^https?:\/\/.+/i, 'Official website must be a valid URL'],
    },
    isCentralScheme: { type: Boolean, required: true, index: true },
    incomeLimit: { type: Number, min: 0 },
    minimumAge: { type: Number, min: 0, max: 120 },
    maximumAge: { type: Number, min: 0, max: 120 },
    occupation: [{ type: String, trim: true }],
    gender: { type: String, enum: ['Any', 'Male', 'Female', 'Other'], default: 'Any' },
    student: { type: Boolean, default: false },
    farmer: { type: Boolean, default: false },
    widow: { type: Boolean, default: false },
    disability: { type: Boolean, default: false },
    landOwner: { type: Boolean, default: false },
    caste: [{ type: String, trim: true }],
    documents: [{ type: String, trim: true }],
  },
  { timestamps: true },
);

schemeSchema.index({ slug: 1 }, { unique: true });
schemeSchema.index({ category: 1, state: 1 });
schemeSchema.index({ isCentralScheme: 1, category: 1 });
schemeSchema.index({ farmer: 1, student: 1, widow: 1, disability: 1 });

schemeSchema.pre('validate', function normalizeDocuments(next) {
  if (!this.documents?.length && this.requiredDocuments?.length) {
    this.documents = [...this.requiredDocuments];
  }
  next();
});

export type SchemeDocument = InferSchemaType<typeof schemeSchema>;
export type SchemeInput = Omit<SchemeDocument, 'createdAt' | 'updatedAt'>;

export const Scheme = mongoose.model<SchemeDocument>('Scheme', schemeSchema);
