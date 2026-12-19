"use client";

import { useEffect, useState } from "react";

type Summary = { visits?: unknown; cross_site_bills?: unknown };

// 近 7 天真实结果数（站长要求 orq_r1ry6gepbj / orq_r1s8623o8a）：读本站自己的事件汇总端点
// GET /api/_site/summary 的原始计数。页面上的所有真实统计块都共用这一个端点、这一个请求路径，
// 两处数字必然一致；0 就如实写 0。取不到数就什么都不写，绝不拿估算或占位数字冒充真实记录。
export function SevenDayStats({ className }: { className?: string }) {
  const [summary, setSummary] = useState<{ visits: number; bills: number } | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/_site/summary", { headers: { accept: "application/json" } })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: Summary | null) => {
        if (!alive) return;
        const visits = Number(data?.visits);
        const bills = Number(data?.cross_site_bills);
        if (Number.isFinite(visits) && Number.isFinite(bills)) setSummary({ visits, bills });
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  if (!summary) return null;
  return (
    <p className={className} data-live-stats="7d">
      近 7 天本站真实记录：{summary.visits} 次来访，访客算出 {summary.bills} 份跨站账单；访客填的用量不上传。
    </p>
  );
}
