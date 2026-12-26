const mongoose = require('mongoose');

module.exports = mongoose.model('Image', new mongoose.Schema({
  originalName: { type: String, required: true },
  filename: { type: String, required: true },
  size: { type: Number, required: true },
  url: { type: String, required: true },
}, { timestamps: true }));
