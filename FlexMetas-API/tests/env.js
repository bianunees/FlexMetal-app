// Setar variáveis de ambiente ANTES de qualquer require do código
const path = require('path');
process.env.TEST_DB_PATH = path.join(__dirname, 'test-db.json');
process.env.TEST_DB_DIR  = __dirname;
