import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const messageSchema = new Schema(
  {
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true },
);

const conversationSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, default: 'New conversation' },
    language: { type: String, enum: ['English', 'Hindi', 'Marathi'], default: 'English' },
    messages: [messageSchema],
  },
  { timestamps: true },
);

export type ConversationDocument = InferSchemaType<typeof conversationSchema>;
export const Conversation = mongoose.model<ConversationDocument>('Conversation', conversationSchema);
