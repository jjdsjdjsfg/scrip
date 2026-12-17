/* ============================================================================
 * FClash / FlClash 分流覆写脚本（Override Script）
 * ----------------------------------------------------------------------------
 * 入口约定：function main(config)，FClash 会把订阅配置作为 config 传入，
 *           脚本修改后 return config 即可；订阅自带的 proxies / proxy-providers
 *           会被保留，本脚本只重建策略组、规则、规则集与 DNS。
 *
 * 功能：
 *   1. 国外走国外、国内走国内（geosite / geoip 规则集 + 国内省份节点组）
 *   2. 策略组：国外 / 国内 / 总模式 / YouTube / Google / AI / GitHub / Gitlab /
 *      Telegram / TikTok / Twitter / AdBlock / 漏网之鱼
 *   3. 国家节点组：香港 / 台湾 / 美国 / 日本 / 韩国 / 英国 / 新加坡 / 俄罗斯
 *      （国家组统一排在“漏网之鱼”之前）
 *   4. 国内组含：直连 + 北京 / 上海 / 广州 / 广东 / 深圳 / 浙江 / 江苏 / 四川 /
 *      湖北 / 福建 / 山东 / 陕西 / 重庆 / 天津 / 湖南 / 河南
 *   5. DNS 防泄露：fake-ip + 国内外 DNS 分流 + 国外 DNS 强制走代理 + 关闭 fallback
 *   6. 规则集全部为远程 HTTP 规则集，interval=86400 自动更新，可在客户端手动更新
 *
 * 导入方法（二选一，按你的 FClash 版本）：
 *   新版(0.9.x)：配置 → 脚本 → 新建脚本 → 粘贴本文件全部内容 → 保存；
 *                再进入“配置/订阅”详情 → 扩展脚本(Extend Script) → 选中刚建的脚本 →
 *                重新应用该配置。
 *   旧版：配置(Profiles) → 选中订阅 → 覆写(Override) → 脚本(Script) →
 *         粘贴本文件全部内容 → 保存 → 重新应用配置。
 *   最后在 设置 中开启 TUN 与 IPv6（防 IPv6 绕过 / DNS 泄露）。
 *
 * 兼容：mihomo(Clash.Meta) 与 FClash 新版 Concord 内核（正则只用 (?i)/(?:) 等
 *       双引擎通用语法，无 lookaround）；兼容“直接节点 proxies”与“代理提供者
 *       proxy-providers”两种订阅形态（策略组使用 include-all）。
 * ========================================================================== */

