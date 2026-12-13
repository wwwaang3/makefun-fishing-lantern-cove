import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const ROOT_DIR = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const SCORER_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function resetAndCopyDirectory(sourceDir: string, targetDir: string): void {
  if (existsSync(targetDir)) {
    rmSync(targetDir, { recursive: true, force: true });
  }
  cpSync(sourceDir, targetDir, { recursive: true });
}

function packageEntry(): void {
  const sourceGameDir = join(ROOT_DIR, 'game');
  const sourceShotsDir = join(ROOT_DIR, 'screenshots');

  mkdirSync(OUTPUT_DIR, { recursive: true });
  resetAndCopyDirectory(sourceGameDir, join(OUTPUT_DIR, 'game'));

  const destShotsDir = join(OUTPUT_DIR, 'screenshots');
  if (existsSync(sourceShotsDir)) {
    resetAndCopyDirectory(sourceShotsDir, destShotsDir);
  } else {
    mkdirSync(destShotsDir, { recursive: true });
  }

  try {
    const dossierBytes = buildDossier(OUTPUT_DIR, SCORER_CAPS);
    writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossierBytes);
  } catch (err) {
    if (err instanceof DossierError) {
      const limitNote = err.limit ? ` [limit: ${err.limit}]` : '';
      console.error(`Dossier packaging refused${limitNote}: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

packageEntry();
