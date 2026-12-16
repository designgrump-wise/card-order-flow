// The only checkout we modify is our generated, ignored copy. A designer's clone
// can supply the pinned git objects, even if their working tree has local edits.
import { execFileSync, spawn } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync,
  symlinkSync, watch, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { createHash } from 'node:crypto'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
export const revision = '6f69bf639d825713b8ada90d6599bd70b8ff4a22'
const upstream = 'https://github.com/transferwise/base-surfaces.git'
const mobile = 'base-surfaces-mobile/mobile'
const web = 'base-surfaces-web/web'
const patch = join(root, 'scripts/mobile.patch')
const cache = join(root, '.base-surfaces')
const fingerprint = createHash('sha256').update(revision).update(readFileSync(patch)).digest('hex')
const checkout = join(cache, fingerprint.slice(0, 16))

export function applyFeature(directory) {
  execFileSync('git', ['apply', '--check', '--directory=' + mobile, patch], { cwd: directory })
  execFileSync('git', ['apply', '--directory=' + mobile, patch], { cwd: directory })
}

function prepareCheckout() {
  if (existsSync(join(checkout, '.card-order-version'))) {
    if (readFileSync(join(checkout, '.card-order-version'), 'utf8') !== fingerprint) {
      throw Error('Unexpected Base Surfaces cache version')
    }
    return
  }
  mkdirSync(cache, { recursive: true })
  const temp = mkdtempSync(join(cache, 'mobile-'))
  try {
    const git = (...args) => execFileSync('git', args, { cwd: temp, stdio: 'inherit' })
    const source = process.env.BASE_SURFACES_DIR ? resolve(process.env.BASE_SURFACES_DIR) : upstream
    git('init', '--quiet')
    git('remote', 'add', 'origin', source)
    git('sparse-checkout', 'set', '--cone', mobile + '/src', mobile + '/public', mobile + '/scripts', mobile + '/prototype-directory',
      web + '/prototype-tools', 'shared-resources', 'scripts')
    git('fetch', '--no-tags', '--depth=1', '--filter=blob:none', 'origin', revision)
    git('checkout', '--quiet', '--detach', revision)
    applyFeature(temp)
    writeFileSync(join(temp, '.card-order-version'), fingerprint)
    renameSync(temp, checkout)
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
}

function syncSource(folder) {
  const dest = join(folder, 'src/cardOrder')
  mkdirSync(dest, { recursive: true })
  cpSync(join(root, 'src'), dest, { recursive: true })
}

async function run(command) {
  if (!['dev', 'build', 'preview'].includes(command)) throw Error('Use dev, build or preview')
  prepareCheckout()
  const folder = join(checkout, mobile)
  const { prepareDependencies } = await import(pathToFileURL(join(checkout, 'scripts/prototype-readiness.mjs')))
  prepareDependencies(checkout, web, ['--legacy-peer-deps'])
  prepareDependencies(checkout, mobile)
  const sharedModules = join(checkout, 'shared-resources/node_modules')
  if (!existsSync(sharedModules)) symlinkSync(join(checkout, web, 'node_modules'), sharedModules, 'junction')
  syncSource(folder)
  const port = String(process.env.PORT || 3010)
  const out = join(root, 'dist')
  const args = command === 'build' ? ['--outDir', out, '--emptyOutDir'] :
    ['--port', port, '--strictPort', '--host', '127.0.0.1', ...(command === 'preview' ? ['--outDir', out] : [])]
  const child = spawn('npm', ['run', command, '--', ...args], {
    cwd: folder, stdio: 'inherit', env: { ...process.env, BS_SYNC_SHARED: '0' },
  })
  const watcher = command === 'dev' && watch(join(root, 'src'), (_, name) => {
    if (!name || !/^[\w.-]+$/.test(name)) return
    const from = join(root, 'src', name)
    const to = join(folder, 'src/cardOrder', name)
    if (existsSync(from)) cpSync(from, to)
    else rmSync(to, { force: true })
  })
  child.on('exit', status => {
    if (watcher) watcher.close()
    process.exitCode = status ?? 1
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run(process.argv[2]).catch(error => {
    console.error(error.message)
    process.exitCode = 1
  })
}
