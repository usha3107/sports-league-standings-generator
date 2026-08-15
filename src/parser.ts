import * as fs from 'fs';
import * as path from 'path';
import { Match } from './types';

export function parseMatchFile(filePath: string): Match[] {
  const absolutePath = path.isAbsolute(filePath)
    ? filePath
    : path.join(process.cwd(), filePath);

  if (!fs.existsSync(absolutePath)) {
    throw new Error(`Input file not found: ${filePath}`);
  }

  try {
    const fileContent = fs.readFileSync(absolutePath, 'utf-8');
    const data = JSON.parse(fileContent);

    if (!Array.isArray(data)) {
      throw new Error(`Invalid data format in ${filePath}: Expected an array of matches.`);
    }

    return data as Match[];
  } catch (error: any) {
    if (error instanceof SyntaxError) {
      throw new Error(`Malformed JSON in ${filePath}: ${error.message}`);
    }
    throw error;
  }
}
