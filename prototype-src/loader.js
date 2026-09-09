(() => {
  "use strict";
  async function bootEliteFlyerPatched() {
    const response = await fetch("./game.js?elite-flyer-assets-v4");
    let source = await response.text();
    const replacements = [
      ['image: "./assets/smoke.png"', 'image: "./assets/pilot-smoke.svg"'],
      ['image: "./assets/larry.png"', 'image: "./assets/pilot-larry.svg"'],
      ['image: "./assets/stoned-phillips-v1.png"', 'image: "./assets/pilot-stoned-phillips.svg"'],
      ['image: "./assets/pyro-v1.png"', 'image: "./assets/pilot-pyro.svg"'],
      ['cloud: "./assets/storm-cloud-v2.png"', 'cloud: null'],
      ['seagulls: "./assets/seagull-flock-v1.png"', 'seagulls: null'],
      ['lobsterClaw: "./assets/lobster-claw-v1.png"', 'lobsterClaw: null'],
    ];
    for (const [from, to] of replacements) source = source.split(from).join(to);
    source = source.replace(
      /  function drawCloudMenace\(ctx, x, width, endY, time, phase\) \{[\s\S]*?\n  \}\n\n  function drawCloudFallback/,
      `  function drawCloudMenace(ctx, x, width, endY, time, phase) {
    // Morning Menace: clouds descend on stretchy rubberhose arms.
    drawCloudFallback(ctx, x, width, endY, time, phase);
  }

  function drawCloudFallback`,
    );
    const script = document.createElement("script");
    script.textContent = source;
    document.body.appendChild(script);
  }
  window.addEventListener("DOMContentLoaded", bootEliteFlyerPatched, { once: true });
})();
