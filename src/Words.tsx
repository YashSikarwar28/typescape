import React, { useLayoutEffect, useRef, useState } from "react";
import { makeCaret } from "./caret";
import type { Test } from "./score.mjs";

export function Words({
  test,
  input,
}: {
  test: Test;
  input: React.RefObject<HTMLInputElement | null>;
}) {
  const box = useRef<HTMLDivElement>(null),
    active = useRef<HTMLSpanElement>(null),
    cursor = useRef<HTMLElement>(null);
  const pos = test.typed.length;
  const motion = useRef<ReturnType<typeof makeCaret> | null>(null);
  const [layout, syncLayout] = useState(0);
  useLayoutEffect(() => {
    const controller = makeCaret(cursor.current!);
    motion.current = controller;
    return () => controller.stop();
  }, [test, layout]);

  useLayoutEffect(() => {
    function align() {
      const el = active.current,
        wrap = box.current,
        bar = cursor.current;
      if (!el || !wrap || !bar) return;
      const height = parseFloat(getComputedStyle(wrap).lineHeight);
      const y =
        Math.floor((el.offsetTop + el.offsetHeight / 2) / height) * height;
      const scroll = Math.max(0, y - height);
      wrap.style.transform = "translateY(-" + scroll + "px)";
      const x =
        el.getBoundingClientRect().left - wrap.getBoundingClientRect().left;
      motion.current?.move(
        Math.max(0, x - bar.offsetWidth / 2),
        y + (height - bar.offsetHeight) / 2,
        test.start === null,
      );
    }
    align();
  }, [test, pos, layout]);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => {
      const el = active.current;
      if (el) syncLayout((v) => v + 1);
    });
    observer.observe(box.current!.parentElement!);
    document.fonts.ready.then(() => syncLayout((v) => v + 1));
    return () => observer.disconnect();
  }, []);
  return (
    <div className="words" onClick={() => input.current?.focus()}>
      <div ref={box}>
        <i
          ref={cursor}
          aria-hidden="true"
          className={test.start === null ? "idle" : ""}
        />
        {test.target
          .slice(0, pos + 320)
          .split("")
          .map((c: string, j: number) => {
            return (
              <span
                key={j}
                ref={j === pos ? active : null}
                className={j >= pos ? "" : test.typed[j] === c ? "ok" : "bad"}
              >
                {c}
              </span>
            );
          })}
      </div>
    </div>
  );
}
