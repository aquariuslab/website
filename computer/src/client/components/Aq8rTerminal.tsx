import { useEffect, useRef, useState } from 'react';
import computerMd from '../../../copy/computer.md';
import { parseStructuredCopy } from '../../shared/copyParser';
import { aq8rBridge } from '../vendor/computer/aq8rBridge';
import { AQ8R_NETLIST } from '../vendor/computer/netlist';
import { RAM_TOTAL_JUNCTIONS, ROM_TOTAL_JUNCTIONS } from '../vendor/computer/junctionMemory';

const COMPUTER_COPY = parseStructuredCopy(computerMd);
const TOTAL_JUNCTIONS =
  AQ8R_NETLIST.junctionCount + ROM_TOTAL_JUNCTIONS + RAM_TOTAL_JUNCTIONS;

export function Aq8rTerminal({ phoneHidden = false }: { phoneHidden?: boolean }) {
  const [transcript, setTranscript] = useState('');
  const [inputLine, setInputLine] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);

  const scrollRef = useRef<HTMLPreElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const unsub = aq8rBridge.subscribe((txt) => {
      setTranscript(txt);
    });
    return unsub;
  }, []);

  // Pause the single-machine AQ-8R worker whenever the tab is hidden or this tab is not open on phone
  useEffect(() => {
    const mq =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(max-width: 768px)')
        : null;
    const syncPause = () => {
      const hidden =
        (typeof document !== 'undefined' && document.hidden) ||
        (phoneHidden && Boolean(mq?.matches));
      aq8rBridge.setPaused(hidden);
    };
    syncPause();
    document.addEventListener('visibilitychange', syncPause);
    mq?.addEventListener?.('change', syncPause);
    return () => {
      document.removeEventListener('visibilitychange', syncPause);
      mq?.removeEventListener?.('change', syncPause);
      aq8rBridge.setPaused(true);
    };
  }, [phoneHidden]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcript]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = inputLine;
    if (cmd.trim().length > 0) {
      setHistory((prev) => [cmd, ...prev.slice(0, 31)]);
    }
    setHistIdx(-1);
    setInputLine('');
    aq8rBridge.submitCommandLine(cmd);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    e.stopPropagation();
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0) {
        const nextIdx = Math.min(history.length - 1, histIdx + 1);
        setHistIdx(nextIdx);
        setInputLine(history[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx > 0) {
        const nextIdx = histIdx - 1;
        setHistIdx(nextIdx);
        setInputLine(history[nextIdx]);
      } else {
        setHistIdx(-1);
        setInputLine('');
      }
    }
  };

  return (
    <section
      className={`aq-pane${phoneHidden ? ' is-phone-hidden' : ''}`}
      aria-label="AQ-8R Aquarius junction computer"
      data-terminal="aq8r"
    >
      <div className="aq-pane-head">
        <div className="aq-pane-title-wrap">
          <div className="aq-pane-title">{COMPUTER_COPY.fields['AQ-8R title'] || 'AQ-8R'}</div>
          <div className="aq-pane-meta">
            {(COMPUTER_COPY.fields['AQ-8R description'] || '').replace(
              '180,737',
              TOTAL_JUNCTIONS.toLocaleString('en-US')
            )}
          </div>
        </div>
        <div className="aq-pane-actions">
          <span className="aq-pane-state is-ready">
            {COMPUTER_COPY.fields['AQ-8R state ready'] || 'running locally'}
          </span>
          <button type="button" className="aq-btn aq-btn--compact" onClick={() => aq8rBridge.reset()}>
            {COMPUTER_COPY.fields['Reset button'] || 'reset'}
          </button>
        </div>
      </div>

      <div className="aq-aq8r-body" onClick={() => inputRef.current?.focus()}>
        <pre ref={scrollRef} className="aq-aq8r-out" data-aq8r-output tabIndex={0}>
          {transcript}
        </pre>
        <form className="aq-aq8r-form" onSubmit={onSubmit}>
          <span className="aq-aq8r-caret" aria-hidden="true">
            &gt;
          </span>
          <input
            ref={inputRef}
            type="text"
            className="aq-aq8r-in"
            data-aq8r-input
            value={inputLine}
            onChange={(e) => setInputLine(e.target.value)}
            onKeyDown={onKeyDown}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            aria-label="AQ-8R terminal input"
            placeholder={
              COMPUTER_COPY.fields['AQ-8R placeholder'] ||
              'help · fib 10 · 23 + 89 · peek 0x10 · run ...'
            }
          />
        </form>
      </div>
    </section>
  );
}
