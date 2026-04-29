#!/usr/bin/env node

/**
 * Script to update imports from subpaths to main package import
 * Changes @kivunova/kivufrontendcommon/enums to @kivunova/kivufrontendcommon
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const replacements = [
  {
    pattern: /from ['"]@kivunova\/kivufrontendcommon\/enums['"]/g,
    replacement: "from '@kivunova/kivufrontendcommon'"
  },
  {
    pattern: /from ['"]@kivunova\/kivufrontendcommon\/utils['"]/g,
    replacement: "from '@kivunova/kivufrontendcommon'"
  },
  {
    pattern: /from ['"]@kivunova\/kivufrontendcommon\/constants['"]/g,
    replacement: "from '@kivunova/kivufrontendcommon'"
  },
  {
    pattern: /from ['"]@kivunova\/kivufrontendcommon\/types['"]/g,
    replacement: "from '@kivunova/kivufrontendcommon'"
  },
  {
    pattern: /from ['"]@kivunova\/kivufrontendcommon\/graphql['"]/g,
    replacement: "from '@kivunova/kivufrontendcommon'"
  },
  {
    pattern: /from ['"]@kivunova\/kivufrontendcommon\/routeConstants['"]/g,
    replacement: "from '@kivunova/kivufrontendcommon'"
  },
  {
    pattern: /from ['"]@kivunova\/kivufrontendcommon\/tenantConfig['"]/g,
    replacement: "from '@kivunova/kivufrontendcommon'"
  }
];

function updateFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;

  replacements.forEach(({ pattern, replacement }) => {
    if (pattern.test(content)) {
      content = content.replace(pattern, replacement);
      modified = true;
    }
  });

  if (modified) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated: ${filePath}`);
    return true;
  }
  return false;
}

function findFiles(dir, extensions = ['.ts', '.tsx']) {
  const files = [];
  const items = fs.readdirSync(dir);

  items.forEach(item => {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory() && !item.includes('node_modules') && !item.includes('dist')) {
      files.push(...findFiles(fullPath, extensions));
    } else if (stat.isFile() && extensions.some(ext => item.endsWith(ext))) {
      files.push(fullPath);
    }
  });

  return files;
}

// Main execution
const appDir = path.join(__dirname, '..', 'app');
const files = findFiles(appDir);

let updatedCount = 0;
files.forEach(file => {
  if (updateFile(file)) {
    updatedCount++;
  }
});

console.log(`\nUpdated ${updatedCount} files.`);
