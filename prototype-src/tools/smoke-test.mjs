import { readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const toolsDirectory = dirname(fileURLToPath(import.meta.url));
const projectDirectory = resolve(toolsDirectory, "..");
const standalonePath = join(projectDirectory, "Elite-Flyer-Prototype.html");
const standalone = await readFile(standalonePath, "utf8");

const startButtonPosition = standalone.indexOf('id="startButton"');
const splashButtonPosition = standalone.indexOf('id="enterButton"');
const inlineScriptPosition = standalone.lastIndexOf("<script>");
const bodyEndPosition = standalone.lastIndexOf("</body>");

if (
  splashButtonPosition < 0 ||
  startButtonPosition < 0 ||
  inlineScriptPosition < Math.max(startButtonPosition, splashButtonPosition) ||
  bodyEndPosition < inlineScriptPosition
) {
  throw new Error("Standalone script must load after the game interface.");
}

class FakeClassList {
  constructor() {
    this.values = new Set();
  }

  add(name) {
    this.values.add(name);
  }

  remove(name) {
    this.values.delete(name);
  }

  contains(name) {
    return this.values.has(name);
  }

  toggle(name, force) {
    const enabled = force === undefined ? !this.values.has(name) : force;
    if (enabled) this.values.add(name);
    else this.values.delete(name);
    return enabled;
  }
}

class FakeElement {
  constructor(tagName = "div") {
    this.tagName = tagName;
    this.children = [];
    this.dataset = {};
    this.classList = new FakeClassList();
    this.listeners = new Map();
    this.style = {
      values: new Map(),
      setProperty: (name, value) => this.style.values.set(name, value),
    };
    this.textContent = "";
    this.innerHTML = "";
  }

  append(...items) {
    this.children.push(...items);
  }

  replaceChildren(...items) {
    this.children = [...items];
  }

  addEventListener(type, callback) {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(callback);
  }

  dispatch(type, event = {}) {
    const dispatchedEvent = {
      defaultPrevented: false,
      cancelable: true,
      stopPropagation() {},
      preventDefault() {
        this.defaultPrevented = true;
      },
      pointerId: 1,
      currentTarget: this,
      ...event,
    };
    for (const callback of this.listeners.get(type) || []) {
      callback(dispatchedEvent);
    }
    return dispatchedEvent;
  }

  click() {
    this.dispatch("click");
  }

  setAttribute() {}

  getBoundingClientRect() {
    return { width: 1000, height: 600 };
  }

  getContext() {
    return canvasContext;
  }

  setPointerCapture() {}
}

const gradient = { addColorStop() {} };
const canvasContext = new Proxy(
  {},
  {
    get(target, key) {
      if (key === "createLinearGradient") return () => gradient;
      if (!(key in target)) target[key] = () => {};
      return target[key];
    },
    set(target, key, value) {
      target[key] = value;
      return true;
    },
  },
);

const nodes = new Map();
const getNode = (selector) => {
  if (!nodes.has(selector)) {
    const element = new FakeElement(selector === "#gameCanvas" ? "canvas" : "div");
    if (selector === "#hearts") {
      element.children = [
        new FakeElement("span"),
        new FakeElement("span"),
        new FakeElement("span"),
      ];
    }
    nodes.set(selector, element);
  }
  return nodes.get(selector);
};

const queuedTimers = [];
const fakeWindow = {
  devicePixelRatio: 1,
  AudioContext: undefined,
  webkitAudioContext: undefined,
  addEventListener() {},
  clearTimeout() {},
  setTimeout(callback) {
    queuedTimers.push(callback);
    return queuedTimers.length;
  },
};

const sandbox = {
  console,
  performance,
  window: fakeWindow,
  document: {
    querySelector: getNode,
    createElement: (tagName) => new FakeElement(tagName),
    documentElement: new FakeElement("html"),
  },
  Image: class {
    constructor() {
      this.complete = false;
      this.naturalWidth = 0;
      this.naturalHeight = 0;
    }

    set src(value) {
      this.source = value;
    }
  },
  ResizeObserver: class {
    constructor(callback) {
      this.callback = callback;
    }

    observe() {
      this.callback();
    }
  },
  requestAnimationFrame() {
    return 1;
  },
};

fakeWindow.window = fakeWindow;
fakeWindow.document = sandbox.document;
fakeWindow.Image = sandbox.Image;
fakeWindow.ResizeObserver = sandbox.ResizeObserver;
fakeWindow.requestAnimationFrame = sandbox.requestAnimationFrame;
fakeWindow.performance = performance;

const source = await readFile(join(projectDirectory, "game.js"), "utf8");
vm.runInNewContext(source, sandbox, { filename: "game.js" });

const startButton = getNode("#startButton");
const splashScreen = getNode("#splashScreen");
const enterButton = getNode("#enterButton");
const selectScreen = getNode("#selectScreen");
const countdownScreen = getNode("#countdownScreen");
const pauseButton = getNode("#pauseButton");
const pauseScreen = getNode("#pauseScreen");
const resumeButton = getNode("#resumeButton");
const pilotGrid = getNode("#pilotGrid");
const levelPicker = getNode("#levelPicker");
const levelBadge = getNode("#levelBadge");
const hudLevelName = getNode("#hudLevelName");
const startReelLabel = getNode("#startReelLabel");

if (pilotGrid.children.length !== 4) {
  throw new Error("Expected four pilot slots.");
}

if (
  pilotGrid.children.some((card) => card.disabled) ||
  pilotGrid.children[2].children[2].children[0].textContent !== "STONED PHILLIPS" ||
  pilotGrid.children[3].children[2].children[0].textContent !== "PYRO"
) {
  throw new Error("Expected all four named pilots to be selectable.");
}

if (levelPicker.children.length !== 2) {
  throw new Error("Expected two playable course choices.");
}

if (
  splashScreen.classList.contains("is-hidden") ||
  !selectScreen.classList.contains("is-hidden")
) {
  throw new Error("The animated splash screen must be the initial view.");
}

enterButton.dispatch("touchstart");
const enterTouch = enterButton.dispatch("touchend");
if (
  !enterTouch.defaultPrevented ||
  !splashScreen.classList.contains("is-hidden") ||
  selectScreen.classList.contains("is-hidden")
) {
  throw new Error("Touching Tap to Fly did not open pilot selection.");
}

pilotGrid.children[1].dispatch("touchstart");
const pilotTouch = pilotGrid.children[1].dispatch("touchend");
if (
  !pilotTouch.defaultPrevented ||
  sandbox.document.documentElement.style.values.get("--pilot") !== "#f3a619"
) {
  throw new Error("Touching Larry did not update the active pilot.");
}

pilotGrid.children[2].dispatch("touchstart");
const stonedPhillipsTouch = pilotGrid.children[2].dispatch("touchend");
if (
  !stonedPhillipsTouch.defaultPrevented ||
  sandbox.document.documentElement.style.values.get("--pilot") !== "#6f9fb5"
) {
  throw new Error("Touching Stoned Phillips did not update the active pilot.");
}

pilotGrid.children[3].dispatch("touchstart");
const pyroTouch = pilotGrid.children[3].dispatch("touchend");
if (
  !pyroTouch.defaultPrevented ||
  sandbox.document.documentElement.style.values.get("--pilot") !== "#d96a2f"
) {
  throw new Error("Touching Pyro did not update the active pilot.");
}

levelPicker.children[1].dispatch("touchstart");
const levelTouch = levelPicker.children[1].dispatch("touchend");
if (
  !levelTouch.defaultPrevented ||
  levelBadge.textContent !== "2" ||
  hudLevelName.textContent !== "REEL 2 · CLAW COAST" ||
  startReelLabel.textContent !== "START REEL 02"
) {
  throw new Error("Touching Claw Coast did not select Reel 02.");
}

startButton.dispatch("touchstart");
const startTouch = startButton.dispatch("touchend");
if (
  !startTouch.defaultPrevented ||
  !selectScreen.classList.contains("is-hidden") ||
  countdownScreen.classList.contains("is-hidden")
) {
  throw new Error("Touching Start did not open the countdown.");
}

for (const timer of queuedTimers.splice(0)) timer();
pauseButton.dispatch("touchend");
if (pauseScreen.classList.contains("is-hidden")) {
  throw new Error("Touching Pause did not open the pause screen.");
}

resumeButton.dispatch("touchend");
if (!pauseScreen.classList.contains("is-hidden")) {
  throw new Error("Touching Resume did not return to gameplay.");
}

console.log("Elite Flyer touchscreen interaction smoke test passed.");
