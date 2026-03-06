const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema({
  nome: {
    type: String,
    required: true
  },
  validade: {
    type: Date,
    required: true
  },
  diasAntesRemover: {
    type: Number,
    required: true
  },
  imagem: {
  type: String
},
  criadoEm: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Item", itemSchema);