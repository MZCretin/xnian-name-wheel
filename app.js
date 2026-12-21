(() => {
  // lib/classroom.ts
  function parseNames(text) {
    const names = [];
    for (const name of text.split(/[\n;,]+/)) {
      const clean = name.trim();
      if (clean && !names.includes(clean)) names.push(clean);
    }
    return names;
  }
  var unpackNames = (packed) =>
    packed
      .split("|")
      .map((name) => name.trim())
      .filter(Boolean);

  // lib/canvas.ts
  function fitCanvas(canvas) {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const context = canvas.getContext("2d");
    context?.setTransform(ratio, 0, 0, ratio, 0, 0);
    return { context, width: width / ratio, height: height / ratio };
  }

  // i18n/locales.ts
  var locales = {
    en: { label: "English", hreflang: "en" },
    "zh-hans": { label: "\u7B80\u4F53\u4E2D\u6587", hreflang: "zh-Hans" },
    hi: { label: "\u0939\u093F\u0928\u094D\u0926\u0940", hreflang: "hi" },
    es: { label: "Espa\xF1ol", hreflang: "es" },
    ar: {
      label:
        "\u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u0627\u0644\u0641\u0635\u062D\u0649",
      hreflang: "ar",
      rtl: true,
    },
    fr: { label: "Fran\xE7ais", hreflang: "fr" },
    bn: { label: "\u09AC\u09BE\u0982\u09B2\u09BE", hreflang: "bn" },
    pt: { label: "Portugu\xEAs", hreflang: "pt" },
    id: { label: "Bahasa Indonesia", hreflang: "id" },
    ur: { label: "\u0627\u0631\u062F\u0648", hreflang: "ur", rtl: true },
    ru: { label: "\u0420\u0443\u0441\u0441\u043A\u0438\u0439", hreflang: "ru" },
    de: { label: "Deutsch", hreflang: "de" },
    ja: { label: "\u65E5\u672C\u8A9E", hreflang: "ja" },
    pcm: { label: "Naij\xE1", hreflang: null },
    "ar-eg": {
      label:
        "\u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u0627\u0644\u0645\u0635\u0631\u064A\u0629",
      hreflang: "ar-EG",
      rtl: true,
    },
  };
  var localeIds = Object.keys(locales);

  // i18n/client.ts
  var rules = /* @__PURE__ */ new Map();
  var ruleFor = (locale) => {
    let rule = rules.get(locale);
    if (!rule) rules.set(locale, (rule = new Intl.PluralRules(locale)));
    return rule;
  };
  function fill(message, values = {}) {
    return message.replace(/\{(\w+)\}/g, (hole, name) =>
      name in values ? String(values[name]) : hole,
    );
  }
  function plural(
    message,
    count,
    values = {},
    locale = document.documentElement.lang,
  ) {
    const category = ruleFor(locale).select(count);
    const text =
      message[category] ??
      message.other ??
      Object.values(message).find((form) => typeof form === "string") ??
      "";
    return fill(text, { n: count, ...values });
  }
  function readText(root) {
    return JSON.parse(root.getAttribute("data-ui") ?? "{}");
  }

  // lib/dom.ts
  function scoped(selector) {
    const root = document.querySelector(selector);
    if (!root) return void 0;
    return {
      root,
      el: (inner) => {
        const node = root.querySelector(inner);
        if (!node) throw new Error(`Missing ${inner} inside ${selector}`);
        return node;
      },
    };
  }

  // lib/fullscreen.ts
  function fullscreenControl(target, button, { labels, onChange, onFail }) {
    if (!target.requestFullscreen) {
      button.hidden = true;
      return;
    }
    button.addEventListener("click", () => {
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => {});
        return;
      }
      void target.requestFullscreen().catch(() => onFail?.());
    });
    const sync = () => {
      const on = document.fullscreenElement === target;
      button.textContent = on ? labels.exit : labels.enter;
      onChange?.(on);
    };
    document.addEventListener("fullscreenchange", sync);
    window.addEventListener(
      "pagehide",
      () => document.removeEventListener("fullscreenchange", sync),
      { once: true },
    );
  }

  // lib/random.ts
  function randomInt(max) {
    if (max <= 0) return 0;
    const value = new Uint32Array(1);
    const limit = Math.floor(4294967296 / max) * max;
    do crypto.getRandomValues(value);
    while (value[0] >= limit);
    return value[0] % max;
  }

  // lib/share.ts
  var readHash = () => new URLSearchParams(location.hash.slice(1));

  // lib/storage.ts
  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  }
  function save(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }

  // tools/name-wheel/name-wheel.ts
  var KEY = "xnian.name-wheel";
  var palette = [
    "#66e4c0",
    "#8ab4ff",
    "#ffcf7a",
    "#ff8fab",
    "#c9a6ff",
    "#a8e063",
    "#7ad7f0",
    "#ffa07a",
    "#f0e68a",
    "#9ee37d",
  ];
  var FULL = Math.PI * 2;
  var scope = scoped("[data-wheel]");
  if (scope) {
    const embedded = document.documentElement.hasAttribute("data-widget");
    const text = readText(scope.root);
    const { el } = scope;
    const canvas = el("[data-canvas]");
    const result = el("[data-result]");
    const spinTop = el("[data-spin-top]");
    const exit = el("[data-exit]");
    const namesField = el("[data-names]");
    const listSelect = el("[data-list]");
    const listName = el("[data-list-name]");
    const saveList = el("[data-save-list]");
    const deleteList = el("[data-delete-list]");
    const spin = el("[data-spin]");
    const remove = el("[data-remove]");
    const sound = el("[data-sound]");
    const colors = el("[data-colors]");
    const status = el("[data-status]");
    const saved = embedded
      ? { lists: {}, current: "", draft: [] }
      : load(KEY, { lists: {}, current: "", draft: [] });
    saved.lists = Object.assign(
      /* @__PURE__ */ Object.create(null),
      saved.lists,
    );
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rotation = 0;
    let spinning = false;
    let request = 0;
    let context;
    const names = () => parseNames(namesField.value);
    const lockNames = (locked) => {
      for (const field of [
        namesField,
        listSelect,
        listName,
        saveList,
        deleteList,
      ])
        field.disabled = locked;
    };
    const say = (message, tone) => {
      status.textContent = message;
      if (tone) status.dataset.tone = tone;
      else delete status.dataset.tone;
    };
    const persist = () => {
      if (saved.current) saved.lists[saved.current] = names();
      else saved.draft = names();
      if (!embedded) save(KEY, saved);
    };
    const showLists = () => {
      listSelect.replaceChildren(
        new Option(text.unsavedList, ""),
        ...Object.keys(saved.lists)
          .sort()
          .map((name) => new Option(name, name)),
      );
      listSelect.value = saved.current;
      listName.value = saved.current;
      deleteList.hidden = !saved.current;
    };
    const fits = (name, width, brush) => {
      let short = name;
      while (short.length > 1 && brush.measureText(short).width > width)
        short = `${short.slice(0, -2)}\u2026`;
      return short;
    };
    const draw = () => {
      const { context: brush, width, height } = fitCanvas(canvas);
      const list = names();
      if (!brush) return;
      const middle = width / 2;
      const radius = Math.min(width, height) / 2 - 12;
      const slice = FULL / Math.max(1, list.length);
      brush.clearRect(0, 0, width, height);
      list.forEach((name, index) => {
        const start = rotation + index * slice;
        brush.beginPath();
        brush.moveTo(middle, middle);
        brush.arc(middle, middle, radius, start, start + slice);
        brush.closePath();
        brush.fillStyle = colors.checked
          ? palette[index % palette.length]
          : index % 2
            ? "#1d2730"
            : "#25323c";
        brush.fill();
        brush.strokeStyle = "#0b0f12";
        brush.lineWidth = 2;
        brush.stroke();
        brush.save();
        brush.translate(middle, middle);
        brush.rotate(start + slice / 2);
        brush.textAlign = "right";
        brush.textBaseline = "middle";
        const total2 = list.length;
        brush.font = `600 ${total2 <= 8 ? 18 : total2 <= 16 ? 15 : total2 <= 30 ? 12 : 10}px system-ui, sans-serif`;
        brush.fillStyle = colors.checked ? "#0d241f" : "#f2f6f6";
        brush.fillText(fits(name, radius - 34, brush), radius - 12, 0);
        brush.restore();
      });
      brush.beginPath();
      brush.arc(middle, middle, Math.max(20, radius * 0.13), 0, FULL);
      brush.fillStyle = "#0b0f12";
      brush.fill();
      brush.strokeStyle = "#66e4c0";
      brush.lineWidth = 2;
      brush.stroke();
      brush.beginPath();
      brush.moveTo(middle - 14, 0);
      brush.lineTo(middle + 14, 0);
      brush.lineTo(middle, 28);
      brush.closePath();
      brush.fillStyle = "#f2f6f6";
      brush.fill();
    };
    const under = () => {
      const total2 = names().length;
      const angle = (((-Math.PI / 2 - rotation) % FULL) + FULL) % FULL;
      return Math.floor(angle / (FULL / Math.max(1, total2))) % total2;
    };
    const tick = () => {
      if (!sound.checked || !context) return;
      const source = context.createOscillator();
      const gain = context.createGain();
      const at = context.currentTime;
      source.frequency.value = 1500;
      gain.gain.setValueAtTime(0.12, at);
      gain.gain.exponentialRampToValueAtTime(1e-3, at + 0.03);
      source.connect(gain).connect(context.destination);
      source.start(at);
      source.stop(at + 0.04);
    };
    const land = (winner) => {
      const list = names();
      rotation = ((rotation % FULL) + FULL) % FULL;
      draw();
      const name = list[winner];
      result.textContent = name;
      say(fill(text.picked, { name }), "ok");
      const release = () => {
        spinning = false;
        lockNames(false);
        refresh();
      };
      if (remove.checked) {
        window.setTimeout(() => {
          namesField.value = names()
            .filter((item) => item !== name)
            .join("\n");
          persist();
          release();
        }, 1500);
      } else release();
    };
    const startSpin = () => {
      const list = names();
      if (spinning) return;
      if (list.length < 2) {
        say(list.length ? text.addSecondName : text.addFirst, "error");
        return;
      }
      const winner = randomInt(list.length);
      const slice = FULL / list.length;
      const aim =
        -Math.PI / 2 - (winner + 0.15 + (0.7 * randomInt(1e3)) / 1e3) * slice;
      const begin = rotation;
      const end =
        aim +
        FULL * Math.ceil((begin + (5 + randomInt(3)) * FULL - aim) / FULL);
      spinning = true;
      lockNames(true);
      [spin, spinTop].forEach((button) => {
        button.disabled = true;
      });
      result.textContent = "";
      if (window.AudioContext) {
        context ?? (context = new AudioContext());
        void context.resume().catch(() => {});
      }
      if (calm.matches) {
        rotation = end;
        land(winner);
        return;
      }
      const startedAt = performance.now();
      let last = under();
      const step = (now) => {
        const progress = Math.min(1, (now - startedAt) / 4500);
        rotation = begin + (end - begin) * (1 - (1 - progress) ** 4);
        draw();
        const current = under();
        if (current !== last) {
          last = current;
          tick();
        }
        if (progress < 1) request = requestAnimationFrame(step);
        else land(winner);
      };
      request = requestAnimationFrame(step);
    };
    const refresh = () => {
      const total2 = names().length;
      canvas.setAttribute(
        "aria-label",
        total2 ? plural(text.wheelNames, total2) : text.wheelNoNames,
      );
      [spin, spinTop].forEach((button) => {
        button.disabled = spinning || total2 < 2;
      });
      draw();
      return total2;
    };
    [spin, spinTop].forEach((button) =>
      button.addEventListener("click", startSpin),
    );
    canvas.addEventListener("click", startSpin);
    namesField.addEventListener("input", () => {
      persist();
      const total2 = refresh();
      if (!spinning) result.textContent = total2 ? "" : text.addNames;
      say(total2 ? plural(text.namesOnWheel, total2) : text.empty);
    });
    listSelect.addEventListener("change", () => {
      saved.current = listSelect.value;
      namesField.value = (saved.lists[saved.current] ?? []).join("\n");
      if (!embedded) save(KEY, saved);
      showLists();
      const total2 = refresh();
      say(
        total2 ? fill(text.loaded, { list: saved.current }) : text.loadedEmpty,
      );
    });
    saveList.addEventListener("click", () => {
      const name = listName.value.trim();
      if (!name) {
        say(text.typeNameFirst, "error");
        listName.focus();
        return;
      }
      saved.lists[name] = names();
      saved.current = name;
      if (!embedded) save(KEY, saved);
      showLists();
      say(
        plural(text.listSaved, saved.lists[name].length, { list: name }),
        "ok",
      );
    });
    deleteList.addEventListener("click", () => {
      const name = saved.current;
      delete saved.lists[name];
      saved.current = "";
      if (!embedded) save(KEY, saved);
      showLists();
      say(fill(text.listDeleted, { list: name }));
    });
    [sound, colors].forEach((box) => box.addEventListener("change", draw));
    remove.addEventListener("change", () => {
      say(remove.checked ? text.winnerLeaves : text.winnersStay);
    });
    exit.addEventListener("click", () => {
      void document.exitFullscreen().catch(() => {});
    });
    fullscreenControl(scope.root, el("[data-fullscreen]"), {
      labels: { enter: text.fullscreen, exit: text.exitFullscreen },
      onChange: (on) => {
        exit.hidden = !on;
        spinTop.hidden = !on;
      },
      onFail: () => say(text.fullscreenUnavailable),
    });
    const observer = new ResizeObserver(() => {
      if (!spinning) draw();
    });
    observer.observe(canvas);
    window.addEventListener("pagehide", () => {
      cancelAnimationFrame(request);
      observer.disconnect();
      void context?.close();
      context = void 0;
    });
    const shared = embedded ? null : readHash().get("names");
    if (shared) namesField.value = unpackNames(shared).join("\n");
    else
      namesField.value = (
        saved.current ? (saved.lists[saved.current] ?? []) : saved.draft
      ).join("\n");
    showLists();
    const total = refresh();
    say(total ? plural(text.ready, total) : text.start);
    el("[data-fullscreen]").disabled = false;
  }
})();
