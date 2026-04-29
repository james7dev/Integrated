#!/usr/bin/env node

/**
 * Script to update imports from local files to @kivunova/kivufrontendcommon
 * This script performs bulk find-and-replace operations
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const replacements = [
  // Enums
  {
    pattern: /from ['"]\.\.\/\.\.\/Enums\/(alertCode|api|localStorage)['"]/g,
    replacement: "from '@kivunova/kivufrontendcommon/enums'"
  },
  {
    pattern: /from ['"]\.\.\/Enums\/(alertCode|api|localStorage)['"]/g,
    replacement: "from '@kivunova/kivufrontendcommon/enums'"
  },
  {
    pattern: /from ['"]\.\.\/\.\.\/\.\.\/Enums\/(alertCode|api|localStorage)['"]/g,
    replacement: "from '@kivunova/kivufrontendcommon/enums'"
  },
  // Utils
  {
    pattern: /from ['"]\.\.\/\.\.\/Utils\/(phoneValidatorUtil)['"]/g,
    replacement: "from '@kivunova/kivufrontendcommon/utils'"
  },
  {
    pattern: /from ['"]\.\.\/Utils\/(phoneValidatorUtil)['"]/g,
    replacement: "from '@kivunova/kivufrontendcommon/utils'"
  },
  // Constants
  {
    pattern: /from ['"]\.\.\/\.\.\/constants\/AlertBannertCodeMap['"]/g,
    replacement: "from '@kivunova/kivufrontendcommon/constants'"
  },
  {
    pattern: /from ['"]\.\.\/constants\/AlertBannertCodeMap['"]/g,
    replacement: "from '@kivunova/kivufrontendcommon/constants'"
  },
  {
    pattern: /from ['"]\.\.\/\.\.\/\.\.\/constants\/AlertBannertCodeMap['"]/g,
    replacement: "from '@kivunova/kivufrontendcommon/constants'"
  },
  {
    pattern: /from ['"]\.\.\/common\/constants\/(colors|fileConstants)['"]/g,
    replacement: "from '@kivunova/kivufrontendcommon/constants'"
  },
  {
    pattern: /from ['"]\.\.\/\.\.\/common\/constants\/(colors|fileConstants)['"]/g,
    replacement: "from '@kivunova/kivufrontendcommon/constants'"
  },
  // Types
  {
    pattern: /from ['"]\.\.\/\.\.\/context\/types\/AlertBannerContextType['"]/g,
    replacement: "from '@kivunova/kivufrontendcommon/types'"
  },
  {
    pattern: /from ['"]\.\.\/context\/types\/AlertBannerContextType['"]/g,
    replacement: "from '@kivunova/kivufrontendcommon/types'"
  },
  {
    pattern: /from ['"]\.\.\/\.\.\/\.\.\/context\/types\/AlertBannerContextType['"]/g,
    replacement: "from '@kivunova/kivufrontendcommon/types'"
  },
  {
    pattern: /from ['"]\.\.\/common\/types\/address['"]/g,
    replacement: "from '@kivunova/kivufrontendcommon/types'"
  },
  {
    pattern: /from ['"]\.\.\/\.\.\/common\/types\/address['"]/g,
    replacement: "from '@kivunova/kivufrontendcommon/types'"
  },
  // Route Constants
  {
    pattern: /from ['"]\.\.\/\.\.\/PageRoutes['"]/g,
    replacement: "from '@kivunova/kivufrontendcommon/routeConstants'"
  },
  {
    pattern: /from ['"]\.\.\/PageRoutes['"]/g,
    replacement: "from '@kivunova/kivufrontendcommon/routeConstants'"
  },
  {
    pattern: /from ['"]\.\.\/\.\.\/\.\.\/PageRoutes['"]/g,
    replacement: "from '@kivunova/kivufrontendcommon/routeConstants'"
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
