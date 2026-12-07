name: ACL4SSR 全分组 · 自定义分流
desc: 基于 ACL4SSR 全分组 生成的 Stash 专属分流规则与策略组覆写
author: 'your98k'
category: '功能增强'
icon: 'https://raw.githubusercontent.com/your98k/Icon-Hub/main/icons/Rule-Hub.png'
date: '2026-12-04'

dns: #!replace
  enable: true
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  fake-ip-filter:
    - '*.lan'
    - +.local
    - +.msftconnecttest.com
    - +.msftncsi.com
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  proxy-server-nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  nameserver:
    - https://dns.alidns.com/dns-query
    - https://1.1.1.1/dns-query

proxy-groups: #!replace
  - name: 节点选择
    type: select
    icon: https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/Rocket/3D/rocket_3d.png
    proxies:
      - 自动选择
      - 🇭🇰 香港节点
      - 🇨🇳 台湾节点
      - 🇸🇬 狮城节点
      - 🇯🇵 日本节点
      - 🇺🇲 美国节点
      - 🇰🇷 韩国节点
      - 手动切换
      - DIRECT
  - name: 手动切换
    type: select
    icon: https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/Rocket/3D/rocket_3d.png
    include-all: true
  - name: 自动选择
    type: url-test
    icon: https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/Recycling symbol/3D/recycling_symbol_3d.png
    url: http://www.gstatic.com/generate_204
    interval: 300
    tolerance: 50
    include-all: true
  - name: 电报消息
    type: select
    icon: https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/Mobile phone with arrow/3D/mobile_phone_with_arrow_3d.png
    proxies:
      - 节点选择
      - 自动选择
      - 🇸🇬 狮城节点
      - 🇭🇰 香港节点
      - 🇨🇳 台湾节点
      - 🇯🇵 日本节点
      - 🇺🇲 美国节点
      - 🇰🇷 韩国节点
      - 手动切换
      - DIRECT
  - name: Ai平台
    type: select
    icon: https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/Speech balloon/3D/speech_balloon_3d.png
    proxies:
      - 节点选择
      - 自动选择
      - 🇸🇬 狮城节点
      - 🇭🇰 香港节点
      - 🇨🇳 台湾节点
      - 🇯🇵 日本节点
      - 🇺🇲 美国节点
      - 🇰🇷 韩国节点
      - 手动切换
      - DIRECT
  - name: 油管视频
    type: select
    icon: https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/Video camera/3D/video_camera_3d.png
    proxies:
      - 节点选择
      - 自动选择
      - 🇸🇬 狮城节点
      - 🇭🇰 香港节点
      - 🇨🇳 台湾节点
      - 🇯🇵 日本节点
      - 🇺🇲 美国节点
      - 🇰🇷 韩国节点
      - 手动切换
      - DIRECT
  - name: 奈飞视频
    type: select
    icon: https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/Movie camera/3D/movie_camera_3d.png
    proxies:
      - 奈飞节点
      - 节点选择
      - 自动选择
      - 🇸🇬 狮城节点
      - 🇭🇰 香港节点
      - 🇨🇳 台湾节点
      - 🇯🇵 日本节点
      - 🇺🇲 美国节点
      - 🇰🇷 韩国节点
      - 手动切换
      - DIRECT
  - name: 巴哈姆特
    type: select
    icon: https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/Television/3D/television_3d.png
    proxies:
      - 🇨🇳 台湾节点
      - 节点选择
      - 手动切换
      - DIRECT
  - name: 哔哩哔哩
    type: select
    icon: https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/Television/3D/television_3d.png
    proxies:
      - 全球直连
      - 🇨🇳 台湾节点
      - 🇭🇰 香港节点
  - name: 国外媒体
    type: select
    icon: https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/Globe showing europe-africa/3D/globe_showing_europe-africa_3d.png
    proxies:
      - 节点选择
      - 自动选择
      - 🇭🇰 香港节点
      - 🇨🇳 台湾节点
      - 🇸🇬 狮城节点
      - 🇯🇵 日本节点
      - 🇺🇲 美国节点
      - 🇰🇷 韩国节点
      - 手动切换
      - DIRECT
  - name: 国内媒体
    type: select
    icon: https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/Globe showing asia-australia/3D/globe_showing_asia-australia_3d.png
    proxies:
      - DIRECT
      - 🇭🇰 香港节点
      - 🇨🇳 台湾节点
      - 🇸🇬 狮城节点
      - 🇯🇵 日本节点
      - 手动切换
  - name: 谷歌FCM
    type: select
    icon: https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/Loudspeaker/3D/loudspeaker_3d.png
    proxies:
      - DIRECT
      - 节点选择
      - 🇺🇲 美国节点
      - 🇭🇰 香港节点
      - 🇨🇳 台湾节点
      - 🇸🇬 狮城节点
      - 🇯🇵 日本节点
      - 🇰🇷 韩国节点
      - 手动切换
  - name: 微软Bing
    type: select
    icon: https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/Circled m/3D/circled_m_3d.png
    proxies:
      - DIRECT
      - 节点选择
      - 🇺🇲 美国节点
      - 🇭🇰 香港节点
      - 🇨🇳 台湾节点
      - 🇸🇬 狮城节点
      - 🇯🇵 日本节点
      - 🇰🇷 韩国节点
      - 手动切换
  - name: 微软云盘
    type: select
    icon: https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/Circled m/3D/circled_m_3d.png
    proxies:
      - DIRECT
      - 节点选择
      - 🇺🇲 美国节点
      - 🇭🇰 香港节点
      - 🇨🇳 台湾节点
      - 🇸🇬 狮城节点
      - 🇯🇵 日本节点
      - 🇰🇷 韩国节点
      - 手动切换
  - name: 微软服务
    type: select
    icon: https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/Circled m/3D/circled_m_3d.png
    proxies:
      - DIRECT
      - 节点选择
      - 🇺🇲 美国节点
      - 🇭🇰 香港节点
      - 🇨🇳 台湾节点
      - 🇸🇬 狮城节点
      - 🇯🇵 日本节点
      - 🇰🇷 韩国节点
      - 手动切换
  - name: 苹果服务
    type: select
    icon: https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/Red apple/3D/red_apple_3d.png
    proxies:
      - DIRECT
      - 节点选择
      - 🇺🇲 美国节点
      - 🇭🇰 香港节点
      - 🇨🇳 台湾节点
      - 🇸🇬 狮城节点
      - 🇯🇵 日本节点
      - 🇰🇷 韩国节点
      - 手动切换
  - name: 游戏平台
    type: select
    icon: https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/Video game/3D/video_game_3d.png
    proxies:
      - DIRECT
      - 节点选择
      - 🇺🇲 美国节点
      - 🇭🇰 香港节点
      - 🇨🇳 台湾节点
      - 🇸🇬 狮城节点
      - 🇯🇵 日本节点
      - 🇰🇷 韩国节点
      - 手动切换
  - name: 网易音乐
    type: select
    icon: https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/Musical notes/3D/musical_notes_3d.png
    proxies:
      - DIRECT
      - 节点选择
      - 自动选择
    include-all: true
    filter: (网易|音乐|解锁|Music|NetEase)
  - name: 全球直连
    type: select
    icon: https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/Bullseye/3D/bullseye_3d.png
    proxies:
      - DIRECT
      - 节点选择
      - 自动选择
  - name: 广告拦截
    type: select
    icon: https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/Stop sign/3D/stop_sign_3d.png
    proxies:
      - REJECT
      - DIRECT
  - name: 应用净化
    type: select
    icon: https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/Leaf fluttering in wind/3D/leaf_fluttering_in_wind_3d.png
    proxies:
      - REJECT
      - DIRECT
  - name: 漏网之鱼
    type: select
    icon: https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/Fish/3D/fish_3d.png
    proxies:
      - 节点选择
      - 自动选择
      - DIRECT
      - 🇭🇰 香港节点
      - 🇨🇳 台湾节点
      - 🇸🇬 狮城节点
      - 🇯🇵 日本节点
      - 🇺🇲 美国节点
      - 🇰🇷 韩国节点
      - 手动切换
  - name: 🇭🇰 香港节点
    type: url-test
    icon: https://cdn.jsdelivr.net/gh/pengchujin/tower@425b0a7acce67b19f442d01a0722c2ae4cf8a477/Rulesets/PolicyGroupIcons/ac7e0eb3259eb62aa6100c435607e2fe03896a97/hk.png
    url: http://www.gstatic.com/generate_204
    interval: 300
    tolerance: 50
    include-all: true
    filter: (港|HK|hk|Hong Kong|HongKong|hongkong)
  - name: 🇯🇵 日本节点
    type: url-test
    icon: https://cdn.jsdelivr.net/gh/pengchujin/tower@425b0a7acce67b19f442d01a0722c2ae4cf8a477/Rulesets/PolicyGroupIcons/ac7e0eb3259eb62aa6100c435607e2fe03896a97/jp.png
    url: http://www.gstatic.com/generate_204
    interval: 300
    tolerance: 50
    include-all: true
    filter: (日本|川日|东京|大阪|泉日|埼玉|沪日|深日|JP|Japan)
  - name: 🇺🇲 美国节点
    type: url-test
    icon: https://cdn.jsdelivr.net/gh/pengchujin/tower@425b0a7acce67b19f442d01a0722c2ae4cf8a477/Rulesets/PolicyGroupIcons/ac7e0eb3259eb62aa6100c435607e2fe03896a97/us.png
    url: http://www.gstatic.com/generate_204
    interval: 300
    tolerance: 150
    include-all: true
    filter: (美|波特兰|达拉斯|俄勒冈|凤凰城|费利蒙|硅谷|拉斯维加斯|洛杉矶|圣何塞|圣克拉拉|西雅图|芝加哥|US|United States)
  - name: 🇨🇳 台湾节点
    type: url-test
    icon: https://cdn.jsdelivr.net/gh/pengchujin/tower@425b0a7acce67b19f442d01a0722c2ae4cf8a477/Rulesets/PolicyGroupIcons/ac7e0eb3259eb62aa6100c435607e2fe03896a97/cn.png
    url: http://www.gstatic.com/generate_204
    interval: 300
    tolerance: 50
    include-all: true
    filter: (台|新北|彰化|TW|Taiwan)
  - name: 🇸🇬 狮城节点
    type: url-test
    icon: https://cdn.jsdelivr.net/gh/pengchujin/tower@425b0a7acce67b19f442d01a0722c2ae4cf8a477/Rulesets/PolicyGroupIcons/ac7e0eb3259eb62aa6100c435607e2fe03896a97/sg.png
    url: http://www.gstatic.com/generate_204
    interval: 300
    tolerance: 50
    include-all: true
    filter: (新加坡|坡|狮城|SG|Singapore)
  - name: 🇰🇷 韩国节点
    type: url-test
    icon: https://cdn.jsdelivr.net/gh/pengchujin/tower@425b0a7acce67b19f442d01a0722c2ae4cf8a477/Rulesets/PolicyGroupIcons/ac7e0eb3259eb62aa6100c435607e2fe03896a97/kr.png
    url: http://www.gstatic.com/generate_204
    interval: 300
    tolerance: 50
    include-all: true
    filter: (KR|Korea|KOR|首尔|韩|韓)
  - name: 奈飞节点
    type: select
    icon: https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/Movie camera/3D/movie_camera_3d.png
    include-all: true
    filter: (NF|奈飞|解锁|Netflix|NETFLIX|Media)

