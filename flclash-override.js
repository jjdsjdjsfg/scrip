// ================================================================
// FlClash / Mihomo 增强型覆写脚本（总模式 + 全地区 + 社媒｜OpenAI→AI服务、恢复流媒体组、换 GitLab 图标）
// 架构: 基础配置 → DNS → TUN → 节点清洗 → 动态地区分组
//       → 业务策略组(总模式/国内外/社媒/WhatsApp/Discord/Spotify)
//       → 规则提供者 → 规则 → Profile
// ================================================================
const main = (config) => {
  // ================================================================
  // 0. 常量
  // ================================================================
  const ICON_BASE = "https://cdn.jsdelivr.net/gh/Koolson/Qure@master/IconSet/Color/";
  const VERGE_ICON_BASE = "https://fastly.jsdelivr.net/gh/clash-verge-rev/clash-verge-rev.github.io@main/docs/assets/icons/";
  const RULE_BASE = "https://cdn.jsdelivr.net/gh/ACL4SSR/ACL4SSR@master/Clash/";
  const FILTER_KEYWORDS = [
    "群", "邀请", "返利", "官网", "官方", "网址", "订阅", "购买", "续费",
    "剩余", "到期", "过期", "流量", "备用", "邮箱", "客服", "联系", "工单",
    "倒卖", "防止", "节点", "代理", "梯子", "tg", "发布", "重置", "测试"
  ];
  const FILTER_REGEX = new RegExp(FILTER_KEYWORDS.join("|"));
  const MAX_RATIO = 3.0;
  const RATIO_REGEX = /(?:x|X|倍率?)\s?(\d+\.?\d*)/;
  const REGIONS = [
    { name: "香港节点", pattern: "港|HK|Hong Kong|HongKong", icon: "Hong_Kong.png" },
    { name: "台湾节点", pattern: "台|新北|彰化|TW|Taiwan", icon: "Taiwan.png" },
    { name: "日本节点", pattern: "日本|东京|大阪|JP|Japan", icon: "Japan.png" },
    { name: "狮城节点", pattern: "新加坡|狮城|SG|Singapore", icon: "Singapore.png" },
    { name: "美国节点", pattern: "美|波特兰|达拉斯|俄勒冈|凤凰城|费利蒙|硅谷|拉斯维加斯|洛杉矶|圣何塞|圣克拉拉|西雅图|芝加哥|US|United States", icon: "United_States.png" },
    { name: "韩国节点", pattern: "韩|韓|首尔|KR|Korea|KOR", icon: "Korea.png" },
    { name: "德国节点", pattern: "德|DE|Germany|法兰克福", icon: "Germany.png" },
    { name: "英国节点", pattern: "英|UK|United Kingdom|伦敦|London", icon: "United_Kingdom.png" },
    { name: "俄罗斯节点", pattern: "俄|RU|Russia|莫斯科", icon: "Russia.png" },
  ];
  // ================================================================
  // 1. 基础配置
  // ================================================================
  config["mixed-port"] = 7890;
  config["mode"] = "rule";
  config["unified-delay"] = true;
  config["tcp-concurrent"] = true;
  config["log-level"] = "error";
  config["ipv6"] = false;
  config["allow-lan"] = false;
  config["find-process-mode"] = "always";
  config["keep-alive-interval"] = 30;
  config["keep-alive-idle"] = 30;
  config["disable-keep-alive"] = false;
  // ================================================================
  // 2. DNS
  // ================================================================
  config["dns"] = {
    enable: true,
    listen: "0.0.0.0:53",
    "prefer-h3": false,
    ipv6: false,
    "enhanced-mode": "fake-ip",
    "fake-ip-range": "172.19.0.1/16",
    "fake-ip-filter": [
      "+.lan", "+.local", "+.localhost", "+.home.arpa",
      "time.*.com", "time.*.gov", "pool.ntp.org",
      "+.push.apple.com", "mesu.apple.com", "swscan.apple.com",
      "captive.apple.com", "connectivitycheck.gstatic.com",
      "connectivitycheck.android.com", "www.msftconnecttest.com", "www.msftncsi.com",
    ],
    "default-nameserver": ["223.5.5.5", "119.29.29.29"],
    nameserver: ["https://dns.alidns.com/dns-query", "https://doh.pub/dns-query"],
    "nameserver-policy": {
      "geosite:cn": ["https://dns.alidns.com/dns-query", "https://doh.pub/dns-query"],
      "geosite:private": ["https://dns.alidns.com/dns-query", "https://doh.pub/dns-query"],
      "geolocation-!cn": ["https://cloudflare-dns.com/dns-query", "https://dns.google/dns-query"],
    },
    "proxy-server-nameserver": ["https://dns.alidns.com/dns-query", "https://doh.pub/dns-query"],
    "direct-nameserver": ["https://dns.alidns.com/dns-query", "https://doh.pub/dns-query"],
    fallback: ["https://cloudflare-dns.com/dns-query", "https://dns.google/dns-query"],
    "fallback-filter": {
      geoip: true,
      "geoip-code": "CN",
      geosite: ["gfw"],
      domain: [
        "+.google.com", "+.googleapis.com", "+.googlevideo.com",
        "+.youtube.com", "+.github.com", "+.openai.com",
        "+.chatgpt.com", "+.anthropic.com", "+.claude.ai",
      ],
    },
  };
  // ================================================================
  // 3. TUN
  // ================================================================
  config["tun"] = {
    enable: true,
    device: "FlClash",
    stack: "gvisor",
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
  if (cleanProxies.length === 0) return config;
  config.proxies = cleanProxies;
  // ================================================================
  // 5. 动态地区探测
  // ================================================================
  const validRegions = REGIONS.filter((region) => {
    const re = new RegExp(region.pattern);
    return cleanProxies.some((p) => re.test(p.name));
  });
  const validRegionNames = validRegions.map((r) => r.name);
  // ================================================================
  // 6. 业务策略组构建｜OpenAI→AI服务、恢复流媒体组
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
  // 6.3 业务分流组（OpenAI 改名 AI服务；GitLab 换 icons8 直链图标；恢复流媒体组）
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
    { name: "BiliBili", icon: "https://cdn.jsdelivr.net/gh/GitMetaio/Surfing@rm/Home/icon/BiliBili.svg" },
    { name: "Spotify", icon: "Spotify.png" },
    { name: "流媒体", icon: "Streaming.png" },
    { name: "微软服务", icon: "Microsoft.png" },
    { name: "苹果服务", icon: "Apple.png" },
  ];
  for (const g of businessGroups) {
    proxyGroups.push({
      name: g.name,
      icon: g.icon.startsWith("http") ? g.icon : `${ICON_BASE}${g.icon}`,
      type: "select",
      proxies: ["总模式", ...validRegionNames, "DIRECT"],
    });
  }
  // 6.4 DNS 连接
  proxyGroups.push({
    name: "DNS连接",
    icon: "https://cdn.jsdelivr.net/gh/GitMetaio/Surfing@rm/Home/icon/DNS.svg",
    type: "select",
    proxies: ["总模式", ...validRegionNames, "DIRECT"],
  });
  // 6.5 WebRTC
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
    proxyGroups.push({
      name: region.name,
      icon: `${ICON_BASE}${region.icon}`,
      type: "url-test",
      "include-all": true,
      filter: region.pattern,
      "exclude-filter": FILTER_REGEX.source,
      url: "http://www.gstatic.com/generate_204",
      interval: 300,
      tolerance: 50,
    });
  }
  // 6.8 最终兜底
  proxyGroups.push({
    name: "最终兜底",
    icon: `${ICON_BASE}Final.png`,
    type: "select",
    proxies: ["总模式", "国外流量", "国内流量", ...validRegionNames, "DIRECT"],
  });
  config["proxy-groups"] = proxyGroups;
  // 补缺失icon
  config["proxy-groups"].forEach(group=>{
    if(!group.icon){
      const iconMap = {
        "总模式":`${VERGE_ICON_BASE}proxy.svg`,
        "国外流量":`${VERGE_ICON_BASE}global.svg`,
        "国内流量":`${VERGE_ICON_BASE}cn.svg`,
        "谷歌服务":`${VERGE_ICON_BASE}google.svg`,
        "YouTube":`${VERGE_ICON_BASE}youtube.svg`,
        "GitHub":`${VERGE_ICON_BASE}github.svg`,
        "GitLab":"https://img.icons8.com/doodle/512w/gitlab.png",
        "AI服务":`${VERGE_ICON_BASE}openai.svg`,
        "Telegram":`${VERGE_ICON_BASE}telegram.svg`,
        "Twitter":`${VERGE_ICON_BASE}twitter_x.svg`,
        "Twitch":`${VERGE_ICON_BASE}twitch.svg`,
        "TikTok":`${VERGE_ICON_BASE}tiktok.svg`,
        "Facebook":`${VERGE_ICON_BASE}facebook.svg`,
        "WhatsApp":`${VERGE_ICON_BASE}whatsapp.svg`,
        "Discord":`${VERGE_ICON_BASE}discord.svg`,
        "Instagram":`${VERGE_ICON_BASE}instagram.svg`,
        "BiliBili":`${VERGE_ICON_BASE}bilibili.svg`,
        "Spotify":`${VERGE_ICON_BASE}spotify.svg`,
        "流媒体":`${ICON_BASE}Streaming.png`,
        "微软服务":`${VERGE_ICON_BASE}microsoft.svg`,
        "苹果服务":`${VERGE_ICON_BASE}apple.svg`,
        "DNS连接":`${VERGE_ICON_BASE}dns.svg`,
        "WebRTC":`${VERGE_ICON_BASE}webrtc.svg`,
        "订阅更新":`${VERGE_ICON_BASE}subscription.svg`,
        "广告拦截":`${VERGE_ICON_BASE}adblock.svg`,
        "最终兜底":`${VERGE_ICON_BASE}final.svg`,
        "香港节点":`${VERGE_ICON_BASE}hong_kong.svg`,
        "台湾节点":`${VERGE_ICON_BASE}taiwan.svg`,
        "日本节点":`${VERGE_ICON_BASE}japan.svg`,
        "狮城节点":`${VERGE_ICON_BASE}singapore.svg`,
        "美国节点":`${VERGE_ICON_BASE}united_states.svg`,
        "韩国节点":`${VERGE_ICON_BASE}korea.svg`,
        "德国节点":`${VERGE_ICON_BASE}germany.svg`,
        "英国节点":`${VERGE_ICON_BASE}united_kingdom.svg`,
        "俄罗斯节点":`${VERGE_ICON_BASE}russia.svg`
      };
      if(iconMap[group.name]){
        group.icon = iconMap[group.name];
      }
    }
  });
  // ================================================================
  // 7. 规则提供者（streaming 规则集改由「流媒体」策略组承载）
  // ================================================================
  config["rule-providers"] = {
    reject: {
      type: "http", behavior: "domain",
      url: `${RULE_BASE}BanAD.list`, path: "./ruleset/reject.yaml", interval: 86400,
    },
    private: {
      type: "http", behavior: "domain",
      url: `${RULE_BASE}LocalAreaNetwork.list`, path: "./ruleset/private.yaml", interval: 86400,
    },
    apple: {
      type: "http", behavior: "domain",
      url: `${RULE_BASE}Apple.list`, path: "./ruleset/apple.yaml", interval: 86400,
    },
    icloud: {
      type: "http", behavior: "domain",
      url: `${RULE_BASE}Apple.list`, path: "./ruleset/icloud.yaml", interval: 86400,
    },
    microsoft: {
      type: "http", behavior: "domain",
      url: `${RULE_BASE}Microsoft.list`, path: "./ruleset/microsoft.yaml", interval: 86400,
    },
    google: {
      type: "http", behavior: "domain",
      url: `${RULE_BASE}Google.list`, path: "./ruleset/google.yaml", interval: 86400,
    },
    telegram: {
      type: "http", behavior: "domain",
      url: `${RULE_BASE}Telegram.list`, path: "./ruleset/telegram.yaml", interval: 86400,
    },
    youtube: {
      type: "http", behavior: "domain",
      url: `${RULE_BASE}YouTube.list`, path: "./ruleset/youtube.yaml", interval: 86400,
    },
    streaming: {
      type: "http", behavior: "domain",
      url: `${RULE_BASE}ProxyMedia.list`, path: "./ruleset/streaming.yaml", interval: 86400,
    },
    proxy: {
      type: "http", behavior: "domain",
      url: `${RULE_BASE}Proxy.list`, path: "./ruleset/proxy.yaml", interval: 86400,
    },
    direct: {
      type: "http", behavior: "domain",
      url: `${RULE_BASE}Direct.list`, path: "./ruleset/direct.yaml", interval: 86400,
    },
    "china-domain": {
      type: "http", behavior: "domain",
      url: `${RULE_BASE}ChinaDomain.list`, path: "./ruleset/china-domain.yaml", interval: 86400,
    },
    "china-ip": {
      type: "http", behavior: "ipcidr",
      url: `${RULE_BASE}ChinaIPs.list`, path: "./ruleset/china-ip.yaml", interval: 86400,
    },
  };
  // ================================================================
  // 8. 规则｜streaming→流媒体组，AI相关域名→AI服务组
  // ================================================================
  config["rules"] = [
    // 广告拦截
    "RULE-SET,reject,广告拦截",
    // 私有 / 局域网
    "RULE-SET,private,DIRECT",
    // WebRTC
    "DOMAIN-SUFFIX,stun.services.mozilla.com,WebRTC",
    "DOMAIN-SUFFIX,stun.l.google.com,WebRTC",
    "DST-PORT,3478,WebRTC",
    // DNS 连接
    "DST-PORT,53,DNS连接",
    "DST-PORT,853,DNS连接",
    // 订阅更新
    "DOMAIN-SUFFIX,sub.xeton.dev,订阅更新",
    "DOMAIN-SUFFIX,api.dler.io,订阅更新",
    "DOMAIN-SUFFIX,api.v1.mk,订阅更新",
    "DOMAIN-SUFFIX,sub.d1.mk,订阅更新",
    "DOMAIN-SUFFIX,api.dns.do,订阅更新",
    "DOMAIN-KEYWORD,subscribe,订阅更新",
    "DOMAIN-KEYWORD,subscription,订阅更新",
    // 苹果 / 微软
    "RULE-SET,icloud,DIRECT",
    "RULE-SET,apple,DIRECT",
    "RULE-SET,microsoft,微软服务",
    // 谷歌系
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
    // AI服务（原 OpenAI）
    "DOMAIN-SUFFIX,openai.com,AI服务",
    "DOMAIN-SUFFIX,chatgpt.com,AI服务",
    "DOMAIN-SUFFIX,anthropic.com,AI服务",
    "DOMAIN-SUFFIX,claude.ai,AI服务",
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
    "DOMAIN-SUFFIX,instagram.com,Instagram",
    "DOMAIN-SUFFIX,cdninstagram.com,Instagram",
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
    // Instagram
    "DOMAIN-SUFFIX,instagram.com,Instagram",
    "DOMAIN-SUFFIX,cdninstagram.com,Instagram",
    "DOMAIN-SUFFIX,instagr.am,Instagram",
    "DOMAIN-SUFFIX,ig.me,Instagram",
    // BiliBili
    "DOMAIN-SUFFIX,bilibili.com,BiliBili",
    "DOMAIN-SUFFIX,bilivideo.com,BiliBili",
    "DOMAIN-SUFFIX,biligame.com,BiliBili",
    "DOMAIN-SUFFIX,bilibili.tv,BiliBili",
    "DOMAIN-SUFFIX,biliapi.net,BiliBili",
    "DOMAIN-SUFFIX,biliapi.com,BiliBili",
    "DOMAIN-SUFFIX,hdslb.com,BiliBili",
    "DOMAIN-KEYWORD,bilibili,BiliBili",
    // Spotify
    "DOMAIN-SUFFIX,spotify.com,Spotify",
    "DOMAIN-SUFFIX,spotifycdn.com,Spotify",
    "DOMAIN-SUFFIX,scdn.co,Spotify",
    "DOMAIN-SUFFIX,spotifycdn.net,Spotify",
    "DOMAIN-SUFFIX,pscdn.co,Spotify",
    // YouTube
    "RULE-SET,youtube,YouTube",
    // 国内
    "RULE-SET,china-domain,国内流量",
    "RULE-SET,china-ip,国内流量,no-resolve",
    // 代理规则
    "RULE-SET,streaming,流媒体",
    "RULE-SET,proxy,国外流量",
    "GEOSITE,geolocation-!cn,国外流量",
    "GEOIP,CN,国内流量",
    "MATCH,国外流量",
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
