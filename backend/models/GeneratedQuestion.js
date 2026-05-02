const mongoose = require('mongoose');

const generatedQuestionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    normalizedQuestion: { type: String, required: true, unique: true, index: true },
    options: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length === 4
      }
    },
    answer: { type: String, required: true, trim: true },
    topic: { type: String, required: true, trim: true, index: true },
    difficulty: { type: String, required: true, trim: true, index: true }
  },
  { timestamps: true }
);

generatedQuestionSchema.index({ topic: 1, difficulty: 1 });

module.exports = mongoose.model('GeneratedQuestion', generatedQuestionSchema);
