// The day: one number, the hour in Bangalore (0 to 24), drives the sky, the sun and the moon.
(() => {
  const ZONE = "Asia/Kolkata";
  const DAY_HOURS = 24;
  const SUNRISE = 6;
  const SUNSET = 18;
  const WORK_STARTS = 10;
  const WORK_ENDS = 18;
  const SLEEP_STARTS = 2;
  const SLEEP_ENDS = 8.5;
  const KEY_STEP = 0.25;
  const PAGE_STEP = 1;
  const CLOCK_REFRESH_MS = 10_000;
  const OPENING_MS = 2400;
  const OPENING_HOURS = 12;
  const RETURN_MS = 500;
  const RETURN_MS_PER_HOUR = 150;
  const SPIN_DECAY_PER_MS = 0.004;
  const SPIN_FASTEST = 0.012;
  const SPIN_STOPS_BELOW = 0.0002;
  const TAP_MS = 170;
  const WORDS_MS = 260;
  const GUIDE_WAITS_MS = 350;
  const GUIDE_ARRIVES_MS = 950;
  const GUIDE_PRESSES_MS = 220;
  const GUIDE_DRAG_HOURS = 2.2;
  const GUIDE_DRAG_MS = 1100;
  const GUIDE_FADES_MS = 320;
  const GUIDE_SEEN = "turned-the-day";
  const INK = [3, 5, 31];
  const WHITE = [255, 255, 255];

  // The sky's colour at each hour. Between two hours it is a straight mix.
  const SKY = [
    [0, "#0a1a9c"],
    [4.6, "#0a1a9c"],
    [5.6, "#6a35d6"],
    [6.3, "#ff9fb4"],
    [7.6, "#ffc2cf"],
    [9.2, "#a9dcff"],
    [12, "#7fcbff"],
    [15.8, "#97d5ff"],
    [17.2, "#ffb54a"],
    [18.1, "#ff6238"],
    [18.9, "#8a1fb0"],
    [20, "#0b3fdc"],
    [24, "#0a1a9c"],
  ].map(([hour, hex]) => [hour, [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))]);

  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const wrap = (hour) => ((hour % DAY_HOURS) + DAY_HOURS) % DAY_HOURS;
  const isDay = (hour) => hour >= SUNRISE && hour < SUNSET;

  function bangalore() {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-US", {
        timeZone: ZONE,
        weekday: "short",
        hour: "numeric",
        minute: "numeric",
        hourCycle: "h23",
      })
        .formatToParts(new Date())
        .map((part) => [part.type, part.value]),
    );
    return {
      hour: Number(parts.hour) + Number(parts.minute) / 60,
      weekend: parts.weekday === "Sat" || parts.weekday === "Sun",
    };
  }

  function skyAt(hour) {
    const next = SKY.findIndex(([at]) => at > hour);
    const [fromHour, from] = SKY[next - 1];
    const [toHour, to] = SKY[next];
    const mix = (hour - fromHour) / (toHour - fromHour);
    return from.map((channel, i) => Math.round(channel + (to[i] - channel) * mix));
  }

  function luminance(rgb) {
    const [r, g, b] = rgb.map((channel) => {
      const c = channel / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrast(a, b) {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (light + 0.05) / (dark + 0.05);
  }

  function clock(hour) {
    const minutes = Math.round(hour * 60) % (DAY_HOURS * 60);
    const h = Math.floor(minutes / 60);
    return `${h % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
  }

  function doing(hour, weekend) {
    if (hour >= SLEEP_STARTS && hour < SLEEP_ENDS) return "Probably asleep.";
    if (!weekend && hour >= SLEEP_ENDS && hour < WORK_STARTS) return "Probably not at my desk yet.";
    if (!weekend && hour >= WORK_STARTS && hour < WORK_ENDS) return "Probably at work.";
    return "Probably making an app.";
  }

  // The first frame is already where the opening turn starts, so the sky never jumps.
  const arrival = performance.getEntriesByType("navigation")[0]?.type;
  const fromResume = arrival === "back_forward" || (arrival === "navigate" && document.referrer.startsWith(location.origin));
  const opens = !reduced.matches && !fromResume;
  let hour = wrap(bangalore().hour - (opens ? OPENING_HOURS : 0));
  let live = true;
  let frame = 0;
  let parts = null;
  let guiding = false;

  function paint() {
    const sky = skyAt(hour);
    const ink = contrast(sky, INK) >= contrast(sky, WHITE) ? INK : WHITE;
    root.style.setProperty("--hour", hour.toFixed(4));
    root.style.setProperty("--sky", `rgb(${sky})`);
    root.style.setProperty("--on-sky", `rgb(${ink})`);
    root.dataset.part = isDay(hour) ? "day" : "night";
    if (!parts) return;
    const now = clock(hour);
    const what = doing(hour, bangalore().weekend);
    parts.time.textContent = now;
    if (parts.doing.textContent !== what) {
      parts.doing.textContent = what;
      if (!reduced.matches) parts.doing.animate({ opacity: [0, 1], translate: ["0 0.5em", "0 0"] }, { duration: WORDS_MS, easing: "ease-out" });
    }
    parts.dial.setAttribute("aria-valuenow", hour.toFixed(2));
    parts.dial.setAttribute("aria-valuetext", `${now} in Bangalore. ${what}`);
    // The cursor sits on the side of the sun or moon with more room for its words.
    if (guiding !== "dragging") parts.guide.dataset.side = wrap(hour - SUNRISE) % (DAY_HOURS / 2) > DAY_HOURS / 4 ? "left" : "right";
    parts.back.parentElement.dataset.live = String(live);
    parts.back.disabled = live;
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function set(next) {
    hour = wrap(next);
    paint();
  }

  // Turns the day from one hour to another. The distance can be more than a day or negative.
  const easeOut = (p) => 1 - (1 - p) ** 4;
  const easeGently = (p) => (1 - Math.cos(Math.PI * p)) / 2;
  const easeInOut = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2);

  function turn(from, distance, ms, done, ease = easeOut) {
    stop();
    if (reduced.matches) {
      set(from + distance);
      done?.();
      return;
    }
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, Math.max(0, (now - start) / ms));
      set(from + distance * ease(p));
      if (p < 1) frame = requestAnimationFrame(step);
      else {
        frame = 0;
        done?.();
      }
    };
    frame = requestAnimationFrame(step);
  }

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const drag = (distance) => new Promise((resolve) => turn(hour, distance, GUIDE_DRAG_MS, resolve, easeInOut));

  // The cursor comes in, drags the sun or moon along and back, then rests on it until someone drags.
  async function showGuide() {
    try {
      if (sessionStorage.getItem(GUIDE_SEEN)) return;
    } catch {}
    const { guide } = parts;
    guiding = "waiting";
    guide.hidden = false;
    if (reduced.matches) return;
    guide.dataset.step = "away";
    await wait(GUIDE_WAITS_MS);
    if (!guiding) return;
    guide.dataset.step = "here";
    await wait(GUIDE_ARRIVES_MS);
    if (!guiding) return;
    guide.dataset.step = "hold";
    await wait(GUIDE_PRESSES_MS);
    if (!guiding) return;
    guiding = "dragging";
    // Drag away from the nearer horizon, so the cursor stays in the sky.
    const ahead = guide.dataset.side === "left" ? -GUIDE_DRAG_HOURS : GUIDE_DRAG_HOURS;
    await drag(ahead);
    if (!guiding) return;
    await drag(-ahead);
    if (!guiding) return;
    guiding = "waiting";
    guide.dataset.step = "here";
  }

  function endGuide() {
    try {
      sessionStorage.setItem(GUIDE_SEEN, "yes");
    } catch {}
    if (!guiding) return;
    guiding = false;
    parts.guide.dataset.step = "gone";
    setTimeout(() => (parts.guide.hidden = true), GUIDE_FADES_MS);
  }

  function backToNow() {
    const target = bangalore().hour;
    let distance = target - hour;
    if (distance > DAY_HOURS / 2) distance -= DAY_HOURS;
    if (distance < -DAY_HOURS / 2) distance += DAY_HOURS;
    live = true;
    turn(hour, distance, RETURN_MS + RETURN_MS_PER_HOUR * Math.abs(distance), undefined, easeGently);
  }

  function wireDrag() {
    let last = 0;
    let lastTime = 0;
    let speed = 0;
    const angle = (event) => {
      const box = parts.orbit.getBoundingClientRect();
      const x = (box.left + box.width / 2 - event.clientX) / (box.width / 2);
      const y = (box.bottom - event.clientY) / box.height;
      return Math.atan2(y, x);
    };
    const spin = (then) => (now) => {
      const ms = now - then;
      speed *= Math.exp(-SPIN_DECAY_PER_MS * ms);
      set(hour + speed * ms);
      frame = Math.abs(speed) > SPIN_STOPS_BELOW ? requestAnimationFrame(spin(now)) : 0;
    };
    for (const body of parts.bodies) {
      body.addEventListener("pointerdown", (event) => {
        if (event.button) return;
        event.preventDefault();
        stop();
        endGuide();
        parts.dial.focus({ preventScroll: true, focusVisible: false });
        body.setPointerCapture(event.pointerId);
        last = angle(event);
        lastTime = event.timeStamp;
        speed = 0;
        root.dataset.dragging = "";
      });
      body.addEventListener("pointermove", (event) => {
        if (!body.hasPointerCapture(event.pointerId)) return;
        const at = angle(event);
        let delta = at - last;
        if (delta > Math.PI) delta -= 2 * Math.PI;
        if (delta < -Math.PI) delta += 2 * Math.PI;
        if (!delta) return;
        const hours = (delta * (DAY_HOURS / 2)) / Math.PI;
        const fresh = hours / Math.max(8, event.timeStamp - lastTime);
        speed = Math.max(-SPIN_FASTEST, Math.min(SPIN_FASTEST, fresh));
        last = at;
        lastTime = event.timeStamp;
        live = false;
        set(hour + hours);
      });
      const release = (event) => {
        if (!("dragging" in root.dataset)) return;
        delete root.dataset.dragging;
        const paused = event.timeStamp - lastTime > 80;
        if (live || paused || reduced.matches) return;
        frame = requestAnimationFrame(spin(performance.now()));
      };
      body.addEventListener("pointerup", release);
      body.addEventListener("pointercancel", release);
    }
  }

  function wireKeys() {
    const steps = {
      ArrowRight: KEY_STEP,
      ArrowUp: KEY_STEP,
      ArrowLeft: -KEY_STEP,
      ArrowDown: -KEY_STEP,
      PageUp: PAGE_STEP,
      PageDown: -PAGE_STEP,
    };
    parts.dial.addEventListener("keydown", (event) => {
      if (event.key === "Home" || event.key === "Escape") backToNow();
      else if (event.key in steps) {
        stop();
        endGuide();
        live = false;
        set(hour + steps[event.key]);
      } else return;
      event.preventDefault();
    });
  }

  // Each app picture is a pair of real captures. The button taps the picture, then shows the second one.
  function wirePictures() {
    for (const button of document.querySelectorAll("[data-swap]")) {
      const picture = document.getElementById(button.dataset.swap);
      const words = button.querySelectorAll(".flip > span");
      button.hidden = false;
      button.addEventListener("click", () => {
        const on = button.toggleAttribute("data-on");
        words.forEach((word, i) => word.setAttribute("aria-hidden", String(on === (i === 0))));
        picture.toggleAttribute("data-back", !on);
        picture.removeAttribute("data-tap");
        // Reading the size restarts the tap when the button is pressed again quickly.
        void picture.offsetWidth;
        picture.setAttribute("data-tap", "");
        setTimeout(() => picture.toggleAttribute("data-on", button.hasAttribute("data-on")), reduced.matches ? 0 : TAP_MS);
      });
    }
  }

  paint();

  document.addEventListener("DOMContentLoaded", () => {
    const find = (name) => document.querySelector(`[data-${name}]`);
    parts = {
      dial: find("dial"),
      orbit: find("orbit"),
      time: find("time"),
      doing: find("doing"),
      guide: find("guide"),
      back: find("back"),
      bodies: document.querySelectorAll("[data-body]"),
    };
    wireDrag();
    wireKeys();
    wirePictures();
    parts.back.addEventListener("click", () => {
      parts.dial.focus({ preventScroll: true, focusVisible: false });
      backToNow();
    });
    const now = bangalore().hour;
    if (opens && scrollY < innerHeight / 2 && !document.hidden) turn(now - OPENING_HOURS, OPENING_HOURS, OPENING_MS, showGuide, easeGently);
    else {
      set(now);
      showGuide();
    }
    const followClock = () => {
      if (live && !frame) set(bangalore().hour);
    };
    setInterval(followClock, CLOCK_REFRESH_MS);
    document.addEventListener("visibilitychange", followClock);
  });
})();
