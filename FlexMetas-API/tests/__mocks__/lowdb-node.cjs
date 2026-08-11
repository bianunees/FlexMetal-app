// Mock CJS do lowdb/node para Jest
const fs   = require('fs');
const path = require('path');

// Cada instância usa um arquivo JSON separado
class JSONFileSync {
  constructor(filePath) {
    this.filePath = filePath;
    // Garantir que o diretório existe
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  }
  read() {
    try {
      if (!fs.existsSync(this.filePath)) return null;
      return JSON.parse(fs.readFileSync(this.filePath, 'utf-8'));
    } catch { return null; }
  }
  write(data) {
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
  }
}

module.exports = { JSONFileSync };
