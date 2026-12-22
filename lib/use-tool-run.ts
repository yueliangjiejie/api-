"use client";

// One confirmed run of a client tool whose result computes instantly on the
// device (the bill desk, the generative-model bill). begin() moves the tool
// frame through its working state for a tick, so the measurement kit sees
// task_start on the move in and task_complete when the run ends, and the
// site's own success event (cross_site_bill) fires exactly once per confirmed
// run, at that same moment. Nothing else about the flow changes: the result
// still shows as soon as the inputs are valid.

import { useCallback, useEffect, useRef, useState } from "react";

export function useToolRun(onDone: () => void): { working: boolean; begin: () => void } {
  const [working, setWorking] = useState(false);
  const done = useRef(onDone);
  done.current = onDone;

  const begin = useCallback(() => setWorking(true), []);

  useEffect(() => {
    if (!working) return;
    const timer = window.setTimeout(() => {
      setWorking(false);
      done.current();
    }, 250);
    return () => window.clearTimeout(timer);
  }, [working]);

  return { working, begin };
}
