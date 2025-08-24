import fs from "fs";
import pdf from "pdf-parse";
import { MDocument } from "@mastra/rag";

export async function loadPDFasMDocuments(filePath: string): Promise<MDocument[]> {
  const buffer = fs.readFileSync(filePath);
  const data = await pdf(buffer);

  // Create a single MDocument with one "doc" entry
  return [
    new MDocument({
      docs: [
        {
          text: data.text, // PDF text content
          metadata: {
            source: filePath,
            type: "berkshire_letter",
          },
        },
      ],
      type: "text", // document type
    }),
  ];
}

