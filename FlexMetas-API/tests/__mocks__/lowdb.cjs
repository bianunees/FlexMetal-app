// Mock CJS do lowdb para Jest (que não suporta ESM nativo)
const path = require('path');
const fs   = require('fs');

class Low {
  constructor(adapter, defaults) {
    this.adapter = adapter;
    this.data    = defaults || {};
  }
  read()  { this.data = this.adapter.read() || this.data; }
  write() { this.adapter.write(this.data); }
}

module.exports = { Low };
