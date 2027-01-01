# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
- 2026-12-25 · 站主明确：临时域名保持原样，不代购域名 — owner's words: "临时域名保持原样，不代购。" — why: 站主12月25日原话约束，避免代购或擅动域名 (from dijiang:turn_a82e069383bd4ab18f9d)

## Never do
- 2026-12-25 · 转化试验不重复立项，不新增消费或付费模型 — why: RelayS 真实核价转化试验正在进行，禁止并行重复立项或新增付费模型消费 (from dijiang:turn_a82e069383bd4ab18f9d)
- 2026-12-03 · Never put aria-disabled="true" on an enabled tool start button: Playwright/Puppeteer treat it as not enabled and the acceptance samples fail with "could not be pressed". — why: Cost two rounds on output-unit-bill/missing-units and cross-site-token-bill/missing-output; the not-ready look is .btn--primary.is-waiting plus the field error on press. (from run_c93090e6-26c)
- 2026-12-02 · 压深青绿 #17715F 只许用在票据纸上；墨褐案面 #26211B 上的正文链接一律用强调色 #2FB39B（对案面 6.1:1）。两个颜色不要在同一个上下文里混用。 — why: 草稿曾把 #17715F 设为全局链接色，压在 #26211B 上只有 2.7:1，内页正文里的站内链接会读不清；已在 design_system.variant_defaults.link 与 visual_recipe.css 分开指定并按纸面/案面分工。 (from run_ef5004c8-047-design)
- 2026-12-02 · 首页首屏不许预置任何示例结果：token 数填进去才出账单，示例只放在下面 example 段。 — why: 平台规则「访客输入前结果区不摆做好的示例结果」与冻结文案 tool 段（先填两个数）一致；PRD 里「默认预填示例用量并直接出结果」的写法与它冲突，以后者为准。 (from run_ef5004c8-047-design)

## Product decisions
- 2027-01-01 · 2026-12-31 · BillDesk 首屏在打开时就按已预填的默认输入/输出 token 数算出真实账单并显示（ledger 用 useState 初始化，state 初始 success，首次不滚动）。这更新了旧的「首页首屏不许预置任何示例结果」决定：那条禁的是访客输入为空时摆做好的假示例；输入已预填时按可见默认值算真结果是平台 post-launch 要求（A25），不算预置示例。 — why: 平台 re-check A25：工具打开时已填好 input/output token 却要点一下才出结果；已改为加载即算，dev 实测首屏 data-state=success 且账单非空、无页面错误。 (from run_e8edd9fa-bef)
- 2026-12-03 · 中文站的标题走系统宋体（Songti SC / 思源宋体 / Noto Serif CJK / STSong），正文走系统黑体（PingFang SC / 思源黑体 / 微软雅黑），不把 Noto Serif SC / Noto Sans SC 写进 design_system 的字体栈。 — why: 本工作区近期站点已把 Noto Serif SC 用烂（撞 6 次）、Noto Sans SC 3 次；系统宋黑在没有网络字体时也能在 macOS / Windows / Android 上落成宋体或思源，标题的书卷感和正文的清晰度都保得住。 (from run_200ecd95-aaa-design)
- 2026-12-02 · 免费比价在访客浏览器里按随页面打包的单价算完，付费只卖云端核价（专业版 $6/月 150 次、年付 $60、7 天包 $3 含 20 次）；免费结果完整、可存图、不加遮挡，绝不做免费云端试算。 — why: 站长指令「保留收费，换实现方式」，PRD 2.5 把免费那一半整体搬进浏览器，收费位置从展示位换到核价。 (from run_ef5004c8-047-design)

