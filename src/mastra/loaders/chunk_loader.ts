
import { MDocument } from "@mastra/rag";

// Define shape of what .chunk() returns
type LangChainDoc = {
  pageContent: string;
  metadata: Record<string, any>;
}

export async function chunkLetters(documents: MDocument[]): Promise<MDocument[]> {
  const allChunks: MDocument[] = [];

  for (const doc of documents) {
    const rawChunks = await doc.chunk({
      strategy: "recursive",
      maxSize: 1000,
      overlap: 200,
      stripWhitespace: true,
      addStartIndex: true,
    });

    
    const typedChunks = rawChunks as unknown as LangChainDoc[];

    //  Convert each to MDocument with correct `metadata` key
    const mChunks = typedChunks.map((chunk) =>
      new MDocument({
        docs: [
          {
            text: chunk.pageContent,
            metadata: chunk.metadata, 
          },
        ],
        type: "text",
      })
    );

    allChunks.push(...mChunks);
  }

  console.log(` Chunked ${documents.length} documents into ${allChunks.length} chunks.`);
  return allChunks;
}