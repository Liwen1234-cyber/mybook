const { execSync } = require('child_process');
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

const ipynbFiles = walkDir(docsDir);
if (ipynbFiles.length === 0) {
  console.log('No .ipynb files found.');
  process.exit(0);
}

console.log(`Found ${ipynbFiles.length} .ipynb file(s)`);

for (const file of ipynbFiles) {
  const mdFile = file.replace(/\.ipynb$/, '.md');
  const dir = path.dirname(file);
  const relPath = path.relative(docsDir, file);

  if (fs.existsSync(mdFile)) {
    const ipynbTime = fs.statSync(file).mtimeMs;
    const mdTime = fs.statSync(mdFile).mtimeMs;
    if (mdTime > ipynbTime) {
      console.log(`Skip (up to date): ${relPath}`);
      continue;
    }
  }

  console.log(`Convert: ${relPath}`);
  try {
    execSync(`jupyter nbconvert --to markdown "${file}" --output-dir="${dir}"`, {
      stdio: 'inherit',
    });
  } catch (err) {
    console.error(`Failed: ${relPath}, skip.`);
    continue;
  }

  if (fs.existsSync(mdFile)) {
    const mdContent = fs.readFileSync(mdFile, 'utf-8');
    const titleMatch = mdContent.match(/^#\s+(.+)$/m);
    const title = titleMatch ? titleMatch[1].replace(/[*#\n\r]/g, '').trim() : path.basename(mdFile, '.md');
    const frontMatter = `---\ntitle: ${title}\n---\n\n`;
    if (!mdContent.startsWith('---')) {
      fs.writeFileSync(mdFile, frontMatter + mdContent, 'utf-8');
    }
  }
}

console.log('Done.');