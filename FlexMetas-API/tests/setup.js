// Este arquivo roda com setupFilesAfterFramework — globals jest disponíveis
const path = require('path');
const fs   = require('fs');

const TEST_DB = path.join(__dirname, 'test-db.json');

beforeAll(() => {
  if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);
});

afterAll(() => {
  if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);
});
