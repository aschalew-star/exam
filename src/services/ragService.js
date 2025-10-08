const { OpenAI } = require('openai');
const { RecursiveCharacterTextSplitter } = require('langchain/text_splitter');
const { MultiVectorRetriever } = require('@langchain/community/retrievers/multi_vector');
const axios = require('axios');
const { PrismaVectorStore } = require('@langchain/community/vectorstores/prisma');
const { PrismaClient } = require('@prisma/client');
const config = require('../config/env');

const prisma = new PrismaClient();
const openai = new OpenAI({ apiKey: config.openaiApiKey });

exports.generateEmbedding = async (text) => {
  const response = await openai.embeddings.create({ model: 'text-embedding-3-large', input: text });
  return response.data[0].embedding;
};

exports.querySources = async (query, vectorStore) => {
  const splitter = new RecursiveCharacterTextSplitter({ chunkSize: 500, chunkOverlap: 50 });
  const chunks = await splitter.splitText(query);
  const retriever = new MultiVectorRetriever({ vectorStore, k: 10, metadataField: 'source_type' });
  const expanded = await expandQuery(query);
  return await retriever.getRelevantDocuments(expanded);
};

async function expandQuery(query) {
  const res = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: `Expand with synonyms and context: ${query}` }],
  });
  return res.choices[0].message.content;
}

exports.enrichSources = async (topic) => {
  const res = await axios.get(`https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(topic)}&limit=10`);
  for (const paper of res.data.data) {
    const embedding = await exports.generateEmbedding(`${paper.title} ${paper.abstract}`);
    await prisma.academicSource.upsert({
      where: { title: paper.title },
      create: { title: paper.title, authors: paper.authors.join(','), abstract: paper.abstract, source_type: 'paper', embedding },
      update: { embedding },
    });
  }
};