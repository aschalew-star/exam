const { generateEmbedding, querySources, enrichSources } = require('../../src/services/ragService');

jest.mock('openai', () => ({
  OpenAI: jest.fn(() => ({
    embeddings: {
      create: jest.fn().mockResolvedValue({ data: [{ embedding: [1, 2, 3] }] }),
    },
    chat: {
      completions: {
        create: jest.fn().mockResolvedValue({ choices: [{ message: { content: 'expanded query' } }] }),
      },
    },
  })),
}));

describe('RAG Service', () => {
  it('generates embedding', async () => {
    const embedding = await generateEmbedding('test');
    expect(embedding).toEqual([1, 2, 3]);
  });
});