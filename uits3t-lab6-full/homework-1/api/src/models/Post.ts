import { Schema, model, type InferSchemaType } from 'mongoose';

const postSchema = new Schema({
  userId: { type: String, required: true, trim: true, maxlength: 128 },
  username: { type: String, required: true, trim: true, maxlength: 80 },
  caption: { type: String, required: true, trim: true, minlength: 1, maxlength: 600 },
  mediaUrl: { type: String, trim: true, maxlength: 2048 },
  mediaType: { type: String, enum: ['image', 'video'], required: false },
  likes: { type: Number, default: 0, min: 0 },
  comments: { type: Number, default: 0, min: 0 }
}, { timestamps: true, versionKey: false });

postSchema.index({ createdAt: -1 });

export type PostDocument = InferSchemaType<typeof postSchema> & { _id: string };
export const Post = model('Post', postSchema);
