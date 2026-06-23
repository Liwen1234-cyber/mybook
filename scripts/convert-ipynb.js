const fs = require('fs');
const path = require('path');

const docsDir = path.join(__dirname, '..', 'docs');

function walkDir(dir) {
  const files = [];
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules') {
      files.push(...walkDir(fullPath));
    } else if (entry.name.endsWith('.ipynb')) {
      files.push(fullPath);
    }
  }
  return files;
}

function convertIpynbToMd(ipynbPath) {
  const raw = fs.readFileSync(ipynbPath, 'utf-8');
  const nb = JSON.parse(raw);
  const cells = nb.cells || [];

  const parts = [];
  for (const cell of cells) {
    const cellType = cell.cell_type;
    const source = Array.isArray(cell.source) ? cell.source.join('') : (cell.source || '');

    if (cellType === 'markdown') {
      parts.push(source);
    } else if (cellType === 'code') {
      const lang = (nb.metadata && nb.metadata.kernelspec && nb.metadata.kernelspec.language) || 'python';
      parts.push('```' + lang + '\n' + source + '\n```');
    }
  }

  return parts.join('\n\n');
}

const ipynbFiles = walkDir(docsDir);
if (ipynbFiles.length === 0) {
  console.log('No .ipynb files found.');
  process.exit(0);
}

console.log(`Found ${ipynbFiles.length} .ipynb file(s)`);

for (const file of ipynbFiles) {
  const mdFile = file.replace(/\.ipynb$/, '.md');
  const relPath = path.relative(docsDir, file);

  if (fs.existsSync(mdFile)) {
    const ipynbTime = fs.statSync(file).mtimeMs;
    const mdTime = fs.statSync(mdFile).mtimeMs;
    const mdText = fs.readFileSync(mdFile, 'utf-8');
    const hasSlug = /^slug:/m.test(mdText);
    const slugMatch = mdText.match(/^slug:\s*(.+)$/m);
    const slugValue = slugMatch ? slugMatch[1].trim() : '';
    const hasCorrectSlug = slugValue && !slugValue.includes('/');
    if (mdTime > ipynbTime && hasCorrectSlug) {
      console.log(`Skip (up to date): ${relPath}`);
      continue;
    }
  }

  console.log(`Convert: ${relPath}`);
  try {
    const mdContent = convertIpynbToMd(file);
    const titleMatch = mdContent.match(/^#\s+(.+)$/m);
    const title = titleMatch ? titleMatch[1].replace(/[*#\n\r]/g, '').trim() : path.basename(mdFile, '.md');
    const baseName = path.basename(file, '.ipynb');
    const slug = baseName;
    const frontMatter = `---\ntitle: ${title}\nslug: ${slug}\n---\n\n`;
    const finalContent = frontMatter + mdContent;
    fs.writeFileSync(mdFile, finalContent, 'utf-8');
    console.log(`  -> ${path.relative(docsDir, mdFile)}`);
  } catch (err) {
    console.error(`Failed: ${relPath}: ${err.message}`);
    process.exit(1);
  }
}

console.log('Done.');