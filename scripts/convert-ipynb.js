const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const docsDir = path.join(__dirname, '..', 'docs');

function walkDir(dir) {
  const files = [];
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (
      entry.isDirectory() &&
      !entry.name.startsWith('.') &&
      entry.name !== 'node_modules' &&
      entry.name !== 'images'
    ) {
      files.push(...walkDir(fullPath));
    } else if (entry.name.endsWith('.ipynb') && !entry.name.includes('-checkpoint')) {
      files.push(fullPath);
    }
  }
  return files;
}

function rawProbeSlug(nb, fallback) {
  if (
    nb &&
    nb.metadata &&
    typeof nb.metadata.docusaurus_slug === 'string' &&
    nb.metadata.docusaurus_slug.trim()
  ) {
    return nb.metadata.docusaurus_slug.trim();
  }
  return fallback;
}

/**
 * 生成的 .md 不进 git，Docusaurus 无法用 git 推断「最后更新」，
 * 因此从 ipynb 的提交历史里取日期/作者，写进 front matter 的 last_update。
 */
function lastUpdateOf(ipynbPath) {
  try {
    const date = execFileSync('git', ['log', '-1', '--format=%cs', '--', ipynbPath], {
      cwd: path.join(__dirname, '..'),
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (!date) return null;
    const author = execFileSync('git', ['log', '-1', '--format=%an', '--', ipynbPath], {
      cwd: path.join(__dirname, '..'),
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return { date, author: author || 'unknown' };
  } catch (_) {
    return null;
  }
}

function convertIpynbToMd(ipynbPath, nb) {
  const cells = nb.cells || [];
  const parentDir = path.dirname(ipynbPath);
  const baseName = path.basename(ipynbPath, '.ipynb');
  const exportOutputs = Boolean(nb.metadata && nb.metadata.docusaurus_export_outputs);

  const parts = [];
  let imgCounter = 0;

  for (const cell of cells) {
    const cellType = cell.cell_type;
    let source = Array.isArray(cell.source) ? cell.source.join('') : cell.source || '';
    if (!source.trim()) continue;

    if (cellType === 'markdown') {
      // 自动提取 Jupyter 粘贴附件 (attachment:xxx.png) 落盘至同级 images/ 目录
      if (cell.attachments && typeof cell.attachments === 'object') {
        const imgDir = path.join(parentDir, 'images');
        fs.mkdirSync(imgDir, { recursive: true });
        for (const [attName, mimeMap] of Object.entries(cell.attachments)) {
          const mime = Object.keys(mimeMap)[0];
          if (!mime) continue;
          const ext = mime.split('/')[1]?.replace('jpeg', 'jpg') || 'png';
          imgCounter += 1;
          const safeFile = `${baseName}-att-${imgCounter}.${ext}`;
          fs.writeFileSync(
            path.join(imgDir, safeFile),
            Buffer.from(mimeMap[mime], 'base64')
          );
          source = source.split(`attachment:${attName}`).join(`./images/${safeFile}`);
        }
      }
      parts.push(source.trimEnd());
    } else if (cellType === 'code') {
      const lang =
        (nb.metadata && nb.metadata.kernelspec && nb.metadata.kernelspec.language) || 'python';
      parts.push('```' + lang + '\n' + source.trimEnd() + '\n```');

      // 可选：Notebook metadata 显式开启 docusaurus_export_outputs: true 时，导出 matplotlib 图像
      if (exportOutputs && Array.isArray(cell.outputs)) {
        for (const out of cell.outputs) {
          const pngB64 = out.data && out.data['image/png'];
          if (pngB64) {
            const imgDir = path.join(parentDir, 'images');
            fs.mkdirSync(imgDir, { recursive: true });
            imgCounter += 1;
            const outFile = `${baseName}-fig-${imgCounter}.png`;
            const b64Str = Array.isArray(pngB64) ? pngB64.join('') : pngB64;
            fs.writeFileSync(path.join(imgDir, outFile), Buffer.from(b64Str, 'base64'));
            parts.push(`![实验输出图 ${imgCounter}](./images/${outFile})`);
          }
        }
      }
    }
  }

  return parts.join('\n\n') + '\n';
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
    const slugMatch = mdText.match(/^slug:\s*(.+)$/m);
    const slugValue = slugMatch ? slugMatch[1].trim().replace(/^["']|["']$/g, '') : '';
    const hasCorrectSlug = slugValue && !slugValue.includes('/');
    if (mdTime > ipynbTime && hasCorrectSlug) {
      console.log(`Skip (up to date): ${relPath}`);
      continue;
    }
  }

  console.log(`Convert: ${relPath}`);
  try {
    const nb = JSON.parse(fs.readFileSync(file, 'utf-8'));
    const mdContent = convertIpynbToMd(file, nb);
    const titleMatch = mdContent.match(/^#\s+(.+)$/m);
    const rawTitle = titleMatch
      ? titleMatch[1].replace(/[*#\n\r]/g, '').trim()
      : path.basename(mdFile, '.md');
    const baseName = path.basename(file, '.ipynb');
    // 支持 nb.metadata.docusaurus_slug 自定义 slug，默认沿用文件名（含编号）与现有 01~26 一致
    const customSlug = rawProbeSlug(nb, baseName);
    const lu = lastUpdateOf(path.relative(path.join(__dirname, '..'), file));
    const frontMatter =
      `---\ntitle: ${JSON.stringify(rawTitle)}\nslug: ${JSON.stringify(customSlug)}\n` +
      (lu
        ? `last_update:\n  date: ${JSON.stringify(lu.date)}\n  author: ${JSON.stringify(lu.author)}\n`
        : '') +
      `---\n\n`;
    fs.writeFileSync(mdFile, frontMatter + mdContent, 'utf-8');
    console.log(`  -> ${path.relative(docsDir, mdFile)}`);
  } catch (err) {
    console.error(`Failed: ${relPath}: ${err.message}`);
    process.exit(1);
  }
}

console.log('Done.');
