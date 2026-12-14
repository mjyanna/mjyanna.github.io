(() => {
  const entry = document.querySelector(".signature");
  const game = document.getElementById("badminton");
  const court = document.getElementById("play-court");
  const shuttle = document.getElementById("shuttle");
  const zone = document.getElementById("hit-zone");
  const hint = document.getElementById("rally-hint");
  const score = document.getElementById("returns");
  const record = document.getElementById("best-rally");
  const goal = document.getElementById("rally-goal");
  const story = document.getElementById("yu-story");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const skies = [...court.querySelectorAll(".sky")];
  const scenes = ["night", "blossom", "aurora", "dunes", "snow"];
  const names = ["Starry night", "Cherry blossoms", "Aurora", "Desert sunset", "Snow peaks"];
  let milestone = 2;
  let best = 0;
  let count = 0;
  let phase = "ready";
  let elapsed, previous, frame, duration, origin, position, height;

  const jiayu = document.getElementById("jiayu-bird");
  const visitor = document.getElementById("visitor-bird");
  let targetX, jiayuStart, visitorStart;
  let jiayuX = 0;
  let visitorX = 0;

  function positionBirds(left, right) {
    jiayuX = left;
    visitorX = right;
    jiayu.setAttribute("transform", `translate(${left} 0)`);
    visitor.setAttribute("transform", `translate(${right} 0)`);
  }

  function move(x, y, angle) {
    position = { x, y };
    shuttle.setAttribute("transform", `translate(${x} ${y}) rotate(${angle})`);
  }

  function swing(id) {
    if (reduced.matches) return;
    document.getElementById(id).animate([
      { transform: "rotate(-38deg)" },
      { transform: "rotate(24deg)", offset: .4 },
      { transform: "rotate(0deg)" }
    ], { duration: 250 });
  }

  function launch(direction, arch) {
    phase = direction;
    origin = position;
    height = arch;
    jiayuStart = jiayuX;
    visitorStart = visitorX;
    // Short shots pull the receiver toward the net. High clears send it back.
    const depth = Math.min(1, Math.max(0, (arch - 87) / 42));
    const offset = reduced.matches ? 0 : 86 - 112 * depth;
    targetX = direction === "incoming" ? 469 - offset : 131 + offset;
    elapsed = 0;
    duration = Math.max(760, 1250 - count * 45);
    zone.setAttribute("opacity", "0");
    hint.textContent = "";
  }

  function draw(now) {
    elapsed += Math.min(now - previous, 50);
    previous = now;
    const incoming = phase === "incoming";
    const t = Math.min(1, elapsed / duration);
    const progress = Math.min(1, t / .82);
    const ease = progress * progress * (3 - 2 * progress);
    const left = incoming ? 0 : targetX - 131;
    const right = incoming ? targetX - 469 : 0;
    positionBirds(jiayuStart + (left - jiayuStart) * ease,
      visitorStart + (right - visitorStart) * ease);
    const dx = targetX - origin.x;
    const dy = 172 - origin.y;
    const slope = dy - 4 * height * (1 - 2 * t);
    move(origin.x + dx * t, origin.y + dy * t - 4 * height * t * (1 - t),
      Math.atan2(slope, dx) * 180 / Math.PI);

    if (incoming && t >= .88) {
      zone.setAttribute("opacity", "1");
      hint.textContent = "Swing!";
    }
    if (t === 1 && !incoming) {
      swing("jiayu-racket");
      launch("incoming", 87 + Math.random() * 46);
    } else if (incoming && elapsed > duration + 240 && !reduced.matches) {
      const drop = Math.min(1, (elapsed - duration - 240) / 180);
      move(targetX + drop * 26, 172 + 72 * drop * drop, 76);
      if (drop === 1) {
        phase = "ready";
        zone.setAttribute("opacity", "0");
        hint.textContent = "Tap to rally again";
        return;
      }
    }
    frame = requestAnimationFrame(draw);
  }

  function showScene(index) {
    court.dataset.scene = scenes[index] || "";
    skies.forEach(sky => sky.classList.toggle("active", sky.classList.contains(scenes[index])));
  }

  function play() {
    if (phase === "ready") {
      goal.textContent = story.hidden ? "Return two shots to discover my name’s story." : `Reach a rally of ${milestone} for a new sky.`;
      count = 0;
      score.textContent = "0";
      positionBirds(0, 0);
      move(131, 172, -45);
      swing("jiayu-racket");
      launch("incoming", 104);
      previous = performance.now();
      frame = requestAnimationFrame(draw);
      return;
    }
    if (phase !== "incoming") return;
    swing("your-racket");
    if (elapsed < duration * .88) {
      hint.textContent = "Wait for the glow";
      return;
    }
    count++;
    if (story.hidden && count === 1) goal.textContent = "One more return!";
    if (count === milestone) {
      const index = ((count - 2) / 3) % scenes.length;
      showScene(index);
      milestone += 3;
      story.hidden = false;
      game.dispatchEvent(new Event("yu-unlocked"));
      goal.textContent = `${names[index]} · Next sky at ${milestone} returns`;
    }
    best = Math.max(best, count);
    score.textContent = count;
    record.textContent = best;
    launch("outgoing", elapsed < duration ? 68 : 122);
  }

  entry.addEventListener("click", () => {
    game.showModal();
    court.focus();
  });
  court.addEventListener("click", play);
  court.addEventListener("keydown", event => {
    if (event.code === "Space" || event.key === "Enter") {
      event.preventDefault();
      if (!event.repeat) play();
    }
  });
  game.addEventListener("close", () => {
    cancelAnimationFrame(frame);
    phase = "ready";
    story.hidden = true;
    milestone = 2;
    showScene(-1);
    goal.textContent = "Return two shots to discover my name’s story.";
    hint.textContent = "Tap to serve";
    zone.setAttribute("opacity", "0");
    score.textContent = "0";
    positionBirds(0, 0);
    move(131, 172, -45);
  });
  entry.hidden = false;
})();
