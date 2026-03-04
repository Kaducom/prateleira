const mongoose = require("mongoose");

const ProdutoSchema = new mongoose.Schema({
    nome: String,
    imagem: String,
    dataValidade: Date,
    dataRetirada: Date,
    preVencimento: Boolean
});

module.exports = mongoose.model("Produto", ProdutoSchema);
