import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = join(root, "dist");

/**
 * 개발용 HTML·CSS와 리소스를 복사하고, 게임 소스를 고정된 순서대로 결합합니다.
 * @returns {Promise<void>} 실행 가능한 dist 파일이 준비되면 완료됩니다.
 * @throws {Error} 파일을 읽거나 쓸 수 없으면 작업이 거부됩니다.
 */
async function build() {
  const sourceFiles = JSON.parse(await readFile(join(root, "scripts/source-files.json"), "utf8"));
  const sections = [];
  for (const file of sourceFiles) {
    const source = await readFile(join(root, "src", file), "utf8");
    sections.push(`// src/${file}\n${source}`);
  }
  await mkdir(output, { recursive: true });
  await cp(join(root, "public"), output, { recursive: true });
  await Promise.all([
    cp(join(root, "src/index.html"), join(output, "index.html")),
    cp(join(root, "src/style.css"), join(output, "style.css")),
    writeFile(join(output, "game.js"), sections.join("\n")),
  ]);
}

await build();
