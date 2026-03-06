const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./avisai.db');

db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS produtos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT,
            foto TEXT,
            validade TEXT,
            dias_aviso INTEGER
        )
    `);
});

module.exports = db;