function main(config) {
  if (!config || typeof config !== 'object') config = {};

  /* ============================ 一、全局常量 ============================ */

  // 图标库（AIsouler/MyClash，用户指定 CDN）
  var ICON = 'https://fastly.jsdelivr.net/gh/AIsouler/MyClash@main/Icons/svg/';

  // 规则集源（MetaCubeX 官方 mihomo 规则数据，持续更新）
  var RULE_BASE = 'https://fastly.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/';

  // 节点健康检查地址
  var TEST_URL = 'https://www.apple.com/library/test/success.html';

  // 国内 DNS（直连解析，纯 IP 引导 + DoH）
  var CN_DNS = [
    'https://223.5.5.5/dns-query',
    'https://doh.pub/dns-query'
  ];
  // 国外 DNS（加密 DoH，#国外 表示查询本身也走“国外”策略组，防止 DNS 泄露）
  var FOREIGN_DNS = [
    'https://1.1.1.1/dns-query#国外',
    'https://dns.google/dns-query#国外'
  ];

  // 组名集中管理，规则与组定义都引用这里，避免拼写不一致
  var G = {
    MODE: '总模式',
    FOREIGN: '国外',
    DOMESTIC: '国内',
    DIRECT: '直连',
    FAILOVER: '故障转移',
    MANUAL: '手动选择',
    LOWRATE: '低倍率节点',
    YT: 'YouTube',
    GOOGLE: 'Google',
    AI: 'AI',
    GITHUB: 'GitHub',
    GITLAB: 'Gitlab',
    TG: 'Telegram',
    TIKTOK: 'TikTok',
    TWITTER: 'Twitter',
    GEMINI: 'Gemini',
    FACEBOOK: 'Facebook',
    LINE: 'Line',
    NETFLIX: 'Netflix',
    SPOTIFY: 'Spotify',
    GOOGLEFCM: 'GoogleFCM',
    WEBRTC: 'WebRTC',
    ADBLOCK: 'AdBlock',
    FALLBACK: '漏网之鱼'
  };

  // 业务组公共出口链（业务组默认走“国外”，也可手动切到总模式 / 具体国家 / 直连）
  var FOREIGN_CHAIN = [
    G.FOREIGN, G.MODE, G.FAILOVER,
    '香港', '台湾', '美国', '日本', '韩国', '英国', '新加坡', '俄罗斯',
    G.DIRECT
  ];

  /* ============================ 二、工具函数 ============================ */

  function isArr(v) { return Object.prototype.toString.call(v) === '[object Array]'; }
  function arr(v) { return isArr(v) ? v : []; }
  function obj(v) { return (v && typeof v === 'object' && !isArr(v)) ? v : {}; }
  function uniqPush(list, item) { if (list.indexOf(item) === -1) list.push(item); }

  // 通用 select 组
  function selectGroup(name, proxies, opts) {
    var g = {
      name: name,
      type: 'select',
      proxies: proxies,
      url: TEST_URL,
      timeout: 5000,
      'max-failed-times': 3,
      'empty-fallback': 'DIRECT'
    };
    if (opts) {
      Object.keys(opts).forEach(function (k) { g[k] = opts[k]; });
    }
    return g;
  }

  // 通用 url-test 自动选择组
  function urlTestGroup(name, filter, opts) {
    var g = {
      name: name,
      type: 'url-test',
      'include-all': true,
      'exclude-type': 'DIRECT|REJECT',
      url: TEST_URL,
      interval: 300,
      tolerance: 50,
      timeout: 5000,
      lazy: true,
      'max-failed-times': 3,
      hidden: true
    };
    if (filter) g.filter = filter;
    if (opts) Object.keys(opts).forEach(function (k) { g[k] = opts[k]; });
    return g;
  }

  /* ====================== 三、地区 / 省份正则定义 ====================== */
  // 说明：filter 为内核正则字符串。为同时兼容 mihomo(RE2) 与 Concord(Rust regex)，
  //       不使用 lookbehind/lookahead，边界用 (^|[^A-Za-z]) ... ([^A-Za-z]|$) 实现。

  // 台湾节点正则单独提取：既用于“台湾”国家组过滤，也用于从“国内”组排除台湾节点
  var TAIWAN_PATTERN = '(?i)(🇹🇼|台湾|台北|高雄|台中|台南|新北|桃园|taiwan|taipei|kaohsiung|taichung|tainan|(^|[^A-Za-z])TWN?([^A-Za-z]|$))';

  // 低倍率节点正则：机场通常用 0.1x / 0.5x / x0.5 / 0.5倍 / 倍率0.5，或直接标注“低倍率/低倍/低流量”。
  // 只收“小于 1 倍”的计费倍率（0.x）；标准 1x 与高倍率 1.5x/2x/3x 不匹配。
  // 用 [.] 匹配字面点号（避免字符串转义）；边界 (^|[^0-9.]) 防止把 10.1x / 1.0.5x 里的片段误判成 0.1x。
  var LOWRATE_PATTERN = '(?i)(' + [
    '低倍率', '低倍', '低流量', '低耗',
    'low[ ]*-?[ ]*rate',
    // 倍率/费率/系数/流量 前缀 + 数值：倍率0.5、倍率:0.1、倍率：0.5、流量=0.3
    '(?:倍率|费率|系数|流量)[ ]*[:：=]?[ ]*0[.][0-9]+',
    // 数值 + 倍率后缀：0.1x、0.5X、0.5倍、0.1倍率、0.8 倍（含全角 ｘ/Ｘ 与乘号 ×）
    '(?:^|[^0-9.])0[.][0-9]+[ ]*(?:x|ｘ|Ｘ|×|倍|倍率)',
    // x 前缀：x0.5、X0.1
    '(?:^|[^0-9.])[xXｘＸ×][ ]*0[.][0-9]+',
    // 省略前导 0 的写法：.5x、.1倍
    '(?:^|[^0-9.])[.][0-9]+[ ]*(?:x|ｘ|Ｘ|×|倍|倍率)'
  ].join('|') + ')';

  // 8 个国家 / 地区节点组（顺序即 UI 顺序，位于“漏网之鱼”之前）
  var countries = [
    {
      name: '香港', icon: 'HongKong.svg',
      pattern: '(?i)(🇭🇰|香港|hong[ ]*kong|(^|[^A-Za-z])HKG?([^A-Za-z]|$))'
    },
    {
      name: '台湾', icon: 'Taiwan.svg',
      pattern: TAIWAN_PATTERN
    },
    {
      name: '美国', icon: 'America.svg',
      pattern: '(?i)(🇺🇸|美国|纽约|洛杉矶|旧金山|芝加哥|休斯顿|迈阿密|西雅图|波士顿|华盛顿|拉斯维加斯|圣何塞|圣克拉拉|达拉斯|亚特兰大|费城|凤凰城|丹佛|america|united[ ]*states|new[ ]*york|los[ ]*angeles|san[ ]*francisco|chicago|houston|miami|seattle|boston|washington|las[ ]*vegas|san[ ]*jose|dallas|atlanta|philadelphia|phoenix|denver|(^|[^A-Za-z])USA?([^A-Za-z]|$))'
    },
    {
      name: '日本', icon: 'Japan.svg',
      pattern: '(?i)(🇯🇵|日本|东京|大阪|京都|横滨|名古屋|札幌|福冈|神户|japan|tokyo|osaka|kyoto|yokohama|nagoya|sapporo|fukuoka|kobe|(^|[^A-Za-z])JPN?([^A-Za-z]|$))'
    },
    {
      name: '韩国', icon: 'Korea.svg',
      pattern: '(?i)(🇰🇷|韩国|南韩|首尔|釜山|仁川|大邱|korea|seoul|busan|incheon|daegu|(^|[^A-Za-z])(?:KR|KOR)([^A-Za-z]|$))'
    },
    {
      name: '英国', icon: 'https://fastly.jsdelivr.net/gh/Koolson/Qure@master/IconSet/Color/United_Kingdom.png',
      pattern: '(?i)(🇬🇧|英国|伦敦|曼彻斯特|伯明翰|利物浦|利兹|格拉斯哥|爱丁堡|britain|england|united[ ]*kingdom|london|manchester|birmingham|liverpool|leeds|glasgow|edinburgh|(^|[^A-Za-z])(?:UK|GBR?)([^A-Za-z]|$))'
    },
    {
      name: '新加坡', icon: 'Singapore.svg',
      pattern: '(?i)(🇸🇬|新加坡|狮城|singapore|(^|[^A-Za-z])SGP?([^A-Za-z]|$))'
    },
    {
      name: '俄罗斯', icon: 'https://fastly.jsdelivr.net/gh/Koolson/Qure@master/IconSet/Color/Russia.png',
      pattern: '(?i)(🇷🇺|俄罗斯|俄国|莫斯科|圣彼得堡|新西伯利亚|叶卡捷琳堡|喀山|海参崴|russia|moscow|saint[ ]*petersburg|novosibirsk|yekaterinburg|kazan|vladivostok|(^|[^A-Za-z])(?:RU|RUS)([^A-Za-z]|$))'
    }
  ];

  // 国内省份 / 城市节点组（主要靠中文名称与完整拼音，避免两字母缩写冲突误匹配）
  var provinces = [
    { name: '北京', pattern: '(?i)(北京|beijing)' },
    { name: '上海', pattern: '(?i)(上海|shanghai)' },
    { name: '广州', pattern: '(?i)(广州|guangzhou)' },
    { name: '广东', pattern: '(?i)(广东|guangdong)' },
    { name: '深圳', pattern: '(?i)(深圳|shenzhen)' },
    { name: '浙江', pattern: '(?i)(浙江|杭州|宁波|温州|zhejiang|hangzhou|ningbo|wenzhou)' },
    { name: '江苏', pattern: '(?i)(江苏|南京|苏州|无锡|常州|jiangsu|nanjing|suzhou|wuxi|changzhou)' },
    { name: '四川', pattern: '(?i)(四川|成都|绵阳|sichuan|chengdu|mianyang)' },
    { name: '湖北', pattern: '(?i)(湖北|武汉|宜昌|hubei|wuhan|yichang)' },
    { name: '福建', pattern: '(?i)(福建|厦门|福州|泉州|fujian|xiamen|fuzhou|quanzhou)' },
    { name: '山东', pattern: '(?i)(山东|青岛|济南|烟台|shandong|qingdao|jinan|yantai)' },
    { name: '陕西', pattern: '(?i)(陕西|西安|shaanxi|xian)' },
    { name: '重庆', pattern: '(?i)(重庆|chongqing)' },
    { name: '天津', pattern: '(?i)(天津|tianjin)' },
    { name: '湖南', pattern: '(?i)(湖南|长沙|hunan|changsha)' },
    { name: '河南', pattern: '(?i)(河南|郑州|henan|zhengzhou)' }
  ];

  // 国内节点总正则：用于“国内”组直接列出国内节点，以及“故障转移”排除国内节点
  var domesticPattern = '(?i)(' + [
    '🇨🇳', '中国', '大陆', '国内', '内地', 'china', 'chinese',
    '(^|[^A-Za-z])CN([^A-Za-z]|$)'
  ].concat(provinces.map(function (p) {
    // 去掉每个省份正则外层的 (?i)( ... ) 包裹，取内部分支
    return p.pattern.replace(/^\(\?i\)\(/, '').replace(/\)$/, '');
  })).join('|') + ')';

  /* ====================== 四、注入“直连”节点 ====================== */

  config.proxies = arr(config.proxies);

  // 若订阅里已存在同名“直连”节点，先改名避免与策略组重名冲突
  config.proxies.forEach(function (p) {
    if (p && p.name === G.DIRECT) p.name = '订阅-' + G.DIRECT;
  });

  var directNodes = [
    { name: '🇨🇳 直连 | 双栈', type: 'direct' },
    { name: '🇨🇳 直连 | IPv4优先', type: 'direct', 'ip-version': 'ipv4-prefer' },
    { name: '🇨🇳 直连 | IPv6优先', type: 'direct', 'ip-version': 'ipv6-prefer' },
    { name: '🇨🇳 直连 | 仅IPv4', type: 'direct', 'ip-version': 'ipv4' },
    { name: '🇨🇳 直连 | 仅IPv6', type: 'direct', 'ip-version': 'ipv6' }
  ];
  directNodes.forEach(function (dn) {
    var exists = config.proxies.some(function (p) { return p && p.name === dn.name; });
    if (!exists) config.proxies.push(dn);
  });

  /* ====================== 五、远程规则集（可自动更新） ====================== */

  // 通用规则集参数：http 远程、mrs 高性能格式、24 小时自动更新、走“国外”组下载保证可更新
  function rpCommon(behavior) {
    return {
      type: 'http',
      format: 'mrs',
      behavior: behavior,
      interval: 86400,
      proxy: G.FOREIGN
    };
  }

  function domainProvider(key, file) {
    var p = rpCommon('domain');
    p.url = RULE_BASE + 'geosite/' + file;
    p.path = './ruleset/' + key + '.mrs';
    return p;
  }
  function ipProvider(key, file) {
    var p = rpCommon('ipcidr');
    p.url = RULE_BASE + 'geoip/' + file;
    p.path = './ruleset/' + key + '.mrs';
    return p;
  }

  var providers = {
    // —— 直连 / 国内 ——
    private: domainProvider('private', 'private.mrs'),
    private_ip: ipProvider('private_ip', 'private.mrs'),
    // 国内域名主集：bett-rules 全量 cn.mrs（106173 条，覆盖 AITO/华为/高德/淘宝/友盟等）
    cn: (function () {
      var p = domainProvider('cn', 'cn.mrs');
      p.url = 'https://fastly.jsdelivr.net/gh/appshubcc/bett-rules@meta/geo/geosite/cn.mrs';
      return p;
    })(),
    // geolocation-cn 补充集（MetaCubeX 地理定位精选子集，兜底 cn 未覆盖的域名）
    'geolocation-cn': domainProvider('geolocation-cn', 'geolocation-cn.mrs'),
    cn_ip: ipProvider('cn_ip', 'cn.mrs'),
    // —— 国外通用 ——
    'geolocation-!cn': domainProvider('geolocation-!cn', 'geolocation-!cn.mrs'),
    // —— 业务分类 ——
    youtube: domainProvider('youtube', 'youtube.mrs'),
    google: domainProvider('google', 'google.mrs'),
    googlefcm: domainProvider('googlefcm', 'googlefcm.mrs'),
    // Gemini：MetaCubeX 无独立 gemini.mrs，用官方 google-gemini.mrs（Gemini/DeepMind 域名，58 条）
    gemini: domainProvider('gemini', 'google-gemini.mrs'),
    facebook: domainProvider('facebook', 'facebook.mrs'),
    line: domainProvider('line', 'line.mrs'),
    netflix: domainProvider('netflix', 'netflix.mrs'),
    spotify: domainProvider('spotify', 'spotify.mrs'),
    // WebRTC：无域名规则集（WebRTC 媒体流走 UDP 无域名），用 STUN/TURN 打洞服务器集（359 条）
    webrtc: domainProvider('webrtc', 'category-stun.mrs'),
    ai: domainProvider('ai', 'category-ai-!cn.mrs'),
    github: domainProvider('github', 'github.mrs'),
    gitlab: domainProvider('gitlab', 'gitlab.mrs'),
    telegram: domainProvider('telegram', 'telegram.mrs'),
    tiktok: domainProvider('tiktok', 'tiktok.mrs'),
    twitter: domainProvider('twitter', 'twitter.mrs'),
    ads: domainProvider('ads', 'category-ads-all.mrs'),
    // —— 业务 IP 集（仅对纯 IP 连接兜底，域名连接由域名集覆盖） ——
    telegram_ip: ipProvider('telegram_ip', 'telegram.mrs'),
    google_ip: ipProvider('google_ip', 'google.mrs'),
    twitter_ip: ipProvider('twitter_ip', 'twitter.mrs')
  };
  config['rule-providers'] = providers;

  /* ====================== 六、构建策略组 ====================== */

  var groups = [];

  // —— 1. 国外（总入口） ——
  groups.push(selectGroup(G.FOREIGN, [
    G.FAILOVER,
    G.LOWRATE,
    '香港', '台湾', '美国', '日本', '韩国', '英国', '新加坡', '俄罗斯',
    G.MANUAL
  ], {
    // 全局“自动选择”组已移除；国外组默认走“故障转移”（聚合全部国外节点、自动选可用节点）
    'default-selected': G.FAILOVER,
    icon: ICON + 'Proxy.svg'
  }));

  // —— 2. 国内（直连 + 省份组 + 直接列出国内节点） ——
  groups.push(selectGroup(G.DOMESTIC, [
    G.DIRECT,
    '北京', '上海', '广州', '广东', '深圳', '浙江', '江苏', '四川',
    '湖北', '福建', '山东', '陕西', '重庆', '天津', '湖南', '河南'
  ], {
    'include-all': true,
    filter: domesticPattern,
    // 排除台湾节点：部分机场把台湾节点命名为“中国台湾 / 中国-台湾”，会同时命中国内正则，
    // 这里用台湾正则二次排除（含“台湾”国家组本身），确保台湾节点不进入“国内”组
    'exclude-filter': TAIWAN_PATTERN,
    'exclude-type': 'DIRECT',
    'default-selected': G.DIRECT,
    icon: ICON + 'China.svg'
  }));

  // —— 3. 总模式（兜底总出口：漏网之鱼默认跟随它） ——
  groups.push(selectGroup(G.MODE, [
    G.FOREIGN, G.DOMESTIC, G.DIRECT, G.FAILOVER
  ], {
    'default-selected': G.FOREIGN,
    icon: ICON + 'Global.svg'
  }));

  // —— 3.1 低倍率节点（手动选择组：只列出命中倍率正则的节点，由用户手动挑选，不做 url-test 自动选优） ——
  // 作为子项挂到“国外”组；本定义在“总模式”之后，故 UI 卡片顺序紧跟“总模式”。
  groups.push(selectGroup(G.LOWRATE, [], {
    'include-all': true,
    filter: LOWRATE_PATTERN,
    'exclude-type': 'DIRECT|REJECT',
    icon: ICON + 'Airport.svg'
  }));

  // —— 4~11. 业务策略组（顺序按用户指定） ——
  groups.push(selectGroup(G.YT, FOREIGN_CHAIN, {
    'default-selected': G.FOREIGN, icon: ICON + 'YouTube.svg'
  }));
  groups.push(selectGroup(G.GOOGLE, FOREIGN_CHAIN, {
    'default-selected': G.FOREIGN,
    icon: 'https://www.clashverge.dev/assets/icons/google.svg'
  }));
  groups.push(selectGroup(G.AI, FOREIGN_CHAIN, {
    'default-selected': G.FOREIGN, icon: ICON + 'OpenAI.svg'
  }));
  groups.push(selectGroup(G.GITHUB, FOREIGN_CHAIN, {
    'default-selected': G.FOREIGN, icon: ICON + 'GitHub.svg'
  }));
  groups.push(selectGroup(G.GITLAB, FOREIGN_CHAIN, {
    'default-selected': G.FOREIGN,
    icon: 'https://img.icons8.com/?size=512w&id=34886&format=png'
  }));
  groups.push(selectGroup(G.TG, FOREIGN_CHAIN, {
    'default-selected': G.FOREIGN, icon: ICON + 'Telegram.svg'
  }));
  groups.push(selectGroup(G.TIKTOK, FOREIGN_CHAIN, {
    'default-selected': G.FOREIGN, icon: ICON + 'TikTok.svg'
  }));
  groups.push(selectGroup(G.TWITTER, FOREIGN_CHAIN, {
    'default-selected': G.FOREIGN, icon: ICON + 'Twitter.svg'
  }));

  // —— 4.1 新增业务策略组（均走国外出口链，默认国外；可手动切总模式/国家/直连） ——
  groups.push(selectGroup(G.GEMINI, FOREIGN_CHAIN, {
    'default-selected': G.FOREIGN,
    icon: 'https://img.icons8.com/?size=512w&id=xonooXkx8IdD&format=png'
  }));
  groups.push(selectGroup(G.FACEBOOK, FOREIGN_CHAIN, {
    'default-selected': G.FOREIGN,
    icon: 'https://fastly.jsdelivr.net/gh/clash-verge-rev/clash-verge-rev.github.io@main/docs/assets/icons/facebook.svg'
  }));
  groups.push(selectGroup(G.LINE, FOREIGN_CHAIN, {
    'default-selected': G.FOREIGN, icon: ICON + 'Line.svg'
  }));
  groups.push(selectGroup(G.NETFLIX, FOREIGN_CHAIN, {
    'default-selected': G.FOREIGN,
    icon: 'https://fastly.jsdelivr.net/gh/Koolson/Qure@master/IconSet/Color/Netflix.png'
  }));
  groups.push(selectGroup(G.SPOTIFY, FOREIGN_CHAIN, {
    'default-selected': G.FOREIGN, icon: ICON + 'Spotify.svg'
  }));
  groups.push(selectGroup(G.GOOGLEFCM, FOREIGN_CHAIN, {
    'default-selected': G.FOREIGN, icon: ICON + 'Fcm.svg'
  }));
  groups.push(selectGroup(G.WEBRTC, FOREIGN_CHAIN, {
    'default-selected': G.FOREIGN,
    icon: 'https://www.clashverge.dev/assets/icons/merry_go.svg'
  }));

  // —— 12. AdBlock（默认 REJECT 拦截） ——
  groups.push(selectGroup(G.ADBLOCK, ['REJECT', 'REJECT-DROP', 'DIRECT'], {
    'default-selected': 'REJECT',
    icon: ICON + 'AdBlock.svg'
  }));

  // —— B. 全局辅助组（先定义，供前面的主组 / 国家组引用，避免前向引用解析失败） ——

  // 故障转移：仅国外节点，按顺序故障切换
  groups.push({
    name: G.FAILOVER,
    type: 'fallback',
    'include-all': true,
    'exclude-type': 'DIRECT|REJECT',
    'exclude-filter': domesticPattern,
    url: TEST_URL,
    interval: 300,
    tolerance: 50,
    timeout: 5000,
    lazy: true,
    'max-failed-times': 3,
    'empty-fallback': 'DIRECT',
    icon: ICON + 'Available.svg'
  });

  // 手动选择：列出全部代理节点（含国内节点），供手动指定
  groups.push(selectGroup(G.MANUAL, [], {
    'include-all': true,
    'exclude-type': 'DIRECT|REJECT',
    'default-selected': G.FAILOVER,
    icon: ICON + 'Static.svg'
  }));

  // 直连：自定义 direct 节点 + 内置 DIRECT
  groups.push(selectGroup(G.DIRECT, [
    '🇨🇳 直连 | 双栈',
    '🇨🇳 直连 | IPv4优先',
    '🇨🇳 直连 | IPv6优先',
    '🇨🇳 直连 | 仅IPv4',
    '🇨🇳 直连 | 仅IPv6',
    'DIRECT'
  ], {
    'default-selected': '🇨🇳 直连 | 双栈',
    icon: ICON + 'Bypass.svg'
  }));

  // —— C. 国内省份节点组（url-test 自动选最优节点；不含 DIRECT，无匹配节点时不回退直连） ——
  provinces.forEach(function (p) {
    groups.push(urlTestGroup(p.name, p.pattern, {
      icon: ICON + 'Home.svg',
      hidden: false
    }));
  });

  // —— D. 国家 / 地区节点组（8 国，统一位于“漏网之鱼”之前） ——
  // 每个国家组直接是 url-test：在该国节点中自动选最优，不再嵌套“XX-自动选择”子组；
  // 无匹配节点时回退内置 DIRECT（仅国家组保留该兜底，省份组不保留）
  countries.forEach(function (c) {
    groups.push(urlTestGroup(c.name, c.pattern, {
      // empty-fallback 必须是内核内置 DIRECT 节点（不能填“直连”策略组名，否则 -t 校验找不到）
      'empty-fallback': 'DIRECT',
      // c.icon 可能是文件名（拼 ICON 前缀），也可能是完整 http(s) 图标地址（原样使用，避免双重前缀）
      icon: /^https?:\/\//.test(c.icon) ? c.icon : ICON + c.icon,
      hidden: false
    }));
  });

  // —— E. 漏网之鱼（兜底，必须排在所有国家组之后） ——
  groups.push(selectGroup(G.FALLBACK, [
    G.MODE, G.FOREIGN, G.DOMESTIC, G.DIRECT, G.FAILOVER
  ], {
    'default-selected': G.MODE,
    icon: 'https://www.clashverge.dev/assets/icons/fish.svg'
  }));

  // —— F. 把“低倍率节点”作为子项挂到用户点名的 7 个业务组 ——
  // 仅 YouTube / Telegram / TikTok / Twitter(推特) / Facebook / Netflix / Spotify 这 7 组；
  // 插入位置紧跟“故障转移”之后（与“国外”组内顺序一致），只增加可手动切换的子项，
  // 不改变 default-selected（默认仍走“国外”）。其余业务组（Google/AI/GitHub/Gitlab/
  // Gemini/Line/GoogleFCM/WebRTC）及各主组均不挂，保持原样。
  var LOWRATE_CHILD_GROUPS = [
    G.YT, G.TG, G.TIKTOK, G.TWITTER, G.FACEBOOK, G.NETFLIX, G.SPOTIFY
  ];
  groups.forEach(function (g) {
    if (LOWRATE_CHILD_GROUPS.indexOf(g.name) === -1) return;
    if (!g.proxies || g.proxies.indexOf(G.LOWRATE) !== -1) return;
    // 必须 slice 复制后再改：15 个业务组共用同一个 FOREIGN_CHAIN 数组引用（selectGroup 不拷贝），
    // 若直接在 g.proxies 上 splice 会原地污染共享数组，导致未点名的业务组也被连带挂上。
    var next = g.proxies.slice();
    var failIdx = next.indexOf(G.FAILOVER);
    if (failIdx === -1) next.push(G.LOWRATE);
    else next.splice(failIdx + 1, 0, G.LOWRATE);
    g.proxies = next;
  });

  config['proxy-groups'] = groups;

  /* ====================== 七、路由规则（从上到下首条命中） ====================== */

  config.rules = [
    // 1) 广告拦截（最高优先，避免被其它规则抢先匹配）
    'RULE-SET,ads,' + G.ADBLOCK,

    // 2) 私有 / 局域网：强制直连，避免内网流量被代理
    'RULE-SET,private,DIRECT',
    'RULE-SET,private_ip,DIRECT,no-resolve',

    // 3) 国内直连：bett 全量 cn 主集 + geolocation-cn 补充 + IP 集，均走“国内”组（默认直连，可切省份节点）
    'RULE-SET,cn,' + G.DOMESTIC,
    'RULE-SET,geolocation-cn,' + G.DOMESTIC,
    'RULE-SET,cn_ip,' + G.DOMESTIC + ',no-resolve',

    // 4) 国外业务分类（先具体、后宽泛；顺序与策略组对应）
    //    gemini / webrtc 必须排在 google 之前：gemini.google.com、stun.l.google.com 等
    //    同时属于宽泛的 google 全集，不前置会被 Google 组抢先命中
    'RULE-SET,googlefcm,' + G.GOOGLEFCM,
    'RULE-SET,gemini,' + G.GEMINI,
    'RULE-SET,webrtc,' + G.WEBRTC,
    'RULE-SET,youtube,' + G.YT,
    'RULE-SET,google,' + G.GOOGLE,
    'RULE-SET,ai,' + G.AI,
    'RULE-SET,facebook,' + G.FACEBOOK,
    'RULE-SET,line,' + G.LINE,
    'RULE-SET,netflix,' + G.NETFLIX,
    'RULE-SET,spotify,' + G.SPOTIFY,
    'RULE-SET,github,' + G.GITHUB,
    'RULE-SET,gitlab,' + G.GITLAB,
    'RULE-SET,telegram,' + G.TG,
    'RULE-SET,telegram_ip,' + G.TG + ',no-resolve',
    'RULE-SET,tiktok,' + G.TIKTOK,
    'RULE-SET,twitter,' + G.TWITTER,
    'RULE-SET,twitter_ip,' + G.TWITTER + ',no-resolve',

    // 5) 其余国外域名统一走“国外”组
    'RULE-SET,geolocation-!cn,' + G.FOREIGN,

    // 6) 国外业务 IP 兜底（仅纯 IP 连接；域名连接已由上面的域名集覆盖）
    'RULE-SET,google_ip,' + G.GOOGLE + ',no-resolve',

    // 7) 兜底：未匹配流量进入“漏网之鱼”（默认跟随“总模式”→ 国外）
    'MATCH,' + G.FALLBACK,

    // 8) 代理 UDP 无法转发时拒绝，防止内核回退到 DIRECT 造成 IP/DNS 泄露
    'NETWORK,UDP,REJECT'
  ];

  /* ====================== 八、DNS 防泄露配置 ====================== */

  config.dns = {
    enable: true,
    ipv6: true,
    'use-hosts': true,
    'use-system-hosts': true,
    'cache-algorithm': 'arc',

    // fake-ip 模式：国外域名先返回假 IP，由代理端解析，避免本地 DNS 泄露
    'enhanced-mode': 'fake-ip',
    'fake-ip-range': '198.18.0.1/15',
    'fake-ip-range6': '2001:2::1/48',
    'fake-ip-filter': [
      'rule-set:private',
      'rule-set:cn',
      'rule-set:geolocation-cn',
      'rule-set:googlefcm',
      '+.lan',
      '+.local',
      '+.localhost',
      '+.home.arpa',
      '+.internal'
    ],

    // 引导 DNS：必须是纯 IP、国内直连，用于解析 DoH 服务器自身域名
    'default-nameserver': ['223.5.5.5', '119.29.29.29'],

    // 解析机场节点服务器域名：必须国内直连，防止节点域名解析泄露 / 被污染
    'proxy-server-nameserver': [
      'https://223.5.5.5/dns-query',
      'https://doh.pub/dns-query',
      'tls://223.5.5.5:853'
    ],

    // 国外域名默认解析：加密 DoH 且查询走“国外”代理组，不暴露真实出口
    nameserver: FOREIGN_DNS,

    // 国内域名直连解析
    'direct-nameserver': CN_DNS,
    'direct-nameserver-follow-policy': true,

    // 按规则集精细分流 DNS：国内集用国内 DNS，国外集 / 业务集用代理 DNS
    'nameserver-policy': {
      'rule-set:cn': CN_DNS,
      'rule-set:geolocation-cn': CN_DNS,
      'rule-set:geolocation-!cn': FOREIGN_DNS,
      'rule-set:private': 'system',
      'rule-set:youtube': FOREIGN_DNS,
      'rule-set:google': FOREIGN_DNS,
      'rule-set:ai': FOREIGN_DNS,
      'rule-set:github': FOREIGN_DNS,
      'rule-set:gitlab': FOREIGN_DNS,
      'rule-set:telegram': FOREIGN_DNS,
      'rule-set:tiktok': FOREIGN_DNS,
      'rule-set:twitter': FOREIGN_DNS
    },

    // 关键：显式关闭旧版 fallback 并发抢答（同时向国内外 DNS 查询会导致泄露）
    fallback: [],
    'fallback-filter': {}
  };

  // 固定 DoH 服务器 IP，避免引导解析被污染（保留订阅原有 hosts，仅覆盖冲突项）
  // 屏蔽哔哩哔哩 PCDN 调度/边缘节点：强制解析到 0.0.0.0 黑洞，使客户端回退官方 CDN，
  // 解决 PCDN 抢带宽导致的视频卡顿 / 直播卡顿（+. 匹配该域及其全部子域，不影响主站）
  config.hosts = Object.assign({}, obj(config.hosts), {
    'dns.google': ['8.8.8.8', '8.8.4.4'],
    'doh.pub': ['1.12.12.12', '120.53.53.53'],
    '+.mcdn.bilivideo.com': ['0.0.0.0'],
    '+.mcdn.bilivideo.cn': ['0.0.0.0'],
    '+.edge.mountaintoys.cn': ['0.0.0.0'],
    '+.h2.smtcdns.net': ['0.0.0.0']
  });

  /* ====================== 九、基础全局参数 ====================== */

  config.mode = 'rule';
  config.ipv6 = true;
  if (config['allow-lan'] === undefined) config['allow-lan'] = true;
  if (!config['mixed-port']) config['mixed-port'] = 7890;
  config['unified-delay'] = true;
  config['tcp-concurrent'] = true;
  if (!config['find-process-mode']) config['find-process-mode'] = 'strict';
  if (!config['log-level']) config['log-level'] = 'info';
  config['keep-alive-interval'] = 60;

  config.profile = Object.assign({}, obj(config.profile), {
    'store-selected': true,
    'store-fake-ip': true
  });

  // TUN 兜底配置（FClash 通常由 App 设置接管 TUN / IPv6，此处作为内核层默认值）
  config.tun = Object.assign({}, obj(config.tun), {
    enable: true,
    stack: 'mixed',
    'auto-route': true,
    'strict-route': true,
    'auto-detect-interface': true,
    'dns-hijack': ['any:53', 'tcp://any:53']
  });

  return config;
}
