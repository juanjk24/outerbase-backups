#!/usr/bin/env node

import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

process.loadEnvFile?.(join(__dirname, '.env'));

const filePath = process.env.FILE_PATH || '';
const outputPath = process.env.OUTPUT_PATH || '';
const dirName = process.env.DIR_NAME || '';

const readFileContent = async (filePath) => {
  try {
    const content = await readFile(filePath, 'utf-8');
    return content;
  } catch (error) {
    console.error(`Error reading file at ${filePath}:`, error);
    throw error;
  }
};


readFileContent(filePath)
  .then(async (content) => {
    const { namespace, docs } = JSON.parse(content);
    const outputRoot = join(outputPath, dirName);

    for (const ns of namespace) {
      const listFiles = docs[ns.id] ?? [];

      for (const file of listFiles) {
        const folderPath = join(outputRoot, file.namespace.name);
        await mkdir(folderPath, { recursive: true });

        const targetFilePath = join(folderPath, `${file.name}.${file.type}`);

        await writeFile(targetFilePath, file.content, 'utf-8');
        console.log(`File created: ${targetFilePath}`);
      }
    }
  })
  .catch((error) => {
    console.error('Error:', error);
  });
  