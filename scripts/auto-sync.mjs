#!/usr/bin/env node
/**
 * Auto-sync de Vida Açaí Bar.
 *
 * Corre como LaunchAgent (com.vidacai.autosync) y vigila el proyecto en
 * iCloud Drive. Cuando detecta cambios estables:
 *   1. Valida el build con `npm run build`.
 *   2. Hace commit y push del código a `main`.
 *   3. Publica `dist/` en la rama `gh-pages` (GitHub Pages).
 *
 * Uso manual: node scripts/auto-sync.mjs --once
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BRANCH = 'main';
const REMOTE = 'git@github.com:Davidgdtc-6/vida-acai-menu.git';
const SSH_KEY = join(homedir(), '.ssh', 'vidacai_deploy');
const PAGES_DIR = join(homedir(), 'Library', 'Application Support', 'vida-acai-pages');
const POLL_MS = 4000;
const QUIET_MS = 12000;
const ONCE = process.argv.includes('--once');

let lastSignature = '';
let lastChangeAt = 0;
let syncing = false;

function log(message) {
  console.log(`[${new Date().toISOString()}] ${message}`);
}

function run(command, args, options = {}) {
  return spawnSync(command, args, {
    cwd: options.cwd ?? ROOT,
    encoding: 'utf8',
    env: {
      ...process.env,
      PATH: `/opt/homebrew/bin:/usr/local/bin:${process.env.PATH ?? '/usr/bin:/bin'}`,
      ...(options.env ?? {}),
    },
  });
}

function git(args, cwd = ROOT) {
  return run('git', args, { cwd });
}

function statusSignature() {
  const result = git(['status', '--porcelain=v1', '-z', '--untracked-files=all']);
  return result.status === 0 ? result.stdout : null;
}

function push() {
  const result = git(['push', 'origin', BRANCH]);
  if (result.status === 0) return true;

  log(`Push falló, reintentando con rebase:\n${(result.stderr || result.stdout || '').slice(-1500)}`);
  const rebase = git(['pull', '--rebase', '--autostash', 'origin', BRANCH]);
  if (rebase.status !== 0) {
    log(`No se pudo rebasar:\n${(rebase.stderr || rebase.stdout || '').slice(-1500)}`);
    return false;
  }
  return git(['push', 'origin', BRANCH]).status === 0;
}

function ensurePagesRepo() {
  mkdirSync(PAGES_DIR, { recursive: true });
  if (!existsSync(join(PAGES_DIR, '.git'))) {
    log(`Creando repo de publicación en ${PAGES_DIR}`);
    run('git', ['init', '-q', '-b', 'gh-pages'], { cwd: PAGES_DIR });
    run('git', ['config', 'user.name', 'Davidgdtc-6'], { cwd: PAGES_DIR });
    run('git', ['config', 'user.email', '209972792+Davidgdtc-6@users.noreply.github.com'], { cwd: PAGES_DIR });
    run('git', ['config', 'core.sshCommand', `ssh -i ${SSH_KEY} -o IdentitiesOnly=yes`], { cwd: PAGES_DIR });
    run('git', ['remote', 'add', 'origin', REMOTE], { cwd: PAGES_DIR });
  }
}

function deployPages() {
  ensurePagesRepo();

  const clean = run('rsync', ['-a', '--delete', '--exclude', '.git', '--exclude', '.DS_Store', `${ROOT}/dist/`, `${PAGES_DIR}/`]);
  if (clean.status !== 0) {
    log(`No se pudo copiar dist/:\n${(clean.stderr || clean.stdout || '').slice(-1500)}`);
    return false;
  }

  git(['add', '-A'], PAGES_DIR);

  const changed = git(['diff', '--cached', '--quiet'], PAGES_DIR);
  if (changed.status === 0) {
    log('gh-pages ya está al día.');
    return true;
  }

  const stamp = new Date().toLocaleString('es-EC', { hour12: false });
  const hasHead = git(['rev-parse', '--verify', 'HEAD'], PAGES_DIR).status === 0;
  const commitArgs = hasHead
    ? ['commit', '-q', '--amend', '-m', `Deploy: ${stamp}`]
    : ['commit', '-q', '-m', `Deploy: ${stamp}`];
  const commit = git(commitArgs, PAGES_DIR);
  if (commit.status !== 0) {
    log(`Commit de deploy falló:\n${(commit.stderr || commit.stdout || '').slice(-1500)}`);
    return false;
  }

  const publish = git(['push', '--force', 'origin', 'gh-pages'], PAGES_DIR);
  if (publish.status !== 0) {
    log(`Push de gh-pages falló:\n${(publish.stderr || publish.stdout || '').slice(-1500)}`);
    return false;
  }

  log('Publicación en gh-pages OK.');
  return true;
}

function sync() {
  syncing = true;
  let buildOk = false;
  try {
    log('Cambios estables: validando build…');
    const build = run('npm', ['run', 'build']);
    if (build.status !== 0) {
      log(`Aviso: el build tiene errores (se sube el código igual):\n${(build.stderr || build.stdout || '').slice(-2000)}`);
    } else {
      buildOk = true;
      log('Build OK.');
    }

    git(['add', '-A']);
    const staged = git(['diff', '--cached', '--quiet']);
    if (staged.status !== 0) {
      const stamp = new Date().toLocaleString('es-EC', { hour12: false });
      const commit = git(['commit', '-m', `Auto: actualización ${stamp}`]);
      if (commit.status !== 0) {
        log(`Commit falló:\n${(commit.stderr || commit.stdout || '').slice(-2000)}`);
      } else {
        log('Commit creado.');
        if (push()) {
          log('Push a GitHub OK.');
        } else {
          log('Push falló (se reintentará al siguiente cambio).');
        }
      }
    } else {
      log('Sin cambios de código que commitear.');
    }

    if (buildOk) {
      deployPages();
    } else {
      log('Build con errores: no se publica gh-pages para no romper el sitio.');
    }
  } catch (error) {
    log(`Error inesperado: ${error?.stack ?? error}`);
  } finally {
    lastSignature = statusSignature() ?? '';
    lastChangeAt = 0;
    syncing = false;
  }
}

function main() {
  log(`Auto-sync iniciado en ${ROOT}`);
  lastSignature = statusSignature() ?? '';
  lastChangeAt = lastSignature ? Date.now() : 0;

  if (ONCE) {
    sync();
    const wait = setInterval(() => {
      if (!syncing) {
        clearInterval(wait);
        process.exit(0);
      }
    }, 200);
    return;
  }

  setInterval(() => {
    if (syncing) return;
    const signature = statusSignature();
    if (signature === null) return;

    const now = Date.now();
    if (signature !== lastSignature) {
      lastSignature = signature;
      lastChangeAt = signature ? now : 0;
      if (signature) log('Cambio detectado, esperando a que termines de editar…');
      return;
    }

    if (lastChangeAt && now - lastChangeAt >= QUIET_MS) {
      sync();
    }
  }, POLL_MS);
}

main();
