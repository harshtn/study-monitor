const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  rollNumber: {
    type: String,
    required: true,
  },
  year: {
    type: String,
  },
  degree: {
    type: String,
  },
  aboutProject: {
    type: String,
  },
  hobbies: {
    type: String,
  },
  certificate: {
    type: String,
  },
  internship: {
    type: String,
  },
  aboutAim: {
    type: String,
  },
  image: {
    type: String,
    required: false,
  },
}, { timestamps: true });

module.exports = mongoose.model('Member', memberSchema);
