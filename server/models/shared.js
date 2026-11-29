export function toJSON(doc, ret) {
  ret.id = String(ret._id);
  delete ret._id;
  delete ret.__v;
  return ret;
}
export const genres = ['fiction', 'non-fiction', 'science', 'history', 'fantasy', 'other'];
export const yearRules = { type: Number, min: 1000, max: new Date().getFullYear(), validate: Number.isInteger };
