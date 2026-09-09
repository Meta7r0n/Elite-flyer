import { readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const toolsDirectory = dirname(fileURLToPath(import.meta.url));
const projectDirectory = resolve(toolsDirectory, "..");

const [
  markup,
  styles,
  script,
  smokeImage,
  larryImage,
  stonedPhillipsImage,
  pyroImage,
  cloudImage,
  sunflowerImage,
  seagullImage,
  lobsterClawImage,
] = await Promise.all([
  readFile(join(projectDirectory, "index.html"), "utf8"),
  readFile(join(projectDirectory, "styles.css"), "utf8"),
  readFile(join(projectDirectory, "game.js"), "utf8"),
  readFile(join(projectDirectory, "assets", "smoke.png")),
  readFile(join(projectDirectory, "assets", "larry.png")),
  readFile(join(projectDirectory, "assets", "stoned-phillips-v1.png")),
  readFile(join(projectDirectory, "assets", "pyro-v1.png")),
  readFile(join(projectDirectory, "assets", "storm-cloud-v2.png")),
  readFile(join(projectDirectory, "assets", "angry-sunflower-v2.png")),
  readFile(join(projectDirectory, "assets", "seagull-flock-v1.png")),
  readFile(join(projectDirectory, "assets", "lobster-claw-v1.png")),
]);

const dataUri = (buffer) => `data:image/png;base64,${buffer.toString("base64")}`;

const bundledScript = script
  .replace("./assets/smoke-restored.png", dataUri(smokeImage))
  .replace("./assets/larry-restored.png", dataUri(larryImage))
  .replace("./assets/stoned-phillips-v2.png", dataUri(stonedPhillipsImage))
  .replace("./assets/pyro-v2.png", dataUri(pyroImage))
  .replace("./assets/storm-cloud-v3.png", dataUri(cloudImage))
  .replace("./assets/angry-sunflower-v3.png", dataUri(sunflowerImage))
  .replace("./assets/seagull-flock-v3.png", dataUri(seagullImage))
  .replace("./assets/lobster-claw-v2.png", dataUri(lobsterClawImage));

const output = markup
  .replace(
    '    <link rel="stylesheet" href="./styles.css" />',
    `    <style>\n${styles}\n    </style>`,
  )
  .replace(
    '    <script defer src="./game.js"></script>\n',
    "",
  )
  .replace(
    "  </body>",
    `    <script>\n${bundledScript}\n    </script>\n  </body>`,
  );

await writeFile(
  join(projectDirectory, "Elite-Flyer-Prototype.html"),
  output,
  "utf8",
);
