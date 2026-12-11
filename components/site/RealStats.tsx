"use client";

import { useEffect, useState } from "react";

type Summary = {
  ok: boolean;
  windowDays: number;
  visits: number;
  toolRuns: number;
  results: number;
};

/**
 * The site's own last-7-days counts, read from its event log and shown as they
 * are: a zero stays a zero, nothing is padded, and when the counts cannot be
 * read the line says nothing at all rather than inventing a number.
 */
export function RealStats() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/_site/summary")
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!alive) return;
        if (data && data.ok === true && typeof data.visits === "number" && typeof data.results === "number") {
          setSummary(data);
        } else {
          setFailed(true);
        }
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  if (failed) {
    return (
      <p className="real-stats">
        近 7 天真实结果数暂时读不出来（本站事件日志没有应答）；本站不摆编造的数字，读出来后会原样显示在这里。
      </p>
    );
  }
  if (!summary) return null;
  return (
    <p className="real-stats">
      近 {summary.windowDays} 天本站真实记录：{summary.visits} 次来访，访客算出 {summary.results} 份跨站账单（本站事件日志的原始计数，访客填的用量不上传）。
    </p>
  );
}
