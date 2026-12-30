// The shutdown record set behind /shutdowns/' 查记录 lookup (capability shutdown-lookup).
// The page records only events confirmed against a public first-party source
// (owner decisions: 停运名单出处/逐项核价明细缺链接 — no invented entries, no
// invented links). 核到一条加一条：add a record only when its official
// announcement page has been checked; leave the set empty otherwise, so the
// lookup honestly answers 暂无已确认记录.
export type ShutdownRecord = {
  /** 平台名，以官方站点为准 */
  station: string;
  /** 公告或实际停服日期 (YYYY-MM-DD) */
  date: string;
  /** 下线 / 收缩 / 恢复 */
  status: "下线" | "收缩" | "恢复";
  /** 退款 / 提现 / 作废 / 未公布 */
  balance: string;
  /** 官方公告或可复核链接 */
  sourceUrl: string;
};

export const SHUTDOWN_RECORDS: ShutdownRecord[] = [];
