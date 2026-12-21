import { landscape } from "./brand";
import { Words } from "./Words";
import { passage } from "./passage";
import { load, save } from "./storage";
import { Analytics } from "@vercel/analytics/react";
import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Sun,
  Moon,
  History,
  Settings,
  RotateCw,
  ArrowRight,
  Download,
  Share2,
  X,
} from "lucide-react";
import { Test } from "./score.mjs";
import { Chart, download, type Result } from "./Chart";
import "./style.css";

type Entry = { date: string; duration: number; wpm: number; accuracy: number };
function App() {
  const [image, preview] = useState("");
  useEffect(
    () => () => {
      if (image) URL.revokeObjectURL(image);
    },
    [image],
  );
  const [dark, theme] = useState(() => load("dark", true)),
    [live, toggle] = useState(() => load("live", true));
  const [history, record] = useState<Entry[]>(() => load("history", []));
  const [test, setTest] = useState(
    () => new Test(load("duration", 30), passage()),
  );
  const [result, finish] = useState<Result | null>(null),
    [panel, open] = useState(""),
    [notice, message] = useState("");
  const [, render] = React.useReducer((n: number) => n + 1, 0);
  const input = useRef<HTMLInputElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const d = test.duration;
  function reset(time = d, retry = false) {
    save("duration", time);
    setTest(new Test(time, retry ? test.target : passage()));
    finish(null);
    message("");
    input.current?.focus();
  }
  useEffect(() => {
    save("dark", dark);
    save("live", live);
  }, [dark, live]);
  useEffect(() => {
    if (panel) dialog.current?.showModal();
    else dialog.current?.close();
  }, [panel]);
  useEffect(() => {
    if (notice) {
      const id = setTimeout(() => message(""), 3000);
      return () => clearTimeout(id);
    }
  }, [notice]);
  useEffect(() => {
    let ended = false;
    function update(typed = false) {
      const previousSecond = test.points.length;
      if (result || ended || test.start === null) return;
      if (test.tick(performance.now())) {
        ended = true;
        const r = test.result(),
          best = Math.max(r.wpm, load("best" + d, 0));
        save("best" + d, best);
        const list = [
          {
            date: new Date().toLocaleDateString(),
            duration: d,
            wpm: r.wpm,
            accuracy: r.accuracy,
          },
          ...history,
        ].slice(0, 100);
        save("history", list);
        record(list);
        finish({ ...r, best });
        input.current?.blur();
      } else if (typed || test.points.length !== previousSecond) render();
    }
    function key(e: KeyboardEvent) {
      if (dialog.current?.open || e.ctrlKey || e.metaKey || e.altKey) return;
      if (
        e.key === "Tab" &&
        document.activeElement === input.current &&
        !e.shiftKey
      ) {
        e.preventDefault();
        document.getElementById("restart")?.focus();
        return;
      }
      if (result || (e.key === " " && e.target instanceof HTMLButtonElement))
        return;
      if (e.key === "Backspace" || /^[a-zA-Z ]$/.test(e.key)) {
        e.preventDefault();
        test.key(e.key, performance.now());
        update(true);
        input.current?.focus();
      }
    }
    function before(e: InputEvent) {
      e.preventDefault();
      if (e.inputType === "deleteContentBackward")
        test.key("Backspace", performance.now());
      else if (e.inputType === "insertText" && e.data?.length === 1)
        test.key(e.data, performance.now());
      update(true);
    }
    const field = input.current;
    field?.addEventListener("beforeinput", before);
    window.addEventListener("keydown", key);
    const id = setInterval(() => update(), 60);
    return () => {
      clearInterval(id);
      field?.removeEventListener("beforeinput", before);
      window.removeEventListener("keydown", key);
    };
  }, [test, result]);
  async function share(r: Result) {
    const text =
      "Typescape · " +
      d +
      "s · " +
      r.wpm +
      " WPM · " +
      r.accuracy +
      "% accuracy";
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        message("Score copied");
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") message(text);
    }
  }
  const left = d - test.points.length;
  return (
    <div className={dark ? "app" : "app light"}>
      <header>
        <button
          className="brand"
          onClick={() => reset()}
          aria-label="Typescape home"
        >
          <svg aria-hidden="true" width="42" height="36" viewBox="0 0 40 34">
            <path
              stroke="currentColor"
              fill="none"
              strokeWidth="3.4"
              strokeLinejoin="round"
              strokeLinecap="round"
              d={landscape}
            />
          </svg>
          typescape
        </button>
        <nav>
          <button
            aria-label="Switch theme"
            onClick={() => {
              theme(!dark);
              if (test.start !== null)
                input.current?.focus({ preventScroll: true });
            }}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <button aria-label="History" onClick={() => open("History")}>
            <History />
          </button>
          <button aria-label="Settings" onClick={() => open("Settings")}>
            <Settings />
          </button>
        </nav>
      </header>
      {!result ? (
        <main>
          <div className="times">
            {[15, 30, 60, 120].map((t) => (
              <button key={t} aria-pressed={d === t} onClick={() => reset(t)}>
                {t}s
              </button>
            ))}
          </div>
          <div className="meter">
            <b>{left}s</b>
            {live && <b>{Math.round(test.points.at(-1)?.wpm || 0)} wpm</b>}
          </div>
          <input
            ref={input}
            className="field"
            aria-label="Type the words"
            defaultValue=" "
            autoComplete="off"
            spellCheck="false"
            autoCorrect="off"
            autoCapitalize="none"
            onPaste={(e) => e.preventDefault()}
            onFocus={(e) => e.currentTarget.setSelectionRange(1, 1)}
          />
          <Words test={test} input={input} />
          <button id="restart" aria-label="Restart" onClick={() => reset()}>
            <RotateCw size={32} />
          </button>
          <div className="keys">
            <kbd>tab</kbd> + <kbd>enter</kbd> to restart
          </div>
          <button className="mobile" onClick={() => input.current?.focus()}>
            Tap to type
          </button>
        </main>
      ) : (
        <main className="results">
          <div className="subtitle">
            English &nbsp; · &nbsp; {d} second test
          </div>
          <section>
            {[result.wpm, result.accuracy + "%", result.raw, result.best].map(
              (v, i) => (
                <div key={i}>
                  <strong>{v}</strong>
                  {["WPM", "Accuracy", "Raw WPM", "Personal best"][i]}
                </div>
              ),
            )}
          </section>
          <div className="legend">
            <span>WPM</span>
            <span>Raw WPM</span>
            <span>Errors</span>
          </div>
          <Chart r={result} dark={dark} />
          <p>
            {result.total - result.errors} correct &nbsp;·&nbsp; {result.errors}{" "}
            incorrect &nbsp;·&nbsp; {result.total} total inputs
          </p>
          <div className="actions">
            <button className="primary" onClick={() => reset()}>
              Next test <ArrowRight />
            </button>
            <button onClick={() => reset(d, true)}>
              <RotateCw />
              Retry
            </button>
            <button
              onClick={() =>
                download(result, dark)
                  .then((url) => {
                    preview(url);
                    open("Your result");
                  })
                  .catch(() => message("Download unavailable"))
              }
            >
              <Download />
              Download
            </button>
            <button onClick={() => share(result)}>
              <Share2 />
              Share
            </button>
          </div>
          {notice && <aside role="status">{notice}</aside>}
        </main>
      )}
      <footer className="credits">
        <span>Made by Yash Sikarwar</span>
        <div>
          <a
            href="https://yash-sikarwar.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Portfolio
          </a>
          <a
            href="https://github.com/YashSikarwar28"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
        </div>
      </footer>
      <dialog
        className={panel === "Your result" ? "export" : ""}
        ref={dialog}
        onClose={() => open("")}
      >
        <button className="close" aria-label="Close" onClick={() => open("")}>
          <X />
        </button>
        <h2>{panel}</h2>
        {panel === "Your result" ? (
          <>
            <img
              style={{ width: "100%" }}
              src={image}
              alt="Typescape score card with typing graph"
            />
            <a
              className="save"
              download={"typescape-" + result?.wpm + "wpm.png"}
              href={image}
            >
              Save PNG
            </a>
          </>
        ) : panel === "Settings" ? (
          <>
            <label>
              <input
                type="checkbox"
                checked={live}
                onChange={() => toggle(!live)}
              />{" "}
              Show live WPM
            </label>
            <p>
              Start with your first letter. Use Backspace to correct mistakes.
              The clock keeps running while you type or take a break.
            </p>
            <p>
              WPM counts correct characters remaining, including spaces. Raw
              speed counts every typed character. Accuracy includes mistakes you
              corrected.
            </p>
          </>
        ) : (
          <>
            {!history.length && <p>Finish a test to see your scores here.</p>}
            {history.map((e, i) => (
              <div className="entry" key={i}>
                {e.date} · {e.duration}s{" "}
                <b>
                  {e.wpm} WPM · {e.accuracy}%
                </b>
              </div>
            ))}
            <p>Saved on this device.</p>
          </>
        )}
      </dialog>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <>
    <App />
    {import.meta.env.ENABLE_ANALYTICS && <Analytics />}
  </>,
);
