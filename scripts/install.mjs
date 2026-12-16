#!/usr/bin/env node
/**
 * dsh-plugin-pack 安装器
 *
 * 用法：
 *   node scripts/install.mjs --all
 *   node scripts/install.mjs --id dsh-office --id dsh-context
 *   node scripts/install.mjs --list
 *
 * 选项：
 *   --profile <name>  目标 DSH profile（默认 web）
 *   --dsh <path>      指定 dsh 可执行文件（默认走 PATH）
 *   --dry-run         只打印将要执行的命令，不真的安装
 *   --no-bundle       装完不写 dsh.profile.bundles（默认会写，否则插件不会被加载）
 */

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '..');
const MANIFEST = join(REPO, 'dsh-pack.json');

function parseArgs(argv) {
  const opts = { profile: 'web', ids: [], all: false, list: false, dryRun: false, bundle: true, dsh: '' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--all') opts.all = true;
    else if (a === '--list') opts.list = true;
    else if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--no-bundle') opts.bundle = false;
    else if (a === '--profile') opts.profile = argv[++i] || 'web';
    else if (a === '--id') opts.ids.push(argv[++i] || '');
    else if (a === '--dsh') opts.dsh = argv[++i] || '';
    else if (a === '--help' || a === '-h') { printHelp(); process.exit(0); }
    else { console.error(`未知参数：${a}`); printHelp(); process.exit(2); }
  }
  opts.ids = opts.ids.filter(Boolean);
  return opts;
}

function printHelp() {
  console.log(`dsh-plugin-pack 安装器

用法：
  node scripts/install.mjs --all                 安装清单里的全部插件
  node scripts/install.mjs --id <插件id>         安装一个（可重复 --id）
  node scripts/install.mjs --list                列出清单里的插件

选项：
  --profile <name>  目标 DSH profile（默认 web）
  --dsh <path>      指定 dsh 可执行文件（默认 PATH 里的 dsh）
  --dry-run         只打印不执行
  --no-bundle       不写 dsh.profile.bundles`);
}

function loadManifest() {
  if (!existsSync(MANIFEST)) {
    console.error(`找不到清单：${MANIFEST}`);
    process.exit(1);
  }
  return JSON.parse(readFileSync(MANIFEST, 'utf8'));
}

function dshHome() {
  return process.env.DSH_HOME || join(os.homedir(), '.dsh');
}

function profileDir(profile) {
  return join(dshHome(), 'profiles', profile);
}

/** 插件在仓库里的 spec：本地插件用 file: 绝对路径，线上插件用 name@version */
function specOf(plugin) {
  if (plugin.local) {
    const local = resolve(REPO, plugin.localPath);
    if (!existsSync(local)) {
      console.error(`本地插件文件不存在：${local}`);
      process.exit(1);
    }
    return 'file:' + local.replace(/\\/g, '/');
  }
  return `${plugin.name}@${plugin.version}`;
}

function runDsh(args, dshBin, dryRun) {
  const bin = dshBin || (process.platform === 'win32' ? 'dsh.cmd' : 'dsh');
  const line = `${bin} ${args.join(' ')}`;
  if (dryRun) {
    console.log('  [dry-run] ' + line);
    return 0;
  }
  console.log('  > ' + line);
  const r = process.platform === 'win32'
    ? spawnSync(line, { stdio: 'inherit', shell: true })
    : spawnSync(bin, args, { stdio: 'inherit' });
  if (r.error) {
    console.error(`执行失败：${r.error.message}`);
    return 1;
  }
  return r.status ?? 1;
}

function registerBundles(profileDirectory, names) {
  const pkgFile = join(profileDirectory, 'package.json');
  if (!existsSync(pkgFile)) return;
  const doc = JSON.parse(readFileSync(pkgFile, 'utf8'));
  doc.dsh = doc.dsh || {};
  doc.dsh.profile = doc.dsh.profile || {};
  const bundles = Array.isArray(doc.dsh.profile.bundles) ? doc.dsh.profile.bundles : [];
  let added = 0;
  for (const n of names) {
    if (!bundles.includes(n)) {
      bundles.push(n);
      added++;
    }
  }
  doc.dsh.profile.bundles = bundles;
  writeFileSync(pkgFile, JSON.stringify(doc, null, 2) + '\n', 'utf8');
  console.log(added ? `  已登记 ${added} 个 bundle 到 dsh.profile.bundles` : '  bundle 已在列表里，未改动');
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const manifest = loadManifest();
  const plugins = manifest.plugins || [];

  if (opts.list) {
    for (const p of plugins) {
      console.log(`${p.id.padEnd(32)} ${p.version.padEnd(10)} ${p.local ? '[本地]' : ''} ${p.description}`);
    }
    return;
  }

  let chosen;
  if (opts.all) chosen = plugins;
  else if (opts.ids.length) {
    chosen = opts.ids.map((id) => {
      const p = plugins.find((x) => x.id === id || x.name === id);
      if (!p) {
        console.error(`清单里没有这个插件：${id}（用 --list 查看）`);
        process.exit(1);
      }
      return p;
    });
  } else {
    printHelp();
    process.exit(2);
  }

  const pdir = profileDir(opts.profile);
  if (!existsSync(pdir) && !opts.dryRun) {
    console.error(`找不到 profile 目录：${pdir}`);
    console.error(`先运行一次「dsh --profile ${opts.profile} --help」初始化该 profile，或检查 --profile 是否写对。`);
    process.exit(1);
  }

  console.log(`目标 profile：${opts.profile}（${pdir}）`);
  console.log(`要安装 ${chosen.length} 个插件：`);
  for (const p of chosen) console.log('  - ' + p.name + ' ' + (p.local ? '(本地)' : p.version));

  const specs = chosen.map(specOf);
  const args = ['plugin', '--profile', opts.profile, 'add', ...specs];

  let code = runDsh(args, opts.dsh, opts.dryRun);
  if (code !== 0 && !opts.dryRun) {
    // pnpm 10 默认会拦截依赖的安装脚本，带上明确许可再试一次
    console.log('第一次安装未成功，带上构建许可重试…');
    code = runDsh([...args, '--dangerously-allow-all-builds'], opts.dsh, opts.dryRun);
  }
  if (code !== 0) {
    console.error('安装失败，请查看上面的 pnpm 输出。');
    process.exit(code || 1);
  }

  if (opts.bundle && !opts.dryRun) {
    registerBundles(pdir, chosen.map((p) => p.name));
  }

  console.log('');
  console.log('完成。重启 DSH 后生效（重开 dsh web / 桌面端）。');
}

main();
