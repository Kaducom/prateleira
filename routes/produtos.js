const express = require("express");
const router = express.Router();
const Produto = require("../models/Produto");
const multer = require("multer");

const storage = multer.diskStorage({
    destination: "uploads/",
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const upload = multer({ storage });

router.post("/", upload.single("imagem"), async (req, res) => {
    try {
        const { nome, dataValidade, diasAntes, preVencimento } = req.body;

        const dataRetirada = new Date(dataValidade);
        dataRetirada.setDate(dataRetirada.getDate() - Number(diasAntes));

        const produto = new Produto({
            nome,
            imagem: req.file ? req.file.filename : null,
            dataValidade,
            dataRetirada,
            preVencimento: preVencimento === "on"
        });

        await produto.save();
        res.json(produto);
    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
});

router.get("/", async (req, res) => {
    try {
        const produtos = await Produto.find();
        res.json(produtos);
    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
});

module.exports = router;
