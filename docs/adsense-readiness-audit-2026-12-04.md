# AdSense 申请前核查（2026-12-04）

## 结论与范围

对象：`https://www.playbyfingering.com`，申请前、尚未投放 AdSense 广告。结论：**网站代码准备就绪；部署并复核后，可以在 AdSense 后台添加网站并提交审核。** Google 是否批准仍由 Google 决定。账户资格、重复账户、广告验证、各歌曲作品的使用依据、广告投放地域与同意设置，无法仅凭代码确认。

依据：本地 `adsense-site-auditor/references/adsense-requirements.md` 的 73 项清单，并核对 [AdSense eligibility](https://support.google.com/adsense/answer/9724?hl=en) 与 [privacy disclosure](https://support.google.com/adsense/answer/1348695?hl=en) 的 Google 官方页面。Google 官方规定优先于第三方清单。

本次实测：`npm run build` 生成 765 个静态页面；`npm run validate:content` 为 0 issue，`npm run validate:songbook` 为 0 error、208 个既有警告；`git diff --check` 通过。桌面 1440px 和手机 390px 浏览器实测首页、Privacy、Mojito、Happy Birthday、Learn、About、Copyright 均 200、页脚 Privacy 可达、无横向溢出或页面 JS 错误；Mojito runtime 返回 200。公开曲库 706 首都有 SEO profile，355 首原本共用说明的歌曲已更换为依据各自开头旋律特征的说明，公开歌曲的 `background + practice` 完全重复组为 0。绝对音名已从新增说明中移除，以免与乐器移调冲突。

## 上线与后台待办

1. 部署后检查线上 `/privacy`、首页页脚、代表歌曲、Learn 和 sitemap。部署前线上 `/privacy` 为 404，`/ads.txt` 为 404；首页、歌曲、Learn 和 sitemap 曾返回 200，偶发 TLS 重置来自当前检查网络，无法据此断言网站故障。
2. 申请人确认年满 18 岁或使用符合要求的主体、没有重复 AdSense 账户，并在 AdSense 后台添加 `playbyfingering.com`，按后台提供的方式完成站点验证。用户已说明域名及账户归本人，网站面向乐器初学者而非专门面向儿童。
3. 核实歌曲作品、歌词、编配的使用依据。项目 runtime 和静态资产的授权已由项目方确认，但与每首歌曲作品的依据是不同事项；本次代码审计无法逐首证明。
4. 取得真实 `ca-pub-...` 后再配置 `/ads.txt`；不要填虚构 ID。实际投放前，按投放地区配置适用的同意管理方案，并更新广告服务披露。当前 Privacy 已说明未来广告的可能处理方式，但尚无广告代码。

## 73 项逐项结果

`Pass` 表示本轮有证据，`Unknown` 表示须由账号所有者、Google 后台或稳定网络确认，`N/A` 表示当前尚无该广告功能或网站不涉及该内容。部署前 Privacy 相关 `Pass` 为**本地候选版本**的结果，须经线上复核。

| ID | 状态 | 证据 / 后续动作 |
| --- | --- | --- |
| ADS-ELIG-01 | Unknown | 申请主体年龄与资格由账户所有者确认。 |
| ADS-ELIG-02 | Unknown | 是否存在同主体重复账户由账户所有者确认。 |
| ADS-ELIG-03 | Unknown | 代码未见硬性违规；歌曲作品依据仍须核实。 |
| ADS-ELIG-04 | N/A | 自建网站，不走 YouTube/Blogger 托管申请。 |
| ADS-OWN-01 | Pass | 可修改 Next.js 根布局 `<head>`。 |
| ADS-OWN-02 | Pass | 用户已确认域名和账户归本人；后台验证仍待完成。 |
| ADS-OWN-03 | Pass | 桌面、移动浏览器渲染实测正常。 |
| ADS-SITE-01 | Unknown | 尚未在 AdSense 后台添加并审核网站。 |
| ADS-SITE-02 | Pass | 根布局可部署 AdSense 提供的验证标签或代码。 |
| ADS-TXT-01 | N/A | 暂无发布商 ID 和 ads.txt；配置后须含正确 Google seller 行。 |
| ADS-TXT-02 | Unknown | `/ads.txt` 尚未发布；取得真实 ID 后补齐。 |
| ADS-CONTENT-01 | Pass | 706 首可交互歌曲页面、指法图、播放工具和 Learn 内容。 |
| ADS-CONTENT-02 | Unknown | 站点有自有工具与说明；逐首作品依据仍待核实。 |
| ADS-CONTENT-03 | Pass | 代表歌曲具有谱面、说明和练习工具，Learn 有正文。 |
| ADS-CONTENT-04 | Pass | 不是空站或建设中页面；代表页返回 200。 |
| ADS-CONTENT-05 | N/A | 尚未投放广告。 |
| ADS-CONTENT-06 | Pass | 公开站主要内容为英语。 |
| ADS-CONTENT-07 | N/A | 当前无公开评论或用户投稿。 |
| ADS-CONTENT-08 | Pass | 公开说明的完全重复组合清零，未见刻意堆关键词；未来新增歌仍需编辑审核。 |
| ADS-UX-01 | Pass | 两种视口的主要公开页面、页脚入口实测可用。 |
| ADS-UX-02 | Pass | 首页、歌曲、Learn、About、Copyright 有明确导航。 |
| ADS-UX-03 | Pass | 抽检主要入口未见伪下载或虚假跳转；日后广告位仍需复核。 |
| ADS-UX-04 | Pass | 抽检页面无自动下载、意外跳转或 JS 报错。 |
| ADS-UX-05 | Pass | 本地 Privacy、About、联系方式和 Copyright 页面齐全；上线后复核。 |
| ADS-UX-06 | N/A | 尚无广告布局。 |
| ADS-CRAWL-01 | Pass | 首页、代表歌曲、Learn 和 sitemap 在线可达；Privacy 上线后复查。 |
| ADS-CRAWL-02 | Unknown | robots 允许公开路径；Google 广告爬虫是否受地域/WAF 限制须看后台。 |
| ADS-CRAWL-03 | Pass | 公开内容为 GET 页面，无 POST 前置。 |
| ADS-CRAWL-04 | Pass | 抽检页面无复杂重定向。 |
| ADS-CRAWL-05 | Pass | 歌曲与 Learn 使用稳定 URL 和 canonical。 |
| ADS-CRAWL-06 | Unknown | 当前网络偶见 TLS 重置；需以跨网络及服务日志进一步确认。 |
| ADS-CRAWL-07 | Pass | sitemap 在线 200；本地加入 Privacy URL。 |
| ADS-PROG-01 | Unknown | 账户及广告点击行为由运营方确认；不得自点或刷量。 |
| ADS-PROG-02 | N/A | 尚无广告点击引导。 |
| ADS-PROG-03 | N/A | 尚无广告样式或标签。 |
| ADS-PROG-04 | Unknown | 获客渠道须由运营方确认。 |
| ADS-PROG-05 | N/A | 尚无 AdSense 广告代码。 |
| ADS-PROG-06 | N/A | 尚无广告位。 |
| ADS-PROG-07 | N/A | 普通网站，不是 App WebView。 |
| ADS-PUB-01 | Unknown | 音乐作品的逐首使用依据须核实。 |
| ADS-PUB-02 | Unknown | runtime/资产授权已确认；歌曲作品与歌词仍须逐首核实。 |
| ADS-PUB-03 | N/A | 站点不涉及危险或仇恨内容。 |
| ADS-PUB-04 | N/A | 不涉及动物产品或虐待内容。 |
| ADS-PUB-05 | Pass | About 说明网站用途与联系渠道。 |
| ADS-PUB-06 | Pass | 抽检无钓鱼、虚假收益或敏感资料索取。 |
| ADS-PUB-07 | N/A | 不提供作弊或入侵工具。 |
| ADS-PUB-08 | N/A | 不涉及成人性服务或儿童剥削内容。 |
| ADS-PUB-09 | Unknown | 广告账户、站点和 ads.txt 尚未设置。 |
| ADS-PUB-10 | N/A | 尚无广告布局。 |
| ADS-PUB-11 | Pass | 歌曲页面有谱面和交互内容；完全重复说明已处理。 |
| ADS-PUB-12 | N/A | 尚无广告位。 |
| ADS-PUB-13 | N/A | 非公共议题、医疗或气候主张站点。 |
| ADS-PUB-14 | N/A | 非公共议题影音媒体站点。 |
| ADS-PUB-15 | N/A | 不涉及儿童剥削主题或 UGC。 |
| ADS-PUB-16 | N/A | 不以突发危机为内容。 |
| ADS-REST-01 | N/A | 不涉及性内容。 |
| ADS-REST-02 | N/A | 不涉及血腥暴力内容。 |
| ADS-REST-03 | N/A | 不涉及武器。 |
| ADS-REST-04 | N/A | 不涉及烟草或毒品。 |
| ADS-REST-05 | N/A | 不销售或推广酒类。 |
| ADS-REST-06 | N/A | 不涉及赌博或付费随机游戏。 |
| ADS-REST-07 | N/A | 不涉及处方药或医疗电商。 |
| ADS-REST-08 | N/A | 尚无视频广告。 |
| ADS-PRIV-01 | Pass | 本地 Privacy 已披露分析、cookies、服务商和联系方式；上线后复核。 |
| ADS-PRIV-02 | Pass | 本地 Privacy 说明未来广告 cookie 与 Google 广告处理；正式投放前更新。 |
| ADS-PRIV-03 | Unknown | 尚无广告请求，接入时须检查不得传个人身份信息。 |
| ADS-PRIV-04 | Unknown | 投放地域与 CMP 配置由账户运营方决定，开广告前完成。 |
| ADS-PRIV-05 | N/A | 当前无精确定位功能。 |
| ADS-PRIV-06 | Pass | 用户已确认网站面向各年龄乐器初学者，并非专门面向儿童。 |
| ADS-PRIV-07 | N/A | 当前无 Google 广告 cookie 自定义逻辑。 |
| ADS-PRIV-08 | N/A | 当前无广告个性化受众列表。 |
| ADS-PRIV-09 | N/A | 不涉及住房、就业或信贷广告定向。 |
| ADS-PRIV-10 | N/A | 当前没有个性化广告。 |

完整性：表中应恰好包含 skill 的 73 个不重复 `ADS-*` ID。网站通过本地检查不等于 AdSense 批准。
