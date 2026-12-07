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
