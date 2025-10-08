const ngram = require('ngram');
const { OpenAI } = require('openai');
const { Copyleaks } = require('copyleaks-js');
const tf = require('@tensorflow/tfjs');
const { PrismaClient } = require('@prisma/client');
const { generateEmbedding } = require('./ragService');
const config = require('../config/env');
const { ChaCha20Poly1305 } = require('@stablelib/chacha20poly1305');

const prisma = new PrismaClient();
const openai = new OpenAI({ apiKey: config.openaiApiKey });
const copyleaks = new Copyleaks(config.copyleaksApiKey || '');
const model = tf.loadLayersModel(`file://${config.mlModelPath}/model.json`);
const cipher = new ChaCha20Poly1305(config.encryptionKey);

exports.checkPlagiarism = async (text) => {
  try {
    const encryptedText = cipher.encrypt(Buffer.from(text)).toString('hex');
    const embedding = await generateEmbedding(text);
    const similar = await prisma.$queryRaw`SELECT title, 1 - (embedding <=> ARRAY[${embedding}]) AS similarity FROM "AcademicSource" ORDER BY similarity DESC LIMIT 5`;

    const ngramsText = ngram(4, text);
    let overlapScore = 0;
    for (const source of similar) {
      const sourceNgrams = ngram(4, source.full_text || '');
      overlapScore += (ngramsText.filter(ng => sourceNgrams.includes(ng)).length / ngramsText.length) * 0.3;
    }

    const aiRes = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'system', content: 'Detect plagiarism/AI-generation with confidence (0-1) and explain.' }, { role: 'user', content: text }],
    });
    const aiScore = parseFloat(aiRes.choices[0].message.content.match(/\d+\.\d+/)?.[0] || '0');

    let copyleaksScore = 0;
    if (config.copyleaksApiKey) {
      const scan = await copyleaks.submitText({ text: encryptedText });
      copyleaksScore = (await copyleaks.getResults(scan.processId)).results[0]?.percent || 0;
    }

    const inputTensor = tf.tensor2d([embedding], [1, 1536]);
    const mlScore = (await model).predict(inputTensor).dataSync()[0];

    const finalScore = Math.max(similar[0]?.similarity || 0, overlapScore, aiScore, copyleaksScore / 100, mlScore);
    return { score: finalScore, flagged_sections: similar, isAiGenerated: aiScore > 0.7, copyleaksScore, mlScore };
  } catch (error) {
    console.error('Plagiarism check failed:', error);
    throw error;
  }
};