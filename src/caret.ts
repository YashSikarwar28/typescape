// A critically damped spring keeps its velocity when another key arrives.
// Use elapsed time so the feel stays consistent across refresh rates.
export function makeCaret(bar: HTMLElement) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let x = 0,
    y = 0,
    goal = 0,
    velocity = 0,
    last = 0,
    frame = 0;
  function draw() {
    bar.style.transform = "translate3d(" + x + "px," + y + "px,0)";
  }
  function tick(time: number) {
    frame = 0;
    const dt = Math.max(0, time - last) / 1000;
    last = time;
    const speed = 42;
    const delta = x - goal;
    const ease = Math.exp(-speed * dt);
    const slope = velocity + speed * delta;
    x = goal + (delta + slope * dt) * ease;
    velocity = (velocity - speed * slope * dt) * ease;
    if (Math.abs(x - goal) < 0.08 || reduced.matches) {
      x = goal;
      velocity = 0;
    } else frame = requestAnimationFrame(tick);
    draw();
  }
  return {
    move(next: number, top: number, snap: boolean) {
      if (snap || reduced.matches || top !== y) {
        cancelAnimationFrame(frame);
        frame = velocity = 0;
        goal = x = next;
        y = top;
        draw();
        return;
      }
      if (goal === next) return;
      if ((next - x) * velocity < 0) velocity = 0;
      goal = next;
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    },
    stop() {
      cancelAnimationFrame(frame);
    },
  };
}
