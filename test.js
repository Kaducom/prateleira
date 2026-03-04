const { MongoClient } = require("mongodb");

const uri = "mongodb+srv://kaducom:020406cadu@prateleira.ie6fcs9.mongodb.net/?retryWrites=true&w=majority";

async function run() {
  try {
    const client = new MongoClient(uri);
    await client.connect();
    console.log("✅ Conectou com sucesso usando MongoClient!");
    await client.close();
  } catch (err) {
    console.error("❌ Erro:", err);
  }
}

run();