rule-providers: #!replace
  tower-localareanetwork-domain-1:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_LocalAreaNetwork_domain.mrs
    path: ./ruleset/tower-localareanetwork-domain-1.mrs
    interval: 86400
  tower-localareanetwork-ip-2:
    type: http
    behavior: ipcidr
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_LocalAreaNetwork_ipcidr.mrs
    path: ./ruleset/tower-localareanetwork-ip-2.mrs
    interval: 86400
  tower-unban-domain-3:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_UnBan_domain.mrs
    path: ./ruleset/tower-unban-domain-3.mrs
    interval: 86400
  tower-banad-domain-4:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_BanAD_domain.mrs
    path: ./ruleset/tower-banad-domain-4.mrs
    interval: 86400
  tower-banprogramad-domain-5:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_BanProgramAD_domain.mrs
    path: ./ruleset/tower-banprogramad-domain-5.mrs
    interval: 86400
  tower-banprogramad-ip-6:
    type: http
    behavior: ipcidr
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_BanProgramAD_ipcidr.mrs
    path: ./ruleset/tower-banprogramad-ip-6.mrs
    interval: 86400
  tower-googlefcm-domain-7:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Ruleset_GoogleFCM_domain.mrs
    path: ./ruleset/tower-googlefcm-domain-7.mrs
    interval: 86400
  tower-googlefcm-ip-8:
    type: http
    behavior: ipcidr
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Ruleset_GoogleFCM_ipcidr.mrs
    path: ./ruleset/tower-googlefcm-ip-8.mrs
    interval: 86400
  tower-googlecn-domain-9:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_GoogleCN_domain.mrs
    path: ./ruleset/tower-googlecn-domain-9.mrs
    interval: 86400
  tower-steamcn-domain-10:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Ruleset_SteamCN_domain.mrs
    path: ./ruleset/tower-steamcn-domain-10.mrs
    interval: 86400
  tower-bing-domain-11:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Bing_domain.mrs
    path: ./ruleset/tower-bing-domain-11.mrs
    interval: 86400
  tower-onedrive-domain-12:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_OneDrive_domain.mrs
    path: ./ruleset/tower-onedrive-domain-12.mrs
    interval: 86400
  tower-microsoft-domain-13:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Microsoft_domain.mrs
    path: ./ruleset/tower-microsoft-domain-13.mrs
    interval: 86400
  tower-apple-domain-14:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Apple_domain.mrs
    path: ./ruleset/tower-apple-domain-14.mrs
    interval: 86400
  tower-apple-ip-15:
    type: http
    behavior: ipcidr
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Apple_ipcidr.mrs
    path: ./ruleset/tower-apple-ip-15.mrs
    interval: 86400
  tower-telegram-domain-16:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Telegram_domain.mrs
    path: ./ruleset/tower-telegram-domain-16.mrs
    interval: 86400
  tower-telegram-ip-17:
    type: http
    behavior: ipcidr
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Telegram_ipcidr.mrs
    path: ./ruleset/tower-telegram-ip-17.mrs
    interval: 86400
  tower-ai-domain-18:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Ruleset_AI_domain.mrs
    path: ./ruleset/tower-ai-domain-18.mrs
    interval: 86400
  tower-openai-domain-19:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Ruleset_OpenAi_domain.mrs
    path: ./ruleset/tower-openai-domain-19.mrs
    interval: 86400
  tower-neteasemusic-domain-20:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Ruleset_NetEaseMusic_domain.mrs
    path: ./ruleset/tower-neteasemusic-domain-20.mrs
    interval: 86400
  tower-neteasemusic-ip-21:
    type: http
    behavior: ipcidr
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Ruleset_NetEaseMusic_ipcidr.mrs
    path: ./ruleset/tower-neteasemusic-ip-21.mrs
    interval: 86400
  tower-epic-domain-22:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Ruleset_Epic_domain.mrs
    path: ./ruleset/tower-epic-domain-22.mrs
    interval: 86400
  tower-origin-domain-23:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Ruleset_Origin_domain.mrs
    path: ./ruleset/tower-origin-domain-23.mrs
    interval: 86400
  tower-sony-domain-24:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Ruleset_Sony_domain.mrs
    path: ./ruleset/tower-sony-domain-24.mrs
    interval: 86400
  tower-steam-domain-25:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Ruleset_Steam_domain.mrs
    path: ./ruleset/tower-steam-domain-25.mrs
    interval: 86400
  tower-nintendo-domain-26:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Ruleset_Nintendo_domain.mrs
    path: ./ruleset/tower-nintendo-domain-26.mrs
    interval: 86400
  tower-youtube-domain-27:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Ruleset_YouTube_domain.mrs
    path: ./ruleset/tower-youtube-domain-27.mrs
    interval: 86400
  tower-netflix-domain-28:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Ruleset_Netflix_domain.mrs
    path: ./ruleset/tower-netflix-domain-28.mrs
    interval: 86400
  tower-netflix-ip-29:
    type: http
    behavior: ipcidr
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Ruleset_Netflix_ipcidr.mrs
    path: ./ruleset/tower-netflix-ip-29.mrs
    interval: 86400
  tower-bahamut-domain-30:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Ruleset_Bahamut_domain.mrs
    path: ./ruleset/tower-bahamut-domain-30.mrs
    interval: 86400
  tower-bilibilihmt-domain-31:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Ruleset_BilibiliHMT_domain.mrs
    path: ./ruleset/tower-bilibilihmt-domain-31.mrs
    interval: 86400
  tower-bilibilihmt-ip-32:
    type: http
    behavior: ipcidr
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Ruleset_BilibiliHMT_ipcidr.mrs
    path: ./ruleset/tower-bilibilihmt-ip-32.mrs
    interval: 86400
  tower-bilibili-domain-33:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Ruleset_Bilibili_domain.mrs
    path: ./ruleset/tower-bilibili-domain-33.mrs
    interval: 86400
  tower-chinamedia-domain-34:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_ChinaMedia_domain.mrs
    path: ./ruleset/tower-chinamedia-domain-34.mrs
    interval: 86400
  tower-chinamedia-ip-35:
    type: http
    behavior: ipcidr
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_ChinaMedia_ipcidr.mrs
    path: ./ruleset/tower-chinamedia-ip-35.mrs
    interval: 86400
  tower-proxymedia-domain-36:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_ProxyMedia_domain.mrs
    path: ./ruleset/tower-proxymedia-domain-36.mrs
    interval: 86400
  tower-proxymedia-ip-37:
    type: http
    behavior: ipcidr
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_ProxyMedia_ipcidr.mrs
    path: ./ruleset/tower-proxymedia-ip-37.mrs
    interval: 86400
  tower-download-domain-38:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_Download_domain.mrs
    path: ./ruleset/tower-download-domain-38.mrs
    interval: 86400
  tower-proxygfwlist-domain-39:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_ProxyGFWlist_domain.mrs
    path: ./ruleset/tower-proxygfwlist-domain-39.mrs
    interval: 86400
  tower-proxygfwlist-ip-40:
    type: http
    behavior: ipcidr
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_ProxyGFWlist_ipcidr.mrs
    path: ./ruleset/tower-proxygfwlist-ip-40.mrs
    interval: 86400
  tower-chinadomain-domain-41:
    type: http
    behavior: domain
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_ChinaDomain_domain.mrs
    path: ./ruleset/tower-chinadomain-domain-41.mrs
    interval: 86400
  tower-chinadomain-ip-42:
    type: http
    behavior: ipcidr
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_ChinaDomain_ipcidr.mrs
    path: ./ruleset/tower-chinadomain-ip-42.mrs
    interval: 86400
  tower-chinacompanyip-ip-43:
    type: http
    behavior: ipcidr
    format: mrs
    url: https://raw.githubusercontent.com/pengchujin/tower/e84432bc247ccf9dd141a444b445658afaf33b78/Rulesets/ACL4SSR/079be51298965266e62a319d2f5770622314fc10/ACL4SSR_ChinaCompanyIp_ipcidr.mrs
    path: ./ruleset/tower-chinacompanyip-ip-43.mrs
    interval: 86400