## Open issues
- 2026-12-30 · 本站设计阶段 render_draft/self_check_draft 渲染因站主停用 Cloudflare 浏览器额度被拒（owner_browser_unavailable:cloud_browser_held）；设计契约已通过 check_design，首页首屏草稿已成并经静态校验 clear，出图待额度恢复后补做即可，勿重画草稿或重跑 check_design。 — why: 2026-12-29 起连续两轮同一阻塞（run_debc1947-345-design、本轮）；渲染不可用不代表草稿未交付，避免下一轮误判需重画。 (from run_420128e2-120-design)
- 2026-12-29 · 本站设计阶段的 render_draft 因站主停用 Cloudflare 浏览器额度不可用；首页首屏草稿已按冻结文案写成并经 self_check_draft 静态校验 clear，正式出图待额度恢复后补做。 — why: run 设计阶段（2026-12-29）报 owner_browser_unavailable:cloud_browser_held；渲染不可用不代表草稿未交付，避免下一轮误判需重画。 (from run_debc1947-345-design)
- 2026-12-21 · 收款通道未核验：Waffo 工作区账号已验证，但本站结账（/api/pay/checkout?plan=pack-7d 等档位）在正式站从未跑通，最近一次预览检查还是测试凭据；价格页如实写「暂未开售：付费通道开放前不收款」。真实订单数必须记「未知」，不可记 0。 — why: 转化归因依赖真实订单读数；结账路径未经核验前，任何订单为 0 的结论都不成立。 (from dijiang:turn_1b1e27bed4bc460e8ba7)
- 2026-12-09 · /contact/ 是联系表单工具（contact-message，form.contact-form）唯一所在页，即工具自己的页面：QA 的 article-embeds-instrument 检查把它误判成「指南页嵌了整站工具」，不要为此删掉或移走表单。 — why: post-launch finding A12（route-2:article-embeds-instrument）复核：ContactForm 只被 components/native/ContactPage.tsx 引用，工具只此一处；删表单会毁掉 contact-message 验收面。 (from run_6312c492-861)
- 2026-12-03 · The home's billing desk must expose each of its three tool ids as its own surface (cross-site-token-bill, output-unit-bill, multi-month-total) — QA finds a tool only by the exact [data-capability="<id>"] selector, so one — why: verify_live turn 18: output-unit-bill and multi-month-total were "not in the plan/report as a control" against the desk's single attribute, and contact-message read "no tool surface on /". Fix by wrapping the real parts of the desk in nested [data-capability]  (from run_c93090e6-26c)
- 2026-12-03 · verify_live's real-use steps still fail on /: both tools need a [data-capability="<tool id>"] surface (multi-month-total, contact-message), and the cloud price check must not POST /api/price-check into a 503 while the ke — why: Turn 15's verify_live reported "no tool surface [data-capability=multi-month-total] on /" and "the tool showed its error state 0.1 s after the start", plus 503 /api/price-check in both Chromium and WebKit; the build check does not press those hooks, so only ve (from run_c93090e6-26c)

## Lessons
- 2026-12-29 · public/fonts/*.woff2 是按当前文案+配置语料生成的子集（scripts/regen-font-subsets.py）；任何文案改动后必须重跑它，否则新字变 tofu。截图要在 preload + document.fonts.ready 之后拍，swap 窗口里整页 JPEG 会拍出空白标题。 — why: 2026-12-29：旧子集只含 919 字缺 98 字；重建子集（706 个 CJK 全覆盖）+ layout.tsx preload 后所有路由 h1 落图正常。 (from run_7b68bc47-fe8)
- 2026-12-29 · 本站 webfont 栈有两处声明：app/globals.css 的 @font-face 与 components/native/recipe-styles.ts 里的 h1/h2/h3/body 字体栈（recipe 表会覆盖标题字体）——只加前者，标题仍走旧栈，CJK 容器上拍出空白标题。给字体栈加族必须两处同步。 — why: run_c93090e6 之后 2026-12-29 修复：Recipe Serif/Sans CJK 追加进 recipe-styles.ts 才让 Site Serif CJK 真正落图；构建后 recipe 哈希文件随 prebuild 更新，勿手改 public/__shipsite/static/。 (from run_7b68bc47-fe8)
- 2026-12-28 · check_design 的 components 检查在文档文本里找小写英文短语「primary button」「secondary button」「not-ready button」：只在 variant_defaults 写中文规格或用大写开头（Primary button）都不算过，必须以小写完整短语出现在 prose 控件规格节里。 — why: run t2：三改 variant_defaults 键名与 CSS 均无效，最后在 prose「Components 控件规格」节写入小写短语后一次通过，耗 4 个检查轮。 (from run_04cef02f-611-design)
- 2026-12-03 · 首页对账台的差额画法：所有已核对站共用同一 0→最高价刻度，最短那行填满核对青，最贵那行在同长处接一截实心墨写着差额；未核对的站整行灰字、横条留空、不给数字。 — why: 这是本站唯一别人没有的读图方式（一眼看出贵出来的那一截），改版时不要退化成三张并列价格卡或纯数字表格。 (from run_200ecd95-aaa-design)
- 2026-12-02 · visual_recipe.css 是整份字符串字段，改它必须整份重发；每轮收尾前用 read_design("visual_recipe") 读回核对，别凭上一轮的交接说明当已改。 — why: 第 3 轮交接说全局链接色与 13px 下限已改，读回发现存储的还是旧版（a{color:var(--accent-ink)} 压在 #26211B 上只有 2.7:1，ladder-head/site-model/tag-cheap/stamp 仍是 12–12.5px，金额 20px 而非 26px）；第 4 轮整份重写后才与 design_system 一致。 (from run_ef5004c8-047-design)
