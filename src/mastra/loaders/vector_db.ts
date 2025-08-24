// src/ingestion/vector-db.ts
import { PgVector } from "@mastra/pg";
import { embedMany, embed } from "ai";
import { openai } from "@ai-sdk/openai";
import { MDocument } from "@mastra/rag";

// 1️ Configure PgVector store
export const vectorStore = new PgVector({
  connectionString: "postgresql://user:password@localhost:5432/mydb",
  schemaName: "mastra_vector_store", 
});

// 2️ Function to embed and store chunks
export async function storeChunksWithEmbedding(chunks: MDocument[]) {
  console.log(`Embedding and storing ${chunks.length} chunks...`);

  // Prepare texts from chunks
  const texts = chunks.map(chunk => chunk.getText()); // use instance method

  // Generate embeddings in batch
  const embeddings = await embedMany({
    model: openai.embedding("text-embedding-3-small"),
    values: texts,
  });

  // Store each chunk with its embedding
  for (let i = 0; i < chunks.length; i++) {
    const doc = chunks[i];
    const embeddingVector = embeddings[i].embedding; // array of floats

    await vectorStore.addDocument({
      vector: embeddingVector,
      text: doc.getText(),        
      metadata: doc.getMetadata() 
    });
  }

  console.log(" All chunks stored successfully!");
}

// 3️ Function to test retrieval
export async function testRetrieval(query: string, topK = 5) {
  
  const queryEmbedding = await embed({
    model: openai.embedding("text-embedding-3-small"),
    value: query,
  });

  // Search vector store
  const results = await vectorStore.similaritySearch({
    vector: queryEmbedding.embedding,
    k: topK,
  });

  console.log(`Top ${topK} results for query: "${query}"`);
  results.forEach((res, idx) => {
    console.log(`\nResult ${idx + 1}:`);
    console.log(res.text.slice(0, 300) + "...");
    console.log("Metadata:", res.metadata);
  });
}
