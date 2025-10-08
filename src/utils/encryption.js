const { ChaCha20Poly1305 } = require('@stablelib/chacha20poly1305');
const config = require('../config/env');

const cipher = new ChaCha20Poly1305(config.encryptionKey);

exports.encryptData = (data) => cipher.encrypt(data).toString('hex');
exports.decryptData = (encrypted) => cipher.decrypt(Buffer.from(encrypted, 'hex'));