rules: #!replace
  - RULE-SET,tower-localareanetwork-domain-1,全球直连
  - RULE-SET,tower-localareanetwork-ip-2,全球直连,no-resolve
  - RULE-SET,tower-unban-domain-3,全球直连
  - RULE-SET,tower-banad-domain-4,广告拦截
  - DOMAIN-KEYWORD,admarvel,广告拦截
  - DOMAIN-KEYWORD,admaster,广告拦截
  - DOMAIN-KEYWORD,adsage,广告拦截
  - DOMAIN-KEYWORD,adsensor,广告拦截
  - DOMAIN-KEYWORD,adsmogo,广告拦截
  - DOMAIN-KEYWORD,adsrvmedia,广告拦截
  - DOMAIN-KEYWORD,adsserving,广告拦截
  - DOMAIN-KEYWORD,adsystem,广告拦截
  - DOMAIN-KEYWORD,adwords,广告拦截
  - DOMAIN-KEYWORD,applovin,广告拦截
  - DOMAIN-KEYWORD,appsflyer,广告拦截
  - DOMAIN-KEYWORD,domob,广告拦截
  - DOMAIN-KEYWORD,duomeng,广告拦截
  - DOMAIN-KEYWORD,dwtrack,广告拦截
  - DOMAIN-KEYWORD,guanggao,广告拦截
  - DOMAIN-KEYWORD,omgmta,广告拦截
  - DOMAIN-KEYWORD,omniture,广告拦截
  - DOMAIN-KEYWORD,partnerad,广告拦截
  - DOMAIN-KEYWORD,pingfore,广告拦截
  - DOMAIN-KEYWORD,socdm,广告拦截
  - DOMAIN-KEYWORD,supersonicads,广告拦截
  - DOMAIN-KEYWORD,wlmonitor,广告拦截
  - DOMAIN-KEYWORD,zjtoolbar,广告拦截
  - RULE-SET,tower-banprogramad-domain-5,应用净化
  - RULE-SET,tower-banprogramad-ip-6,应用净化,no-resolve
  - DOMAIN-KEYWORD,omgmtaw,应用净化
  - RULE-SET,tower-googlefcm-domain-7,谷歌FCM
  - RULE-SET,tower-googlefcm-ip-8,谷歌FCM,no-resolve
  - RULE-SET,tower-googlecn-domain-9,全球直连
  - RULE-SET,tower-steamcn-domain-10,全球直连
  - RULE-SET,tower-bing-domain-11,微软Bing
  - RULE-SET,tower-onedrive-domain-12,微软云盘
  - DOMAIN-KEYWORD,1drv,微软云盘
  - DOMAIN-KEYWORD,onedrive,微软云盘
  - DOMAIN-KEYWORD,skydrive,微软云盘
  - RULE-SET,tower-microsoft-domain-13,微软服务
  - DOMAIN-KEYWORD,1drv,微软服务
  - DOMAIN-KEYWORD,microsoft,微软服务
  - RULE-SET,tower-apple-domain-14,苹果服务
  - RULE-SET,tower-apple-ip-15,苹果服务,no-resolve
  - RULE-SET,tower-telegram-domain-16,电报消息
  - RULE-SET,tower-telegram-ip-17,电报消息,no-resolve
  - RULE-SET,tower-ai-domain-18,Ai平台
  - DOMAIN-KEYWORD,anthropic,Ai平台
  - DOMAIN-KEYWORD,antigravity,Ai平台
  - DOMAIN-KEYWORD,claude,Ai平台
  - DOMAIN-KEYWORD,openai,Ai平台
  - RULE-SET,tower-openai-domain-19,Ai平台
  - DOMAIN-KEYWORD,openai,Ai平台
  - RULE-SET,tower-neteasemusic-domain-20,网易音乐
  - RULE-SET,tower-neteasemusic-ip-21,网易音乐,no-resolve
  - RULE-SET,tower-epic-domain-22,游戏平台
  - RULE-SET,tower-origin-domain-23,游戏平台
  - RULE-SET,tower-sony-domain-24,游戏平台
  - RULE-SET,tower-steam-domain-25,游戏平台
  - RULE-SET,tower-nintendo-domain-26,游戏平台
  - RULE-SET,tower-youtube-domain-27,油管视频
  - DOMAIN-KEYWORD,youtube,油管视频
  - RULE-SET,tower-netflix-domain-28,奈飞视频
  - RULE-SET,tower-netflix-ip-29,奈飞视频,no-resolve
  - DOMAIN-KEYWORD,apiproxy-device-prod-nlb-,奈飞视频
  - DOMAIN-KEYWORD,dualstack.apiproxy-,奈飞视频
  - DOMAIN-KEYWORD,netflixdnstest,奈飞视频
  - RULE-SET,tower-bahamut-domain-30,巴哈姆特
  - RULE-SET,tower-bilibilihmt-domain-31,哔哩哔哩
  - RULE-SET,tower-bilibilihmt-ip-32,哔哩哔哩,no-resolve
  - RULE-SET,tower-bilibili-domain-33,哔哩哔哩
  - RULE-SET,tower-chinamedia-domain-34,国内媒体
  - RULE-SET,tower-chinamedia-ip-35,国内媒体,no-resolve
  - RULE-SET,tower-proxymedia-domain-36,国外媒体
  - RULE-SET,tower-proxymedia-ip-37,国外媒体,no-resolve
  - DOMAIN-KEYWORD,abematv.akamaized.net,国外媒体
  - DOMAIN-KEYWORD,avoddashs,国外媒体
  - DOMAIN-KEYWORD,bbcfmt,国外媒体
  - DOMAIN-KEYWORD,uk-live,国外媒体
  - DOMAIN-KEYWORD,voddazn,国外媒体
  - DOMAIN-KEYWORD,hbogoasia,国外媒体
  - DOMAIN-KEYWORD,jooxweb-api,国外媒体
  - DOMAIN-KEYWORD,japonx,国外媒体
  - DOMAIN-KEYWORD,japronx,国外媒体
  - DOMAIN-KEYWORD,nowtv100,国外媒体
  - DOMAIN-KEYWORD,rthklive,国外媒体
  - DOMAIN-KEYWORD,apiproxy-device-prod-nlb-,国外媒体
  - DOMAIN-KEYWORD,dualstack.apiproxy-,国外媒体
  - DOMAIN-KEYWORD,netflixdnstest,国外媒体
  - DOMAIN-KEYWORD,nivod,国外媒体
  - DOMAIN-KEYWORD,olevod,国外媒体
  - DOMAIN-KEYWORD,-spotify-,国外媒体
  - DOMAIN-KEYWORD,spotify.com,国外媒体
  - DOMAIN-KEYWORD,tiktokcdn,国外媒体
  - DOMAIN-KEYWORD,ttvnw,国外媒体
  - DOMAIN-KEYWORD,youtube,国外媒体
  - RULE-SET,tower-download-domain-38,全球直连
  - DOMAIN-KEYWORD,aria2,全球直连
  - RULE-SET,tower-proxygfwlist-domain-39,节点选择
  - RULE-SET,tower-proxygfwlist-ip-40,节点选择,no-resolve
  - DOMAIN-KEYWORD,1e100,节点选择
  - DOMAIN-KEYWORD,abema,节点选择
  - DOMAIN-KEYWORD,appledaily,节点选择
  - DOMAIN-KEYWORD,avtb,节点选择
  - DOMAIN-KEYWORD,beetalk,节点选择
  - DOMAIN-KEYWORD,blogspot,节点选择
  - DOMAIN-KEYWORD,dropbox,节点选择
  - DOMAIN-KEYWORD,facebook,节点选择
  - DOMAIN-KEYWORD,fbcdn,节点选择
  - DOMAIN-KEYWORD,github,节点选择
  - DOMAIN-KEYWORD,gmail,节点选择
  - DOMAIN-KEYWORD,google,节点选择
  - DOMAIN-KEYWORD,instagram,节点选择
  - DOMAIN-KEYWORD,porn,节点选择
  - DOMAIN-KEYWORD,sci-hub,节点选择
  - DOMAIN-KEYWORD,spotify,节点选择
  - DOMAIN-KEYWORD,telegram,节点选择
  - DOMAIN-KEYWORD,twitter,节点选择
  - DOMAIN-KEYWORD,whatsapp,节点选择
  - DOMAIN-KEYWORD,youtube,节点选择
  - DOMAIN-KEYWORD,anthropic,节点选择
  - DOMAIN-KEYWORD,antigravity,节点选择
  - DOMAIN-KEYWORD,claude,节点选择
  - DOMAIN-KEYWORD,openai,节点选择
  - DOMAIN-KEYWORD,openai,节点选择
  - DOMAIN-KEYWORD,uk-live,节点选择
  - DOMAIN-KEYWORD,1drv,节点选择
  - DOMAIN-KEYWORD,onedrive,节点选择
  - DOMAIN-KEYWORD,skydrive,节点选择
  - DOMAIN-KEYWORD,porn,节点选择
  - DOMAIN-KEYWORD,ttvnw,节点选择
  - RULE-SET,tower-chinadomain-domain-41,全球直连
  - RULE-SET,tower-chinadomain-ip-42,全球直连,no-resolve
  - DOMAIN-KEYWORD,360buy,全球直连
  - DOMAIN-KEYWORD,alicdn,全球直连
  - DOMAIN-KEYWORD,alimama,全球直连
  - DOMAIN-KEYWORD,alipay,全球直连
  - DOMAIN-KEYWORD,appzapp,全球直连
  - DOMAIN-KEYWORD,baidupcs,全球直连
  - DOMAIN-KEYWORD,bilibili,全球直连
  - DOMAIN-KEYWORD,ccgslb,全球直连
  - DOMAIN-KEYWORD,chinacache,全球直连
  - DOMAIN-KEYWORD,duobao,全球直连
  - DOMAIN-KEYWORD,jdpay,全球直连
  - DOMAIN-KEYWORD,moke,全球直连
  - DOMAIN-KEYWORD,qhimg,全球直连
  - DOMAIN-KEYWORD,vpimg,全球直连
  - DOMAIN-KEYWORD,xiami,全球直连
  - DOMAIN-KEYWORD,xiaomi,全球直连
  - RULE-SET,tower-chinacompanyip-ip-43,全球直连,no-resolve
  - GEOIP,CN,全球直连,no-resolve
  - MATCH,漏网之鱼