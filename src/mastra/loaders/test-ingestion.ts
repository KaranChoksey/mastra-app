// src/ingestion/test-ingestion.ts
import fs from "fs";
import path from "path";
import { loadPDFasMDocuments } from "./pdf_loader";
import { chunkLetters } from "./chunk_loader";

async function testIngestion() {
  console.log(" Starting ingestion test...\n");

  try {
    
    const folderPath = "../../../data/berkshire_hathaway_letters/Berkshire_Hathaway_Shareholder_Letters";
    //const folderPath = path.join(process.cwd(), "data/berkshire_hathaway_letters/Berkshire_Hathaway_Shareholder_Letters");
    console.log(` Scanning folder: ${path.resolve(folderPath)}\n`);

    // Check if folder exists
    if (!fs.existsSync(folderPath)) {
      console.error(` Folder not found: ${folderPath}`);
      return;
    }

    // Read all files in the folder
    const files = fs.readdirSync(folderPath);
    const pdfFiles = files
      .filter(file => {
        const ext = path.extname(file).toLowerCase();
        return ext === ".pdf";
      });

    if (pdfFiles.length === 0) {
      console.log(" No PDF files found in the folder.");
      return;
    }

    console.log(` Found ${pdfFiles.length} PDF(s). Loading and chunking...\n`);

    const allChunks: any[] = [];

    // Process each PDF file
    for (const pdfFile of pdfFiles) {
      const filePath = path.join(folderPath, pdfFile);
      console.log(`→ Loading: ${pdfFile}`);

      const docs = await loadPDFasMDocuments(filePath);
      const chunks = await chunkLetters(docs);

      console.log(`  → Created ${chunks.length} chunks\n`);
      allChunks.push(...chunks);
    }

    console.log(` Ingestion complete. Generated ${allChunks.length} total chunks.\n`);

    // Preview the first chunk
    if (allChunks.length > 0) {
      const firstText = allChunks[0].getText();
      const firstMeta = allChunks[0].getMetadata();

      console.log(" First chunk preview:");
      console.log(firstText.slice(0, 300) + "...\n");

      console.log("_MetaData:");
      console.log(firstMeta);
    }
  } catch (err) {
    console.error(" Error:", err instanceof Error ? err.message : err);
  }
}

testIngestion();