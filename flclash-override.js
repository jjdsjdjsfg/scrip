// ================================================================
// FlClash / Mihomo 增强型覆写脚本（总模式 + 全地区 + 社媒｜OpenAI→AI服务）
// 架构: 基础配置 → DNS → TUN → 节点清洗 → 动态地区分组
//       → 业务策略组(总模式/国内外/社媒/WhatsApp/Discord/Spotify)
//       → 规则提供者 → 规则 → Profile
//
// ---- 修订说明（相对初版，均为冲突/冗余修复） ----
// 1. 规则顺序：RULE-SET,private 提到最前；AI服务 提前到 苹果/微软/谷歌 之前，
//    并补 openai.azure.com，避免 Azure 上的 AI 接口被「微软服务」吃掉。
// 2. 「苹果服务」组启用：apple 规则改为指向该组（默认 DIRECT，行为与原来一致，
//    但可手动切换）；删除与 apple 完全重复的 icloud provider。
// 3. 删除从未被 rules 引用的 direct provider。
// 4. 删除过宽的 DOMAIN-KEYWORD,subscribe / subscription（会把带订阅字样的
//    第三方接口送进「订阅更新」），只保留明确的订阅/转换域名。
// 5. 删除 DST-PORT,3478,WebRTC 这条全局端口规则（会连 TURN 中转的语音通话
//    一起 REJECT）。WebRTC 组默认仍为 REJECT，浏览器 STUN 探测照样拦。
// 6. 地区正则收紧：两字母国家码加词边界，Plus/Peru/Ukraine/Delhi 不再误判；
//    补充 emoji 旗帜与主要城市名。
// 7. 删除重复的 Instagram 规则（原来在 Facebook 块里已出现一次）。
// 8. MATCH 改为指向「最终兜底」，让该组真正生效（原来永不命中）。
// 9. GEOIP,CN 补 no-resolve。
//
// ---- DNS 加固（第二版） ----
// 10. nameserver-policy 的 key 修正为 "geosite:geolocation-!cn"：
//     原来裸写 geolocation-!cn 会被当成域名，永不命中，境外域名
//     全部落到国内 DoH 解析（真实的查询内容泄漏点）。
// 11. 开启 dns.respect-rules：DNS 查询按规则出站，查境外 DoH 时走代理，
//     不再直连被干扰后回落到国内结果。
// 12. listen 收窄为 127.0.0.1:1053（TUN 走 dns-hijack，不依赖 53 端口）。
// 13. nameserver / direct / proxy-server-nameserver 补 IP 直连 DoH，
//     默认 DNS 引导查询被干扰时不至于整条 DNS 挂掉。
//
// ---- DNS 防泄漏（第三版） ----
// 14. 删除 fallback / fallback-filter：mihomo 的 fallback 与 nameserver
//     是并发查询，不是「主失败才补问」，等于把未命中 policy 的域名同时
//     递给国内 DoH。
// 15. nameserver 默认改为境外 DoH（Cloudflare / Google）：未命中 policy
//     的长尾域名不再落到阿里/腾讯的解析日志里，国内域名由
//     nameserver-policy 的 geosite:cn,private 单独接管。
//
// ---- 防 IP 泄漏 / DNS 出站（第四版） ----
// 16. ipv6 置为 true：让 TUN 接管 IPv6 路由，避免有原生 IPv6 的设备
//     绕过 TUN 直连、暴露真实 v6 地址；v6 解析仍由 dns.ipv6=false 关闭。
// 17. 「DNS连接」组默认改为 DIRECT：明文 53 查询不再经代理节点出站。
//
// ---- 规则集修复（第五版） ----
// 18. RULE_BASE 换为 testingcf.jsdelivr.net：ACL4SSR 在 jsdelivr 中国边缘
//     被 403，testingcf 走 Cloudflare 边缘可稳定拉取。
// 19. 修正 4 个已改名/移位的规则集路径：Google/YouTube 移到 Ruleset/ 子目录，
//     Proxy.list → ProxyGFWlist.list，ChinaIPs.list → ChinaIp.list。
// 20. streaming 规则前移到 china-domain 之前，避免流媒体域名被国内列表抢先匹配。
// 21. fake-ip-filter 增加 geosite:cn（国内域名真实解析，改善 B 站 CDN）；
//     新增 5 个 Emby 域名（13.yusen.cyou / aaa.yusen6.ccwu.cc / emby.yusen.us.ci /
//     embya.yusen.cyou / emby.yusen.cc.cd / yq.riroro.com）在规则最前强制 DIRECT 直连。
// 22. 新增微信/WeChat 域名（qpic/qlogo/weixin.qq.com/wx.qq.com/servicewechat/
//     wechat/weixin/weixinbridge）规则最前强制 DIRECT；TUN stack 由 gvisor 改 mixed
//     以改善安卓大文件上传吞吐。
// 23. 移动端功耗优化：地区 url-test 组加 lazy（闲置不后台测速）；
//     find-process-mode always→strict（无进程规则，减少逐连接进程解析开销）；
//     TUN 保持 mixed（TCP 已走系统栈，兼顾吞吐与兼容，纯 system 栈在部分安卓 ROM 兼容性差）。
//
// ---- 第六版：假节点实测后的关键修复（2026-12） ----
// 24. 【分流失效根因】ACL4SSR 的 .list 是 Clash 经典完整规则行（DOMAIN-SUFFIX,xxx /
//     IP-CIDR,xxx,no-resolve），rule-providers 必须用 behavior=classical + format=text。
//     原配置误用 domain/ipcidr（期望纯域名 / 纯 CIDR payload），结果规则虽加载（ruleCount>0）
//     却一条都不匹配：国内域名全部漏到 MATCH→最终兜底→代理节点，国内流量绕海外，
//     表现为变慢、卡顿、耗电、偶发断流。已用 14 个假节点实测：改 classical+text 后
//     11 个规则集共 1.6 万+ 条全部加载，百度/B站/知乎命中 china-domain 直连，
//     GitHub/Cloudflare 等正确走节点。
// 25. TUN 补 mtu=1400 + gso=false：移动网络避免默认 9000 大包被分片/PMTU 黑洞，
//     解决图片视频转圈、大文件上传卡顿；stack 仍保留 mixed（兼顾安卓吞吐与兼容）。
// 26. 显式 geo-auto-update=false：不后台周期下载 GeoSite/GeoIP，减少待机唤醒与流量。
// 27. find-process-mode 维持 strict：本脚本无 PROCESS 规则，strict 为内核按需解析，
//     开销很低且连接页仍显示 App 名；若追求极致省电可手动改成 "off"（代价是不显示 App 名）。
//
// ---- 第七版：分流报告逐条核对后的精准加固（2026-12） ----
// 28. 节点过滤 FILTER_REGEX 与地区识别正则补 i 标志（JS 端）；地区组内核 filter /
//     exclude-filter 用 (?i)(?:...) 包裹，兼容全大写英文节点名（HONG KONG、UNITED STATES 等）。
// 29. fake-ip-range 由 172.19.0.1/16 改为官方保留网段 198.18.0.1/16，避免与 Docker/WSL/
//     公司内网等真实私网段冲突导致 fake-ip 路由异常。
// 30. 经核对无需改动（报告误报）：业务精确规则本就在 china-domain 之前；MATCH 已指向
//     最终兜底组；Instagram 已去重；苹果服务是可切换 select（默认 DIRECT）；respect-rules
//     已显式开启；fallback 已删除；TUN stack 已是 mixed；include-all 只含节点/代理集、
//     不含策略组（本脚本无 proxy-providers，与 include-all-proxies 等价）；WebRTC 不按
//     3478/5349 端口一刀切以防误伤 TURN 通话；DOMAIN-KEYWORD,gitlab 保留以覆盖自建 GitLab。
//
// ---- 第八版：AITO 车机 / 华为 AGC / 国内推送 SDK 直连修复（2026-12） ----
// 31. 实测定位 AITO 车控 App「刷新失败」的分流根因：华为 AGC/HMS 云服务域名
//     agconnect-cloud.com / agconnect.com / agccloud.com / hmscloud.com 不在任何国内
//     规则集，漏到 MATCH→最终兜底→走代理，海外节点访问国内云超时；极光/个推/友盟等
//     推送统计域名又被 BanAD 广告规则集 REJECT。在微信块之后、广告规则之前新增 14 条
//     强制 DIRECT：①AITO/赛力斯/东风小康车控后端 aito.auto / seres.cn / dfsk.com.cn
//     显式兜底；②华为 AGC/HMS 云服务 4 个域名；③国内推送/统计 SDK
//     jpush.cn/jiguang.cn/jpush.io/jiguang.io/getui.com/igexin.com/umeng.com（若不需要
//     这些 App 的推送，可删第③组 7 行）。19 个假节点实测：14 个域名全部命中
//     DomainSuffix→DIRECT；百度/B站/Gitee/滴滴仍国内直连，Google/YouTube/GitHub/Telegram
//     仍走对应代理组，无关域名仍走 MATCH，无回归；mihomo -t 通过（93→107 条规则）。
//
// ---- 第九版：AITO 车控实测后的华为域名修正与补强（2026-12） ----
// 32. 用 mihomo v1.19.35 内核加载本脚本生成的完整配置实测：aito.auto 裸域与 www 子域均命中
//     DomainSuffix→DIRECT、HTTP 200（0.3-0.4s），规则位于第 15 条、早于广告/国内集/MATCH，无抢占。
// 33. 修正华为生态域名：原 agconnect-cloud.com 裸域公网 NXDOMAIN、证书透明度零记录，不在华为官方
//     agconnect-services.json 与分析 SDK 允许清单内（疑似早期笔误）；官方 CN 站点实际走
//     *.hicloud.com（AGC 网关/分析/推送）、*.dbankcloud.cn/.com（网关备用/分析/云存储/ML）、
//     *.cloud.huawei.com（push-api/搜索），并按分析 SDK 预置允许清单补 digitalincloud.* 与 dbankcdn.*。
//     原 4 个华为域名保留作兜底（不删，避免漏掉特定子域），新增 8 条，规则 107→115。
// 34. 赛力斯 SRC 资产页 + AITO 官方隐私政策交叉验证：车控子域 ev/aito-sads/cpo-api/iam 等均在
//     *.seres.cn、evm.dfsk.com.cn 在 *.dfsk.com.cn，现有后缀已全覆盖；AITO 确集成极光推送，
//     jpush/jiguang 7 条保留。sokon.com/fgaiservice.com/rc-ev.com/landian.com.cn 等为 SRC 测试资产、
//     非 App 必连，暂不加入，待真机连接页抓包确认后再补。
//
// ---- 第十版：全量规则体检后的健壮性修复（2026-12） ----
// 35. 修复节点清洗静默失效（P0）：原逻辑在 FILTER_KEYWORDS 把节点全部过滤后直接 return config，
//     导致 rules/proxy-groups 全不生成、覆写失效且无任何报错（节点名含“节点/测试/流量”等常见
//     词即可能触发，Node 模拟 8 组命名已复现）。改为过滤为空时回退原始节点 effectiveProxies，
//     规则照常生成；地区组 exclude-filter 仅在正常清洗路径启用，回退路径不二次排除，避免节点成孤儿。
// 36. FILTER_KEYWORDS 的 tg 改为带词边界正则，只匹配独立 TG/tg 词，避免无边界子串误杀
//     Netgear / aTGb 等连续字母中恰好含 tg 的正常节点名。
// 37. 新增 DOMAIN-SUFFIX,10086.cn,DIRECT：实测 go.10086.cn（中国移动官方短链）被 BanAD 收录、
//     在广告规则处 REJECT；全量扫描 589 条广告集，除该官方域外其余均为广告/统计 SDK。
//     全量体检：115→116 条规则；语法/策略引用/组间引用/provider 一致性/重复规则 0 问题；
//     53 个主流国内域名实测全部正确直连、无广告误杀，广告域名仍正常 REJECT，境外/兜底无回归。
//
// ---- 第十一版：国内规则订阅换源 + 移除 AITO 车控硬直连（2026-12） ----
// 38. 国内规则 provider 由 ACL4SSR 换为 blackmatrix7（同为 classical+text，behavior/format 不变）：
//     china-domain: ChinaDomain.list(734 行) → China/China.list(3721 条/3674 后缀)；
//     china-ip: ChinaIp.list(7460 条 v4) → ChinaIPs/ChinaIPs.list(19619 条=13947 v4+5672 v6，每日更新)。
//     原因：ACL4SSR 在 fastly/cdn.jsdelivr 边缘已 403、testingcf 冷缓存间歇 503（实测），且旧
//     ChinaDomain 仅 734 行、缺 aito/10086/推送 SDK 等具体条目，ChinaIp 仅 7460 条 v4；
//     blackmatrix7 经 testingcf/gcore 均稳定 200。新增 CN_RULE_BASE，其余 9 个 provider 仍走 ACL4SSR RULE_BASE。
// 39. 移除 AITO/赛力斯/东风小康车控后端 3 条硬编码 DIRECT（aito.auto/seres.cn/dfsk.com.cn），
//     改由国内规则统一分流。mihomo v1.19.35 端到端实测（假节点 + 真实规则集）：aito.auto 命中
//     GEOSITE,cn；seres.cn / dfsk.com.cn 等 *.cn 域名命中 china-domain 集内的 DOMAIN-SUFFIX,cn
//     （新旧两套国内集均含该宽后缀），三者都走「国内流量」组、默认 DIRECT，不会漏 MATCH 或绕代理。
//     唯一差异：原硬编码强制直连且 UI 不可改，现随「国内流量」组（默认直连、可手动切节点）。
//     华为 AGC/HMS、极光/个推/友盟推送 SDK、10086.cn 等通用保护规则保留（非 AITO 专属；
//     jpush.cn/umeng.com 同时被 BanAD 收录，必须在广告规则前前置 DIRECT）。
// ================================================================
function main(config) {
  // ================================================================
  // 0. 常量
  // ================================================================
  const ICON_BASE = "https://cdn.jsdelivr.net/gh/Koolson/Qure@master/IconSet/Color/";
  const VERGE_ICON_BASE = "https://fastly.jsdelivr.net/gh/clash-verge-rev/clash-verge-rev.github.io@main/docs/assets/icons/";
  const RULE_BASE = "https://testingcf.jsdelivr.net/gh/ACL4SSR/ACL4SSR@master/Clash/";
  // 国内规则专用订阅源（blackmatrix7，同为 classical+text，behavior/format 不用改）。
  // 实测 ACL4SSR 在 fastly/cdn.jsdelivr 边缘已 403、testingcf 冷缓存间歇 503；blackmatrix7
  // 经 testingcf/gcore 均稳定 200。若 testingcf 拉取失败，可把前缀换成
  // https://gcore.jsdelivr.net/gh/blackmatrix7/ios_rule_script@master/rule/Clash/ 或 fastly 镜像。
  const CN_RULE_BASE = "https://testingcf.jsdelivr.net/gh/blackmatrix7/ios_rule_script@master/rule/Clash/";
  const FILTER_KEYWORDS = [
    "群", "邀请", "返利", "官网", "官方", "网址", "订阅", "购买", "续费",
    "剩余", "到期", "过期", "流量", "备用", "邮箱", "客服", "联系", "工单",
    "倒卖", "防止", "节点", "代理", "梯子",
    // tg 加词边界：只匹配独立的 TG/tg 词（如“TG群”“TG-美国”“客服TG”），
    // 避免无边界子串误杀 Netgear / aTGb 等连续字母中恰好含 tg 的正常节点名
    "(?:^|[^A-Za-z])tg(?:[^A-Za-z]|$)",
    "发布", "重置", "测试"
  ];
  const FILTER_REGEX = new RegExp(FILTER_KEYWORDS.join("|"), "i");
  const MAX_RATIO = 3.0;
  const RATIO_REGEX = /(?:x|X|倍率?)\s?(\d+\.?\d*)/;
  // 地区匹配：两字母国家码带词边界，避免 Plus(含US)/Peru(含RU)/Ukraine(含UK) 误判
  const REGIONS = [
    { name: "香港节点", pattern: "香港|港|🇭🇰|[Hh]ong\\s*[Kk]ong|(?:^|[^A-Za-z])[Hh][Kk](?:[^A-Za-z]|$)", icon: "Hong_Kong.png" },
    { name: "台湾节点", pattern: "台湾|台灣|台北|新北|彰化|🇹🇼|[Tt]aiwan|(?:^|[^A-Za-z])[Tt][Ww](?:[^A-Za-z]|$)", icon: "Taiwan.png" },
    { name: "日本节点", pattern: "日本|东京|東京|大阪|🇯🇵|[Jj]apan|[Tt]okyo|[Oo]saka|(?:^|[^A-Za-z])[Jj][Pp](?:[^A-Za-z]|$)", icon: "Japan.png" },
    { name: "狮城节点", pattern: "新加坡|狮城|獅城|🇸🇬|[Ss]ingapore|(?:^|[^A-Za-z])[Ss][Gg](?:[^A-Za-z]|$)", icon: "Singapore.png" },
    { name: "美国节点", pattern: "美国|洛杉矶|硅谷|圣何塞|达拉斯|西雅图|芝加哥|凤凰城|波特兰|费利蒙|圣克拉拉|拉斯维加斯|俄勒冈|纽约|🇺🇸|[Uu]nited\\s*[Ss]tates|(?:^|[^A-Za-z])[Uu][Ss](?:[^A-Za-z]|$)", icon: "United_States.png" },
    { name: "韩国节点", pattern: "韩国|韓|首尔|首爾|🇰🇷|[Kk]orea|(?:^|[^A-Za-z])[Kk][Rr](?:[^A-Za-z]|$)", icon: "Korea.png" },
    { name: "德国节点", pattern: "德国|德意志|法兰克福|🇩🇪|[Gg]ermany|[Ff]rankfurt|(?:^|[^A-Za-z])[Dd][Ee](?:[^A-Za-z]|$)", icon: "Germany.png" },
    { name: "英国节点", pattern: "英国|伦敦|🇬🇧|[Uu]nited\\s*[Kk]ingdom|[Ll]ondon|(?:^|[^A-Za-z])[Uu][Kk](?:[^A-Za-z]|$)", icon: "United_Kingdom.png" },
    { name: "俄罗斯节点", pattern: "俄罗斯|莫斯科|🇷🇺|[Rr]ussia|[Mm]oscow|(?:^|[^A-Za-z])[Rr][Uu](?:[^A-Za-z]|$)", icon: "Russia.png" },
  ];
  // ================================================================
  // 1. 基础配置
  // ================================================================
  config["mixed-port"] = 7890;
  config["mode"] = "rule";
  config["unified-delay"] = true;
  config["tcp-concurrent"] = true;
  config["log-level"] = "error";
  // ipv6 置为 true：只为了让 TUN 接管 IPv6 路由（否则有原生 v6 的设备
  // 会绕过 TUN 直连出去，暴露真实 IPv6 地址）；实际不做 v6 解析，
  // AAAA 查询由下面 dns.ipv6=false 直接丢弃，避免 v6 优先带来的绕路
  config["ipv6"] = true;
  config["allow-lan"] = false;
  // 脚本没有 PROCESS 类规则，无需强制匹配每个进程；strict 是内核默认（按需解析），
  // 比 always 省 CPU，连接页仍能显示 App 名；若追求极致省电可改成 "off"
  config["find-process-mode"] = "strict";
  config["keep-alive-interval"] = 30;
  config["keep-alive-idle"] = 30;
  config["disable-keep-alive"] = false;
  // 不后台周期更新 GeoSite/GeoIP（内核默认即 false，显式声明避免待机唤醒基带）
  config["geo-auto-update"] = false;
  // ================================================================
  // 2. DNS（fake-ip + 分流感知，防泄漏/防污染）
  //    - nameserver-policy 的 key 必须带 geosite: 前缀，
  //      裸写 "geolocation-!cn" 会被当成域名，永远不会命中
  //    - respect-rules: 查境外 DoH 时按规则走代理，避免直连被干扰后
  //      回落到国内结果（这是最容易忽视的一处泄漏点）
  //    - 不用 fallback：mihomo 的 fallback 与 nameserver 并发查询，
  //      等于把域名同时递给国内 DoH
  // ================================================================
  config["dns"] = {
    enable: true,
    // 只监听本机高位端口：TUN 的 dns-hijack 直接进内核处理，不依赖 53 端口，
    // 这样既不会和系统里其他 DNS 软件抢 53，也不在局域网暴露解析器
    listen: "127.0.0.1:1053",
    "prefer-h3": false,
    ipv6: false,
    "enhanced-mode": "fake-ip",
    // 用 RFC2544 保留网段 198.18.0.0/15（mihomo 官方默认），避免 172.19 与
    // Docker/WSL/公司内网等真实私网段冲突，导致 fake-ip 路由异常
    "fake-ip-range": "198.18.0.1/16",
    "fake-ip-filter": [
      "+.lan", "+.local", "+.localhost", "+.home.arpa",
      "time.*.com", "time.*.gov", "pool.ntp.org",
      "+.push.apple.com", "mesu.apple.com", "swscan.apple.com",
      "captive.apple.com", "connectivitycheck.gstatic.com",
      "connectivitycheck.android.com", "www.msftconnecttest.com", "www.msftncsi.com",
      // 国内域名走真实解析（不分配 fake-ip），改善 B 站等国内 CDN 播放/鉴权异常
      "geosite:cn",
    ],
    // DNS 查询视为普通请求，按 rules 决定直连还是走代理
    "respect-rules": true,
    "default-nameserver": ["223.5.5.5", "119.29.29.29"],
    // 默认交给境外 DoH：未命中 nameserver-policy 的长尾域名不再被送进国内解析器
    // 国内域名由下面 nameserver-policy 的 geosite:cn,private 接管走阿里
    nameserver: [
      "https://cloudflare-dns.com/dns-query",
      "https://dns.google/dns-query",
    ],
    "proxy-server-nameserver": [
      "https://dns.alidns.com/dns-query",
      "https://223.5.5.5/dns-query",
    ],
    "direct-nameserver": [
      "https://dns.alidns.com/dns-query",
      "https://223.5.5.5/dns-query",
    ],
    "nameserver-policy": {
      "geosite:cn,private": [
        "https://dns.alidns.com/dns-query",
        "https://223.5.5.5/dns-query",
        "https://doh.pub/dns-query",
      ],
      "geosite:geolocation-!cn": [
        "https://cloudflare-dns.com/dns-query",
        "https://dns.google/dns-query",
      ],
    },
  };
  // ================================================================
  // 3. TUN
  // ================================================================
  config["tun"] = {
    enable: true,
    device: "FlClash",
    stack: "mixed",   // TCP 走系统栈、UDP 走 gvisor：改善安卓微信视频等大文件上传吞吐；若异常可改回 gvisor
    mtu: 1400,        // 移动网络保守 MTU：避免默认 9000 大包被分片/丢弃，导致图片视频转圈、偶发断流
    gso: false,       // 关闭 TUN GSO，兼容部分安卓内核/ROM，减少丢包与卡顿发热
    "dns-hijack": ["any:53"],
    "auto-route": true,
    "auto-detect-interface": true,
  };
  // ================================================================
  // 4. 节点清洗
  // ================================================================
  const originalProxies = config.proxies || [];
  const cleanProxies = originalProxies.filter((proxy) => {
    if (!proxy.name) return false;
    if (FILTER_REGEX.test(proxy.name)) return false;
    const ratioMatch = proxy.name.match(RATIO_REGEX);
    if (ratioMatch) {
      const ratio = parseFloat(ratioMatch[1]);
      if (ratio > MAX_RATIO) return false;
    }
    return true;
  });
  // 关键词过滤可能因节点名普遍含“节点/测试/流量/tg”等词而把节点全部误杀。
  // 此时绝不能提前 return（否则 rules/proxy-groups 全部不生成，覆写静默失效）：
  // 回退保留原始节点，规则照常生成；官网/订阅/流量查询等伪信息条目不匹配地区
  // filter，不会进入任何地区组，不影响分流。
  const fellBack = cleanProxies.length === 0 && originalProxies.length > 0;
  const effectiveProxies = cleanProxies.length > 0 ? cleanProxies : originalProxies;
  config.proxies = effectiveProxies;
  // ================================================================
  // 5. 动态地区探测
  // ================================================================
  const validRegions = REGIONS.filter((region) => {
    // i 标志兼容全大写英文地区名（如 HONG KONG / UNITED STATES）；
    // pattern 内已用 [Hh] 字符类覆盖常见大小写，i 作为兜底
    const re = new RegExp(region.pattern, "i");
    return effectiveProxies.some((p) => re.test(p.name));
  });
  const validRegionNames = validRegions.map((r) => r.name);
  // ================================================================
  // 6. 业务策略组构建
  // ================================================================
  const proxyGroups = [];
  // 6.1 总模式
  proxyGroups.push({
    name: "总模式",
    icon: `${ICON_BASE}Proxy.png`,
    type: "select",
    proxies: [...validRegionNames, "DIRECT"],
  });
  // 6.2 国内外流量分流
  proxyGroups.push({
    name: "国外流量",
    icon: `${ICON_BASE}Global.png`,
    type: "select",
    proxies: ["总模式", ...validRegionNames, "DIRECT"],
  });
  proxyGroups.push({
    name: "国内流量",
    icon: `${ICON_BASE}CN.png`,
    type: "select",
    proxies: ["DIRECT", "总模式", ...validRegionNames],
  });
  // 6.3 业务分流组
  const businessGroups = [
    { name: "谷歌服务", icon: "Google_Search.png" },
    { name: "YouTube", icon: "YouTube.png" },
    { name: "GitHub", icon: "GitHub.png" },
    { name: "GitLab", icon: "https://img.icons8.com/doodle/512w/gitlab.png" },
    { name: "AI服务", icon: "https://fastly.jsdelivr.net/gh/Koolson/Qure/IconSet/Color/ChatGPT.png" },
    { name: "Telegram", icon: "Telegram.png" },
    { name: "Twitter", icon: "Twitter.png" },
    { name: "Twitch", icon: "Twitch.png" },
    { name: "TikTok", icon: "TikTok.png" },
    { name: "Facebook", icon: "Facebook.png" },
    { name: "WhatsApp", icon: `${VERGE_ICON_BASE}whatsapp.svg` },
    { name: "Discord", icon: "https://cdn.jsdelivr.net/gh/GitMetaio/Surfing@rm/Home/icon/Discord.svg" },
    { name: "Instagram", icon: "https://fastly.jsdelivr.net/gh/Orz-3/mini@master/Color/Instagram.png" },
    { name: "Spotify", icon: "Spotify.png" },
    { name: "流媒体", icon: "Streaming.png" },
    { name: "微软服务", icon: "Microsoft.png" },
    { name: "苹果服务", icon: "Apple.png" },
  ];
  for (const g of businessGroups) {
    // 苹果服务保持原行为：默认 DIRECT（iCloud/推送别绕代理），需要时可切代理
    const directFirst = g.name === "苹果服务";
    proxyGroups.push({
      name: g.name,
      icon: g.icon.startsWith("http") ? g.icon : `${ICON_BASE}${g.icon}`,
      type: "select",
      proxies: directFirst
        ? ["DIRECT", "总模式", ...validRegionNames]
        : ["总模式", ...validRegionNames, "DIRECT"],
    });
  }
  // 6.4 DNS 连接
  proxyGroups.push({
    name: "DNS连接",
    icon: "https://cdn.jsdelivr.net/gh/GitMetaio/Surfing@rm/Home/icon/DNS.svg",
    type: "select",
    // 默认 DIRECT：明文 53 端口的 DNS 查询不要送进代理节点，
    // 否则查询内容对机场可见（DoH/DoT 不受这条影响）
    proxies: ["DIRECT", "总模式", ...validRegionNames],
  });
  // 6.5 WebRTC（默认拦截 STUN 探测，防真实 IP 泄露）
  proxyGroups.push({
    name: "WebRTC",
    icon: "https://www.clashverge.dev/assets/icons/balance.svg",
    type: "select",
    proxies: ["REJECT", "DIRECT", "总模式"],
  });
  // 6.6 订阅更新
  proxyGroups.push({
    name: "订阅更新",
    icon: "https://fastly.jsdelivr.net/gh/Koolson/Qure@master/IconSet/Color/Airport.png",
    type: "select",
    proxies: ["DIRECT", "总模式"],
  });
  // 6.7 广告拦截
  proxyGroups.push({
    name: "广告拦截",
    icon: "https://fastly.jsdelivr.net/gh/Koolson/Qure@master/IconSet/Color/Advertising.png",
    type: "select",
    proxies: ["REJECT", "DIRECT"],
  });
  // 全部国家/地区节点组
  for (const region of validRegions) {
    const regionGroup = {
      name: region.name,
      icon: `${ICON_BASE}${region.icon}`,
      type: "url-test",
      "include-all": true,
      // 内核 Go 正则不继承 JS 的 i 标志，用 (?i)(?:...) 包裹确保所有分支忽略大小写
      filter: `(?i)(?:${region.pattern})`,
      url: "http://www.gstatic.com/generate_204",
      interval: 300,
      tolerance: 50,
      // 懒探测：仅在该地区组被实际选用时才测速，避免 9 个地区组每 5 分钟
      // 对全部节点后台轮询，减少手机待机唤醒、CPU 占用与耗电发热
      lazy: true,
    };
    // 正常清洗路径下用关键词二次排除（双保险）；回退路径（节点名普遍命中关键词、
    // cleanProxies 为空）下不再 exclude，否则真实节点会被排除出地区组、成为选不到的孤儿
    if (!fellBack) {
      regionGroup["exclude-filter"] = `(?i)(?:${FILTER_REGEX.source})`;
    }
    proxyGroups.push(regionGroup);
  }
  // 6.8 最终兜底（MATCH 指向它，真正生效）
  proxyGroups.push({
    name: "最终兜底",
    icon: `${ICON_BASE}Final.png`,
    type: "select",
    proxies: ["总模式", "国外流量", "国内流量", ...validRegionNames, "DIRECT"],
  });
  config["proxy-groups"] = proxyGroups;
  // 补缺失icon
  config["proxy-groups"].forEach(group => {
    if (!group.icon) {
      const iconMap = {
        "总模式": `${VERGE_ICON_BASE}proxy.svg`,
        "国外流量": `${VERGE_ICON_BASE}global.svg`,
        "国内流量": `${VERGE_ICON_BASE}cn.svg`,
        "谷歌服务": `${VERGE_ICON_BASE}google.svg`,
        "YouTube": `${VERGE_ICON_BASE}youtube.svg`,
        "GitHub": `${VERGE_ICON_BASE}github.svg`,
        "GitLab": "https://img.icons8.com/doodle/512w/gitlab.png",
        "AI服务": `${VERGE_ICON_BASE}openai.svg`,
        "Telegram": `${VERGE_ICON_BASE}telegram.svg`,
        "Twitter": `${VERGE_ICON_BASE}twitter_x.svg`,
        "Twitch": `${VERGE_ICON_BASE}twitch.svg`,
        "TikTok": `${VERGE_ICON_BASE}tiktok.svg`,
        "Facebook": `${VERGE_ICON_BASE}facebook.svg`,
        "WhatsApp": `${VERGE_ICON_BASE}whatsapp.svg`,
        "Discord": `${VERGE_ICON_BASE}discord.svg`,
        "Instagram": `${VERGE_ICON_BASE}instagram.svg`,
        "Spotify": `${VERGE_ICON_BASE}spotify.svg`,
        "流媒体": `${ICON_BASE}Streaming.png`,
        "微软服务": `${VERGE_ICON_BASE}microsoft.svg`,
        "苹果服务": `${VERGE_ICON_BASE}apple.svg`,
        "DNS连接": `${VERGE_ICON_BASE}dns.svg`,
        "WebRTC": `${VERGE_ICON_BASE}webrtc.svg`,
        "订阅更新": `${VERGE_ICON_BASE}subscription.svg`,
        "广告拦截": `${VERGE_ICON_BASE}adblock.svg`,
        "最终兜底": `${VERGE_ICON_BASE}final.svg`,
        "香港节点": `${VERGE_ICON_BASE}hong_kong.svg`,
        "台湾节点": `${VERGE_ICON_BASE}taiwan.svg`,
        "日本节点": `${VERGE_ICON_BASE}japan.svg`,
        "狮城节点": `${VERGE_ICON_BASE}singapore.svg`,
        "美国节点": `${VERGE_ICON_BASE}united_states.svg`,
        "韩国节点": `${VERGE_ICON_BASE}korea.svg`,
        "德国节点": `${VERGE_ICON_BASE}germany.svg`,
        "英国节点": `${VERGE_ICON_BASE}united_kingdom.svg`,
        "俄罗斯节点": `${VERGE_ICON_BASE}russia.svg`
      };
      if (iconMap[group.name]) {
        group.icon = iconMap[group.name];
      }
    }
  });
  // ================================================================
  // 7. 规则提供者（已移除重复的 icloud 与未使用的 direct）
  // ================================================================
  config["rule-providers"] = {
    reject: {
      type: "http", behavior: "classical", format: "text",
      url: `${RULE_BASE}BanAD.list`, path: "./ruleset/reject.yaml", interval: 86400,
    },
    private: {
      type: "http", behavior: "classical", format: "text",
      url: `${RULE_BASE}LocalAreaNetwork.list`, path: "./ruleset/private.yaml", interval: 86400,
    },
    apple: {
      type: "http", behavior: "classical", format: "text",
      url: `${RULE_BASE}Apple.list`, path: "./ruleset/apple.yaml", interval: 86400,
    },
    microsoft: {
      type: "http", behavior: "classical", format: "text",
      url: `${RULE_BASE}Microsoft.list`, path: "./ruleset/microsoft.yaml", interval: 86400,
    },
    google: {
      type: "http", behavior: "classical", format: "text",
      url: `${RULE_BASE}Ruleset/Google.list`, path: "./ruleset/google.yaml", interval: 86400,
    },
    telegram: {
      type: "http", behavior: "classical", format: "text",
      url: `${RULE_BASE}Telegram.list`, path: "./ruleset/telegram.yaml", interval: 86400,
    },
    youtube: {
      type: "http", behavior: "classical", format: "text",
      url: `${RULE_BASE}Ruleset/YouTube.list`, path: "./ruleset/youtube.yaml", interval: 86400,
    },
    streaming: {
      type: "http", behavior: "classical", format: "text",
      url: `${RULE_BASE}ProxyMedia.list`, path: "./ruleset/streaming.yaml", interval: 86400,
    },
    proxy: {
      type: "http", behavior: "classical", format: "text",
      url: `${RULE_BASE}ProxyGFWlist.list`, path: "./ruleset/proxy.yaml", interval: 86400,
    },
    "china-domain": {
      type: "http", behavior: "classical", format: "text",
      // blackmatrix7 精选国内域名集（3721 条：3674 DOMAIN-SUFFIX + 17 DOMAIN + 9 KEYWORD + 21 IP），
      // 替代 ACL4SSR ChinaDomain.list（旧集仅 734 行、更新停滞；新集 3721 条、每日更新，含 DOMAIN-SUFFIX,cn 宽后缀）
      url: `${CN_RULE_BASE}China/China.list`, path: "./ruleset/china-domain.yaml", interval: 86400,
    },
    "china-ip": {
      type: "http", behavior: "classical", format: "text",
      // blackmatrix7 国内 IP 集（19619 条：13947 IPv4 + 5672 IPv6，每日更新），
      // 替代 ACL4SSR ChinaIp.list（旧 7460 条纯 IPv4；新 19619 条=13947 v4+5672 v6）；行尾自带 no-resolve，RULE-SET 也带 no-resolve
      url: `${CN_RULE_BASE}ChinaIPs/ChinaIPs.list`, path: "./ruleset/china-ip.yaml", interval: 86400,
    },
  };
  // ================================================================
  // 8. 规则（顺序即优先级，请勿随意调整）
  // ================================================================
  config["rules"] = [
    // Emby 自建服务：强制直连（DIRECT 不经过策略组，避免被组选择记忆带偏）
    "DOMAIN,13.yusen.cyou,DIRECT",
    "DOMAIN,aaa.yusen6.ccwu.cc,DIRECT",
    "DOMAIN,emby.yusen.us.ci,DIRECT",
    "DOMAIN,embya.yusen.cyou,DIRECT",
    "DOMAIN,emby.yusen.cc.cd,DIRECT",
    "DOMAIN,yq.riroro.com,DIRECT",
    // 微信 / WeChat：强制直连。视频/图片上传走腾讯 CDN（qpic/qlogo/weixin.qq.com），
    // 不经过「国内流量」策略组，避免该组被手动选成节点后大视频上传超时/转圈
    "DOMAIN-SUFFIX,qpic.cn,DIRECT",
    "DOMAIN-SUFFIX,qlogo.cn,DIRECT",
    "DOMAIN-SUFFIX,weixin.qq.com,DIRECT",
    "DOMAIN-SUFFIX,wx.qq.com,DIRECT",
    "DOMAIN-SUFFIX,servicewechat.com,DIRECT",
    "DOMAIN-SUFFIX,wechat.com,DIRECT",
    "DOMAIN-SUFFIX,weixin.com,DIRECT",
    "DOMAIN-SUFFIX,weixinbridge.com,DIRECT",
    // ===== 华为生态 / 国内推送 SDK / 运营商官方服务：强制直连，避免漏到 MATCH 走代理或被广告规则误杀 =====
    // （AITO/赛力斯/东风小康车控后端 aito.auto / seres.cn / dfsk.com.cn 的硬编码 DIRECT 已按需求移除，
    //   改由国内规则集 + GEOSITE,cn 统一分流：aito.auto 命中 GEOSITE,cn，seres.cn/dfsk.com.cn 等 *.cn
    //   命中 china-domain 的 DOMAIN-SUFFIX,cn，均走「国内流量」组、默认 DIRECT，不会漏 MATCH；详见头部第 39 条）
    // 华为 AGC/HMS 国内云服务（依据华为官方 agconnect-services.json 真实配置 + 分析 SDK 预置允许清单）：
    //   网关 connect-drcn.hispace.hicloud.com / connect-drcn.dbankcloud.cn，
    //   分析 datacollector-drcn.dt.hicloud.com / *.dbankcloud.cn，推送 push.hicloud.com /
    //   push-api.cloud.huawei.com，云存储 agc-storage-drcn.platform.dbankcloud.cn。
    // 这些域名若漏到 MATCH→走代理，海外节点回连国内云超时，表现为登录/数字车钥匙/推送/统计失败。
    "DOMAIN-SUFFIX,hicloud.com,DIRECT",
    "DOMAIN-SUFFIX,dbankcloud.cn,DIRECT",
    "DOMAIN-SUFFIX,dbankcloud.com,DIRECT",
    "DOMAIN-SUFFIX,digitalincloud.cn,DIRECT",
    "DOMAIN-SUFFIX,digitalincloud.com,DIRECT",
    "DOMAIN-SUFFIX,dbankcdn.cn,DIRECT",
    "DOMAIN-SUFFIX,dbankcdn.com,DIRECT",
    "DOMAIN-SUFFIX,cloud.huawei.com,DIRECT",
    // 早期抓包/资料保留的华为域名兜底：agconnect-cloud.com 裸域当前公网 NXDOMAIN（官方 CN 站点实际走
    // 上面的 hicloud/dbankcloud），agconnect.com/hmscloud.com 多为海外站点，agccloud.com 裸域无 A 记录；
    // 保留后缀规则无害，若 App 仍访问其具体子域可兜底，故不删除。
    "DOMAIN-SUFFIX,agconnect-cloud.com,DIRECT",
    "DOMAIN-SUFFIX,agconnect.com,DIRECT",
    "DOMAIN-SUFFIX,agccloud.com,DIRECT",
    "DOMAIN-SUFFIX,hmscloud.com,DIRECT",
    // 国内推送/统计 SDK：ACL4SSR 广告规则集会误杀（REJECT），导致推送/初始化失败；
    // 若更在意去广告、不需要这些 App 的推送，可删掉下面 7 行
    "DOMAIN-SUFFIX,jpush.cn,DIRECT",
    "DOMAIN-SUFFIX,jiguang.cn,DIRECT",
    "DOMAIN-SUFFIX,jpush.io,DIRECT",
    "DOMAIN-SUFFIX,jiguang.io,DIRECT",
    "DOMAIN-SUFFIX,getui.com,DIRECT",
    "DOMAIN-SUFFIX,igexin.com,DIRECT",
    "DOMAIN-SUFFIX,umeng.com,DIRECT",
    // 国内运营商官方服务：实测 go.10086.cn（中国移动短信/活动短链）被 BanAD 广告集收录，
    // 若不前置保护会在 #37 广告规则处被 REJECT，导致运营商短信里的活动/账单链接打不开；
    // 全量扫描 589 条广告集，除该官方域外其余均为广告/统计 SDK。这里把整个官方域前置直连兜底。
    "DOMAIN-SUFFIX,10086.cn,DIRECT",
    // 私有 / 局域网（放最前，避免被广告列表误伤）
    "RULE-SET,private,DIRECT",
    // 广告拦截
    "RULE-SET,reject,广告拦截",
    // WebRTC（仅拦 STUN 探测；不再按 3478 端口一刀切，避免连 TURN 语音一起断）
    "DOMAIN-SUFFIX,stun.services.mozilla.com,WebRTC",
    "DOMAIN-SUFFIX,stun.l.google.com,WebRTC",
    // DNS 连接：仅对未被 TUN dns-hijack 劫持的 53/853 流量兜底（TUN 内系统 DNS
    // 由 dns.nameserver-policy + respect-rules 处理，不经过规则引擎）；默认 DIRECT
    "DST-PORT,53,DNS连接",
    "DST-PORT,853,DNS连接",
    // 订阅更新（只保留明确的订阅/转换域名，去掉 subscribe/subscription 关键字）
    "DOMAIN-SUFFIX,sub.xeton.dev,订阅更新",
    "DOMAIN-SUFFIX,api.dler.io,订阅更新",
    "DOMAIN-SUFFIX,api.v1.mk,订阅更新",
    "DOMAIN-SUFFIX,sub.d1.mk,订阅更新",
    "DOMAIN-SUFFIX,api.dns.do,订阅更新",
    // AI服务（必须早于 微软/谷歌，否则 openai.azure.com 之类会被吃掉）
    "DOMAIN-SUFFIX,openai.com,AI服务",
    "DOMAIN-SUFFIX,openai.azure.com,AI服务",
    "DOMAIN-SUFFIX,chatgpt.com,AI服务",
    "DOMAIN-SUFFIX,anthropic.com,AI服务",
    "DOMAIN-SUFFIX,claude.ai,AI服务",
    "DOMAIN-SUFFIX,perplexity.ai,AI服务",
    "DOMAIN-SUFFIX,poe.com,AI服务",
    // 苹果 / 微软 / 谷歌
    "RULE-SET,apple,苹果服务",
    "RULE-SET,microsoft,微软服务",
    // YouTube 必须排在 google 规则集之前：ACL4SSR 的 Google.list 内含
    // youtube.com / ytimg.com / youtube-nocookie.com，若放在后面会先被
    // 谷歌服务组匹配，YouTube 专用组收不到连接（假节点实测命中 RuleSet(google)）
    "RULE-SET,youtube,YouTube",
    "RULE-SET,google,谷歌服务",
    // GitLab
    "DOMAIN-SUFFIX,gitlab.com,GitLab",
    "DOMAIN-SUFFIX,gitlab.io,GitLab",
    "DOMAIN-SUFFIX,gitlab-static.net,GitLab",
    "DOMAIN-KEYWORD,gitlab,GitLab",
    // GitHub
    "DOMAIN-SUFFIX,github.com,GitHub",
    "DOMAIN-SUFFIX,githubusercontent.com,GitHub",
    "DOMAIN-SUFFIX,githubassets.com,GitHub",
    // Telegram
    "RULE-SET,telegram,Telegram",
    // Twitter / X
    "DOMAIN-SUFFIX,twitter.com,Twitter",
    "DOMAIN-SUFFIX,x.com,Twitter",
    "DOMAIN-SUFFIX,t.co,Twitter",
    "DOMAIN-SUFFIX,twimg.com,Twitter",
    "DOMAIN-SUFFIX,tweetdeck.com,Twitter",
    // Twitch
    "DOMAIN-SUFFIX,twitch.tv,Twitch",
    "DOMAIN-SUFFIX,ttvnw.net,Twitch",
    "DOMAIN-SUFFIX,jtvnw.net,Twitch",
    "DOMAIN-SUFFIX,ext-twitch.tv,Twitch",
    // TikTok
    "DOMAIN-SUFFIX,tiktok.com,TikTok",
    "DOMAIN-SUFFIX,tiktokv.com,TikTok",
    "DOMAIN-SUFFIX,tiktokcdn.com,TikTok",
    "DOMAIN-SUFFIX,tiktokcdn-us.com,TikTok",
    "DOMAIN-SUFFIX,byteoversea.com,TikTok",
    "DOMAIN-SUFFIX,ibytedtos.com,TikTok",
    "DOMAIN-SUFFIX,muscdn.com,TikTok",
    "DOMAIN-SUFFIX,musical.ly,TikTok",
    // Facebook / Meta
    "DOMAIN-SUFFIX,facebook.com,Facebook",
    "DOMAIN-SUFFIX,fb.com,Facebook",
    "DOMAIN-SUFFIX,fbcdn.net,Facebook",
    "DOMAIN-SUFFIX,fbsbx.com,Facebook",
    "DOMAIN-SUFFIX,messenger.com,Facebook",
    // Instagram（去重：此处只保留一组）
    "DOMAIN-SUFFIX,instagram.com,Instagram",
    "DOMAIN-SUFFIX,cdninstagram.com,Instagram",
    "DOMAIN-SUFFIX,instagr.am,Instagram",
    "DOMAIN-SUFFIX,ig.me,Instagram",
    // WhatsApp
    "DOMAIN-SUFFIX,whatsapp.com,WhatsApp",
    "DOMAIN-SUFFIX,whatsapp.net,WhatsApp",
    "DOMAIN-SUFFIX,wa.me,WhatsApp",
    "DOMAIN-SUFFIX,whtsapp.com,WhatsApp",
    // Discord
    "DOMAIN-SUFFIX,discord.com,Discord",
    "DOMAIN-SUFFIX,discord.gg,Discord",
    "DOMAIN-SUFFIX,discordapp.com,Discord",
    "DOMAIN-SUFFIX,discordapp.net,Discord",
    "DOMAIN-SUFFIX,discordstatus.com,Discord",
    // Spotify
    "DOMAIN-SUFFIX,spotify.com,Spotify",
    "DOMAIN-SUFFIX,spotifycdn.com,Spotify",
    "DOMAIN-SUFFIX,scdn.co,Spotify",
    "DOMAIN-SUFFIX,spotifycdn.net,Spotify",
    "DOMAIN-SUFFIX,pscdn.co,Spotify",
    // 流媒体（提前到国内域名规则之前，避免被 china-domain 抢先匹配；
    // YouTube 已前移到 google 规则之前，避免被 Google.list 抢先）
    "RULE-SET,streaming,流媒体",
    // 国内
    "RULE-SET,china-domain,国内流量",
    // GEOSITE,cn 域名全集（11 万+）：补 china-domain 后缀集未收录的国内域名，
    // 实测 gitee.com / baidubce.com / didi.com 等会漏到 MATCH→最终兜底→绕代理。
    // cn 数据本就被 DNS(nameserver-policy / fake-ip-filter) 加载，此处仅复用，无额外下载。
    "GEOSITE,cn,国内流量",
    // geosite:CN / DIDI 分类偶有遗漏的知名国内主域（实测 www.didi.com 未被收录，
    // 会漏到 MATCH 绕代理），显式补到国内流量组；滴滴 App 核心 API(xiaojukeji /
    // didiglobal / didichuxing / didistatic 等)已由 china-domain 与 GEOSITE,cn 覆盖
    "DOMAIN-SUFFIX,didi.com,国内流量",
    "RULE-SET,china-ip,国内流量,no-resolve",
    // 代理
    "RULE-SET,proxy,国外流量",
    "GEOSITE,geolocation-!cn,国外流量",
    "GEOIP,CN,国内流量,no-resolve",
    "MATCH,最终兜底",
  ];
  // ================================================================
  // 9. Profile
  // ================================================================
  config["profile"] = {
    "store-selected": true,
    "store-fake-ip": true,
  };
  return config;
};
