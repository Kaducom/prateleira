console.log("ESTOU NO SERVER CERTO 🔥🔥🔥");

const dns = require("dns");
dns.setServers(["8.8.8.8"]);

require("dotenv").config();

const express = require("express");
const path = require("path")
const multer = require("multer");
const mongoose = require("mongoose");
const cors = require("cors");
const Item = require("./models/item");

const app = express();
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));
app.use(express.static(path.join(__dirname, "public")))

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

console.log("URI:", process.env.MONGO_URI);
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// 📦 Criar item
app.post("/api/itens", upload.single("imagem"), async (req, res) => {
  try {

    const imagem = req.file ? req.file.filename : null;

    const novoItem = new Item({
      nome: req.body.nome,
      validade: req.body.validade,
      diasAntesRemover: req.body.diasAntesRemover,
      imagem: imagem
    });

    const salvo = await novoItem.save();

    res.status(201).json(salvo);

  } catch (erro) {
    res.status(500).json({ erro: erro.message });
  }
});

// 📋 Listar itens
app.get("/api/alertas", async (req, res) => {
  try {
    const itens = await Item.find();

    const itensComStatus = itens.map(item => {

      const validade = new Date(item.validade);

const hojeSemHora = new Date();
hojeSemHora.setHours(0,0,0,0);

const validadeSemHora = new Date(validade);
validadeSemHora.setHours(0,0,0,0);

const diff = validadeSemHora.getTime() - hojeSemHora.getTime();
const diasRestantes = Math.floor(diff / (1000 * 60 * 60 * 24));

      let status = "normal";
      if (diasRestantes < 0) {
        status = "vencido";
      } else if (diasRestantes <= item.diasAntesRemover) {
        status = "alerta";
      }

      return {
        ...item._doc,
        diasRestantes,
        status
      };
    });

    // Ordenação inteligente
    itensComStatus.sort((a, b) => {
      const prioridade = { vencido: 0, alerta: 1, normal: 2 };
      return prioridade[a.status] - prioridade[b.status];
    });

    res.json(itensComStatus);
  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
});
// deletar itens 

app.delete("/api/itens/:id", async (req, res) => {
  try {
    await Item.findByIdAndDelete(req.params.id);
    res.json({ mensagem: "Item removido com sucesso" });
  } catch (erro) {
    res.status(500).json({ erro: "Erro ao remover item" });
  }
});

// ✏️ Atualizar item
app.put("/api/itens/:id", async (req, res) => {
  try {
    const itemAtualizado = await Item.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(itemAtualizado);
  } catch (error) {
    res.status(400).json({ erro: error.message });
  }
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("=============================FUNCIONANDO=================================");

app.listen(3000, "0.0.0.0", () => {
  console.log("🚀 3000");
});

  })
  .catch(err => {
    console.log("❌ Erro ao conectar:", err);
  });
