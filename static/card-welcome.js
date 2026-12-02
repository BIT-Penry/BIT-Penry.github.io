/**
 * PenryBlog 侧栏访客定位与距离卡片（多源 HTTPS CORS 自动容灾，零密钥）
 * 数据源优先级：api.mir6.com -> api.ip.sb -> freeipapi.com -> get.geojs.io
 */
(function () {
  window.IP_CONFIG = {
    BLOG_LOCATION: {
      lng: 116.32,
      lat: 39.97,
      city: "海淀",
      label: "北京市"
    },
    CACHE_DURATION: 60 * 60 * 1000,
    CACHE_KEY: "penry_visitor_ip_v2"
  };

  // 中国省/直辖市/主要城市与北京区县坐标表（[经度, 纬度]）
  const CN_COORDS = {
    // 北京及区县
    "海淀": [116.30, 39.96],
    "朝阳": [116.44, 39.92],
    "东城": [116.42, 39.93],
    "西城": [116.37, 39.91],
    "丰台": [116.29, 39.86],
    "石景山": [116.22, 39.91],
    "昌平": [116.23, 40.22],
    "房山": [116.14, 39.75],
    "良乡": [116.15, 39.73],
    "通州": [116.66, 39.91],
    "顺义": [116.65, 40.13],
    "大兴": [116.34, 39.73],
    "门头沟": [116.10, 39.94],
    "怀柔": [116.63, 40.32],
    "平谷": [117.12, 40.14],
    "密云": [116.84, 40.38],
    "延庆": [115.98, 40.46],
    // 直辖市与省会/主要城市
    "北京": [116.40, 39.90],
    "天津": [117.20, 39.13],
    "上海": [121.47, 31.23],
    "重庆": [106.55, 29.56],
    "河北": [114.51, 38.04],
    "石家庄": [114.51, 38.04],
    "保定": [115.46, 38.87],
    "秦皇岛": [119.60, 39.94],
    "唐山": [118.18, 39.63],
    "山西": [112.55, 37.87],
    "太原": [112.55, 37.87],
    "内蒙古": [111.75, 40.84],
    "呼和浩特": [111.75, 40.84],
    "包头": [109.84, 40.66],
    "辽宁": [123.43, 41.80],
    "沈阳": [123.43, 41.80],
    "大连": [121.61, 38.91],
    "吉林": [125.32, 43.82],
    "长春": [125.32, 43.82],
    "黑龙江": [126.53, 45.80],
    "哈尔滨": [126.53, 45.80],
    "江苏": [118.80, 32.06],
    "南京": [118.80, 32.06],
    "苏州": [120.59, 31.30],
    "无锡": [120.31, 31.49],
    "常州": [119.97, 31.81],
    "徐州": [117.28, 34.20],
    "南通": [120.89, 31.98],
    "浙江": [120.15, 30.27],
    "杭州": [120.15, 30.27],
    "宁波": [121.55, 29.87],
    "温州": [120.70, 27.99],
    "嘉兴": [120.76, 30.75],
    "绍兴": [120.58, 30.00],
    "安徽": [117.23, 31.82],
    "合肥": [117.23, 31.82],
    "芜湖": [118.43, 31.35],
    "福建": [119.30, 26.08],
    "福州": [119.30, 26.08],
    "厦门": [118.09, 24.48],
    "泉州": [118.68, 24.87],
    "江西": [115.86, 28.68],
    "南昌": [115.86, 28.68],
    "山东": [117.12, 36.65],
    "济南": [117.12, 36.65],
    "青岛": [120.38, 36.07],
    "烟台": [121.45, 37.46],
    "威海": [122.12, 37.51],
    "河南": [113.62, 34.75],
    "郑州": [113.62, 34.75],
    "洛阳": [112.45, 34.62],
    "开封": [114.31, 34.80],
    "南阳": [112.53, 32.99],
    "信阳": [114.09, 32.15],
    "驻马店": [114.02, 33.01],
    "湖北": [114.31, 30.59],
    "武汉": [114.31, 30.59],
    "黄冈": [114.87, 30.45],
    "宜昌": [111.29, 30.69],
    "湖南": [112.94, 28.23],
    "长沙": [112.94, 28.23],
    "广东": [113.26, 23.13],
    "广州": [113.26, 23.13],
    "深圳": [114.06, 22.54],
    "珠海": [113.58, 22.27],
    "佛山": [113.12, 23.02],
    "东莞": [113.75, 23.02],
    "阳江": [111.98, 21.86],
    "惠州": [114.42, 23.11],
    "广西": [108.37, 22.82],
    "南宁": [108.37, 22.82],
    "桂林": [110.29, 25.27],
    "海南": [110.20, 20.05],
    "海口": [110.20, 20.05],
    "三亚": [109.51, 18.25],
    "四川": [104.07, 30.57],
    "成都": [104.07, 30.57],
    "绵阳": [104.68, 31.47],
    "贵州": [106.63, 26.65],
    "贵阳": [106.63, 26.65],
    "云南": [102.83, 24.88],
    "昆明": [102.83, 24.88],
    "西藏": [91.17, 29.65],
    "拉萨": [91.17, 29.65],
    "陕西": [108.94, 34.34],
    "西安": [108.94, 34.34],
    "甘肃": [103.83, 36.06],
    "兰州": [103.83, 36.06],
    "青海": [101.78, 36.62],
    "西宁": [101.78, 36.62],
    "宁夏": [106.23, 38.49],
    "银川": [106.23, 38.49],
    "新疆": [87.62, 43.83],
    "乌鲁木齐": [87.62, 43.83],
    "台湾": [121.56, 25.03],
    "台北": [121.56, 25.03],
    "香港": [114.17, 22.32],
    "澳门": [113.54, 22.20],
    "中国": [116.40, 39.90]
  };

  const COUNTRY_ZH = {
    China: "中国",
    "United States": "美国",
    Japan: "日本",
    Russia: "俄罗斯",
    France: "法国",
    Germany: "德国",
    Australia: "澳大利亚",
    Canada: "加拿大",
    Singapore: "新加坡",
    "United Kingdom": "英国",
    "South Korea": "韩国"
  };

  const greetings = {
    中国: {
      北京: "北——京——欢迎你~~~",
      天津: "讲段相声吧",
      河北: "山势巍巍成壁垒，天下雄关铁马金戈由此向，无限江山",
      山西: "展开坐具长三尺，已占山河五百余",
      内蒙古: "天苍苍，野茫茫，风吹草低见牛羊",
      辽宁: "我想吃烤鸡架！",
      吉林: "状元阁就是东北烧烤之王",
      黑龙江: "很喜欢哈尔滨大剧院",
      上海: "魔都的咖啡和晚风也很浪漫",
      江苏: {
        南京: "六朝金粉地，梧桐正温柔",
        苏州: "上有天堂，下有苏杭",
        其他: "散装江苏各有精彩"
      },
      浙江: {
        杭州: "东风渐绿西湖柳，雁已还人未南归",
        其他: "望海楼明照曙霞，护江堤白蹋晴沙"
      },
      河南: {
        郑州: "豫州之域，天地之中",
        信阳: "品信阳毛尖，悟人间芳华",
        南阳: "臣本布衣，躬耕于南阳",
        驻马店: "嵖岈山的花开得正好",
        开封: "八朝古都，汴梁烟火",
        洛阳: "洛阳牡丹甲天下",
        其他: "来一碗热腾腾的河南烩面吧"
      },
      安徽: "山水徽州，诗意江淮",
      福建: "井邑白云间，岩城远带山",
      江西: "落霞与孤鹜齐飞，秋水共长天一色",
      山东: "遥望齐州九点烟，一泓海水杯中泻",
      湖北: {
        黄冈: "红安将军县！辈出将才！",
        其他: "来碗热干面~"
      },
      湖南: "湘江北去，橘子洲头看万山红遍",
      广东: {
        广州: "看小蛮腰，喝早茶了嘛~",
        深圳: "今天也在深圳湾吹风了嘛~",
        阳江: "阳春合水，山海相逢",
        其他: "早茶点心先安排上~"
      },
      广西: "桂林山水甲天下",
      海南: "朝观日出逐白浪，夕看云起收霞光",
      四川: "巴适得板，记得吃火锅",
      贵州: "山水灵秀，黔地好风光",
      云南: "彩云之南，四季如春",
      西藏: "躺在茫茫草原上，仰望蓝天",
      陕西: "来份臊子面加馍",
      甘肃: "大漠孤烟与丝路长风",
      青海: "牦牛酸奶配湖光山色",
      宁夏: "大漠孤烟直，长河落日圆",
      新疆: "驼铃古道丝绸路，天山雪景入画来",
      台湾: "海峡这边向你问好",
      香港: "维港夜色正温柔",
      澳门: "漫步大三巴与老街风情",
      其他: "带我去你的城市逛逛吧！"
    },
    新加坡: "狮城夜风温和，科研加油！",
    美国: "Let us live in peace!",
    日本: "よろしく、一緒に桜を見ませんか",
    俄罗斯: "凛冬烈酒与星河！",
    法国: "C'est La Vie",
    德国: "Die Zeit verging im Fluge.",
    澳大利亚: "一起去大堡礁看海吧！",
    加拿大: "拾起一片枫叶赠予你",
    其他: "跨越山海，很高兴在这里相遇"
  };

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normPlace(s) {
    return String(s || "")
      .replace(/(省|市|维吾尔自治区|壮族自治区|回族自治区|自治区|特别行政区|区|县)$/g, "")
      .trim();
  }

  function resolveChinaCoord(prov, city, district) {
    const keys = [district, city, prov]
      .filter(Boolean)
      .flatMap(k => [k.trim(), normPlace(k)]);
    for (const k of keys) {
      if (k && CN_COORDS[k]) return CN_COORDS[k];
    }
    return null;
  }

  function calculateDistance(lng, lat) {
    const R = 6371;
    const rad = Math.PI / 180;
    const lat1 = window.IP_CONFIG.BLOG_LOCATION.lat;
    const lng1 = window.IP_CONFIG.BLOG_LOCATION.lng;
    const dLat = (lat - lat1) * rad;
    const dLon = (lng - lng1) * rad;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * rad) * Math.cos(lat * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  function getGreeting(country, prov, city) {
    const cKey = COUNTRY_ZH[country] || normPlace(country);
    const countryGreeting = greetings[cKey] || greetings[country] || greetings["其他"];
    if (typeof countryGreeting === "string") return countryGreeting;

    const pKey = normPlace(prov);
    const provGreeting = countryGreeting[pKey] || countryGreeting[prov] || countryGreeting["其他"];
    if (typeof provGreeting === "string") return provGreeting;

    const cityKey = normPlace(city);
    return (provGreeting && (provGreeting[cityKey] || provGreeting[city] || provGreeting["其他"])) || countryGreeting["其他"];
  }

  function getTimeGreeting() {
    const hour = new Date().getHours();
    if (hour < 6) return "夜深了，注意休息 🌙";
    if (hour < 11) return "早上好，一日之计在于晨 🌤️";
    if (hour < 13) return "中午好，记得午休喔 ☀️";
    if (hour < 17) return "下午好，饮茶先啦 🍵";
    if (hour < 19) return "傍晚好，记得按时吃饭 🌆";
    return "晚上好，祝你阅读愉快 ✨";
  }

  function getShortTimeWord() {
    const hour = new Date().getHours();
    if (hour < 6) return "夜深了";
    if (hour < 11) return "早上好";
    if (hour < 13) return "中午好";
    if (hour < 17) return "下午好";
    if (hour < 19) return "傍晚好";
    return "晚上好";
  }

  async function fetchJsonWithTimeout(url, timeoutMs = 4500) {
    const ctrl = typeof AbortController === "function" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, { signal: ctrl ? ctrl.signal : undefined });
      if (!res.ok) throw new Error("HTTP " + res.status);
      return await res.json();
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function fetchGeoNormalized() {
    let partial = null;

    // 1. 优先尝试 mir6（国内直连低延迟 + 中文省市区详细字段 + ACAO: *）
    try {
      const res = await fetchJsonWithTimeout("https://api.mir6.com/api/ip?type=json", 4000);
      if (res && res.code === 200 && res.data) {
        const d = res.data;
        const coord = resolveChinaCoord(d.province, d.city, d.districts);
        partial = {
          ip: d.ip || "",
          country: d.country || "中国",
          prov: d.province || "",
          city: d.city || d.districts || "",
          district: d.districts || "",
          isp: d.isp || "",
          lng: coord ? coord[0] : null,
          lat: coord ? coord[1] : null
        };
        if (partial.lng !== null && partial.lat !== null) {
          return partial;
        }
      }
    } catch (_) {}

    // 2. 经纬度兜底源（均支持 HTTPS + ACAO: * + 直接返回坐标）
    const fallbacks = [
      async () => {
        const d = await fetchJsonWithTimeout("https://api.ip.sb/geoip", 4500);
        if (!d || d.latitude == null || d.longitude == null) throw new Error("empty");
        return {
          ip: d.ip || "",
          country: COUNTRY_ZH[d.country] || d.country || "",
          prov: d.region || "",
          city: d.city || "",
          isp: d.isp || d.organization || "",
          lng: Number(d.longitude),
          lat: Number(d.latitude)
        };
      },
      async () => {
        const d = await fetchJsonWithTimeout("https://freeipapi.com/api/json", 4500);
        if (!d || d.latitude == null || d.longitude == null) throw new Error("empty");
        return {
          ip: d.ipAddress || "",
          country: COUNTRY_ZH[d.countryName] || d.countryName || "",
          prov: d.regionName || "",
          city: d.cityName || "",
          isp: "",
          lng: Number(d.longitude),
          lat: Number(d.latitude)
        };
      },
      async () => {
        const d = await fetchJsonWithTimeout("https://get.geojs.io/v1/ip/geo.json", 4500);
        if (!d || d.latitude == null || d.longitude == null) throw new Error("empty");
        return {
          ip: d.ip || "",
          country: COUNTRY_ZH[d.country] || d.country || "",
          prov: d.region || "",
          city: d.city || "",
          isp: d.organization_name || "",
          lng: Number(d.longitude),
          lat: Number(d.latitude)
        };
      }
    ];

    for (const loader of fallbacks) {
      try {
        const fb = await loader();
        if (Number.isFinite(fb.lng) && Number.isFinite(fb.lat)) {
          if (partial && partial.country === "中国") {
            return {
              ...partial,
              lng: fb.lng,
              lat: fb.lat,
              ip: partial.ip || fb.ip
            };
          }
          return fb;
        }
      } catch (_) {}
    }

    if (partial) return partial;
    throw new Error("All geolocation endpoints unavailable");
  }

  function injectStyles() {
    if (document.getElementById("penry-welcome-style")) return;
    const style = document.createElement("style");
    style.id = "penry-welcome-style";
    style.textContent = `
      #card-boarding-pass {
        background: transparent !important;
        border: none !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        padding: 0 !important;
        overflow: visible !important;
      }
      #card-boarding-pass > .item-headline {
        display: none !important;
      }
      #card-boarding-pass > .item-content {
        padding: 0 !important;
        margin: 0 !important;
      }
      #welcome-info {
        --bp-card: #ffffff;
        --bp-stub: #f7f9fe;
        --bp-ink: #0f172a;
        --bp-sub: #475569;
        --bp-muted: #64748b;
        --bp-accent: var(--anzhiyu-main, #425aef);
        --bp-accent-soft: color-mix(in srgb, var(--bp-accent) 9%, transparent);
        --bp-dash: #d4dae4;
        position: relative;
        padding: 0;
        margin: 0;
        border: none;
        background: transparent;
        filter: drop-shadow(0 3px 6px rgba(15, 23, 42, 0.09));
        color: var(--bp-ink);
        font-family: "MiSans", -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
        font-size: 0.8rem;
        line-height: 1.5;
      }
      [data-theme="dark"] #welcome-info {
        --bp-card: #242429;
        --bp-stub: #1e1e23;
        --bp-ink: #f8fafc;
        --bp-sub: #cbd5e1;
        --bp-muted: #a3a3ae;
        --bp-accent: var(--anzhiyu-main, #f2b94b);
        --bp-accent-soft: color-mix(in srgb, var(--bp-accent) 12%, transparent);
        --bp-dash: #414147;
        filter: drop-shadow(0 3px 6px rgba(0, 0, 0, 0.24));
      }
      .bp-upper {
        position: relative;
        border-radius: 14px 14px 0 0;
        padding: 18px 18px 20px;
        background:
          radial-gradient(circle at 0 100%, transparent 5.5px, var(--bp-card) 6px) bottom left / 50.5% 100% no-repeat,
          radial-gradient(circle at 100% 100%, transparent 5.5px, var(--bp-card) 6px) bottom right / 50.5% 100% no-repeat;
      }
      .bp-upper.is-solo {
        border-radius: 16px;
        background: var(--bp-card);
      }
      .bp-upper:not(.is-solo)::after {
        content: "";
        position: absolute;
        left: 12px;
        right: 12px;
        bottom: 0;
        border-bottom: 1px dashed var(--bp-dash);
        pointer-events: none;
      }
      .bp-lower {
        border-radius: 0 0 14px 14px;
        padding: 16px 18px;
        background:
          radial-gradient(circle at 0 0, transparent 5.5px, var(--bp-stub) 6px) top left / 50.5% 100% no-repeat,
          radial-gradient(circle at 100% 0, transparent 5.5px, var(--bp-stub) 6px) top right / 50.5% 100% no-repeat;
      }
      .bp-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .bp-brand {
        display: flex;
        flex-direction: column;
        gap: 3px;
        min-width: 0;
        font-size: 12px;
        color: var(--bp-muted);
      }
      .bp-brand-name {
        font-family: "Penry-Latin", "MiSans", sans-serif;
        font-size: 15px;
        font-weight: 700;
        letter-spacing: 0.12em;
        color: var(--bp-accent);
      }
      .pw-refresh {
        width: 32px;
        height: 32px;
        border-radius: 6px;
        border: none;
        background: transparent;
        color: var(--bp-muted);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        flex-shrink: 0;
        transition: color 0.18s ease, background-color 0.18s ease, transform 0.3s ease;
      }
      .pw-refresh:hover,
      .pw-refresh:focus-visible {
        color: var(--bp-accent);
        background: var(--bp-accent-soft);
      }
      .pw-refresh:focus-visible {
        outline: 2px solid var(--bp-accent);
        outline-offset: 2px;
      }
      .pw-refresh svg {
        width: 13px;
        height: 13px;
      }
      .bp-route {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(60px, 0.8fr) minmax(0, 1fr);
        align-items: center;
        gap: 8px;
        margin-top: 22px;
      }
      .bp-station {
        display: flex;
        flex-direction: column;
        gap: 6px;
        min-width: 0;
      }
      .bp-route.is-long-origin {
        grid-template-columns: minmax(0, 1.6fr) 70px minmax(0, 1fr);
      }
      .bp-route.is-long-origin .bp-station:not(.is-dest) .bp-code {
        font-size: 16px;
        line-height: 1.4;
        white-space: normal;
        overflow-wrap: anywhere;
      }
      .bp-station:not(.is-dest) .bp-sub {
        white-space: normal;
        overflow-wrap: anywhere;
      }
      .bp-station.is-dest {
        text-align: right;
        align-items: flex-end;
      }
      .bp-role {
        font-size: 11px;
        font-weight: 500;
        letter-spacing: 0.12em;
        color: var(--bp-muted);
      }
      .bp-code {
        max-width: 100%;
        font-size: 24px;
        font-weight: 700;
        line-height: 1.25;
        color: var(--bp-ink);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .bp-sub {
        max-width: 100%;
        font-size: 12px;
        color: var(--bp-muted);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .bp-flight {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 5px;
      }
      .bp-arc-svg {
        width: 100%;
        max-width: 88px;
        height: 38px;
        color: var(--bp-accent);
        overflow: visible;
      }
      .bp-dist {
        font-size: 12px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        color: var(--bp-accent);
        background: var(--bp-accent-soft);
        padding: 2px 9px;
        border-radius: 6px;
        line-height: 1.5;
        white-space: nowrap;
      }
      .bp-note {
        font-size: 13px;
        line-height: 1.7;
        color: var(--bp-sub);
        margin-bottom: 16px;
        word-break: break-word;
      }
      .bp-foot {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 10px;
      }
      .bp-meta {
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
      }
      .pw-ip-wrap {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-size: 0.71rem;
        color: var(--bp-muted);
      }
      .pw-ip {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 0.71rem;
        color: var(--bp-sub);
        filter: blur(4px);
        cursor: pointer;
        user-select: none;
        transition: filter 0.2s ease, color 0.2s ease;
        max-width: 118px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .pw-ip:hover,
      .pw-ip.is-revealed {
        filter: blur(0);
        color: var(--bp-ink);
      }
      .bp-isp {
        font-size: 0.68rem;
        color: var(--bp-muted);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-width: 132px;
      }
      .bp-barcode {
        width: 58px;
        height: 22px;
        color: var(--bp-ink);
        opacity: 0.5;
        flex-shrink: 0;
      }
      .pw-skeleton {
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-height: 78px;
        justify-content: center;
      }
      .pw-sk-line {
        height: 12px;
        border-radius: 6px;
        background: linear-gradient(90deg, rgba(148, 163, 184, 0.14) 25%, rgba(148, 163, 184, 0.28) 50%, rgba(148, 163, 184, 0.14) 75%);
        background-size: 200% 100%;
        animation: pwShimmer 1.4s infinite linear;
      }
      @keyframes pwShimmer {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
      .pw-err {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 0.77rem;
        color: var(--bp-sub);
      }
      .pw-retry-btn {
        padding: 4px 10px;
        border-radius: 8px;
        border: 1px solid var(--bp-dash);
        background: var(--bp-accent-soft);
        color: var(--bp-accent);
        font-size: 0.73rem;
        cursor: pointer;
      }
      @media (prefers-reduced-motion: reduce) {
        #welcome-info *, #welcome-info *::before, #welcome-info *::after {
          animation: none !important;
          transition: none !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function renderLoading(el) {
    el.innerHTML = `
      <div class="bp-upper is-solo">
        <div class="pw-skeleton" aria-label="正在定位访客航线">
          <div class="pw-sk-line" style="width: 62%"></div>
          <div class="pw-sk-line" style="width: 100%; height: 30px"></div>
          <div class="pw-sk-line" style="width: 48%"></div>
        </div>
      </div>
    `;
  }

  function renderError(el) {
    el.innerHTML = `
      <div class="bp-upper is-solo">
        <div class="pw-err">
          <span>${esc(getTimeGreeting())}</span>
          <button type="button" class="pw-retry-btn" id="pw-retry">刷新定位</button>
        </div>
      </div>
    `;
    const btn = document.getElementById("pw-retry");
    if (btn) btn.addEventListener("click", () => loadWelcomeInfo(true));
  }

  function renderWelcome(el, info) {
    const hasCoords = Number.isFinite(info.lng) && Number.isFinite(info.lat);
    const dist = hasCoords ? calculateDistance(info.lng, info.lat) : null;
    const distText = dist === null ? "-- km" : dist < 1 ? "< 1 km" : dist.toLocaleString() + " km";
    const shortOrigin = normPlace(info.city || info.prov || info.country) || "远方";
    const isLongOrigin = Array.from(shortOrigin).length > 4;
    const provClean = info.prov || "";
    const originSub =
      info.country === "中国"
        ? provClean && normPlace(provClean) !== shortOrigin
          ? provClean
          : "中国"
        : [normPlace(provClean) !== shortOrigin ? provClean : "", info.country]
            .filter(Boolean).join(" · ") || "访客坐标";
    const ipShort = info.ip ? (info.ip.includes(":") ? "IPv6" : info.ip) : "已隐匿";
    const tipText = getGreeting(info.country, info.prov, info.city);
    const shortTime = getShortTimeWord();

    el.innerHTML = `
      <div class="bp-upper">
        <div class="bp-top">
          <span class="bp-brand">
            <span class="bp-brand-name">PENRY AIR</span>
            <span>访客登机牌</span>
          </span>
          <button type="button" class="pw-refresh" id="pw-refresh" title="刷新定位" aria-label="刷新定位">
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M16 10a6 6 0 1 1-1.76-4.24M16 4v3.5h-3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
        <div class="bp-route${isLongOrigin ? " is-long-origin" : ""}">
          <div class="bp-station">
            <span class="bp-role">访客</span>
            <span class="bp-code" title="${esc(shortOrigin)}">${esc(shortOrigin)}</span>
            <span class="bp-sub" title="${esc(originSub)}">${esc(originSub)}</span>
          </div>
          <div class="bp-flight">
            <svg class="bp-arc-svg" viewBox="0 0 88 42" fill="none" aria-hidden="true">
              <path d="M5 33 Q44 -3 83 33" stroke="currentColor" stroke-opacity="0.16" stroke-width="1.2"/>
              <path d="M5 33 Q44 -3 83 33" stroke="currentColor" stroke-opacity="0.65" stroke-width="1.2" stroke-dasharray="2 4" stroke-linecap="round"/>
              <circle cx="5" cy="33" r="2.5" fill="var(--bp-card)" stroke="currentColor" stroke-width="1.2"/>
              <circle cx="83" cy="33" r="2.5" fill="currentColor"/>
              <circle cx="44" cy="15" r="13" fill="var(--bp-card)"/>
              <circle cx="44" cy="15" r="12" fill="var(--bp-accent-soft)" stroke="currentColor" stroke-opacity="0.2"/>
              <path d="M0 -9 C1 -9 1.5 -8 1.5 -6 L1.5 -2 L8 2 L8 4 L1.5 2 L1.5 6 L4 8 L4 9 L0 8 L-4 9 L-4 8 L-1.5 6 L-1.5 2 L-8 4 L-8 2 L-1.5 -2 L-1.5 -6 C-1.5 -8 -1 -9 0 -9Z" transform="translate(44 15) rotate(90)" fill="currentColor"/>
            </svg>
            <span class="bp-dist">${esc(distText)}</span>
          </div>
          <div class="bp-station is-dest">
            <span class="bp-role">博主</span>
            <span class="bp-code">${esc(window.IP_CONFIG.BLOG_LOCATION.city)}</span>
            <span class="bp-sub">${esc(window.IP_CONFIG.BLOG_LOCATION.label)}</span>
          </div>
        </div>
      </div>
      <div class="bp-lower">
        <div class="bp-note">${esc(shortTime)} · ${esc(tipText)}</div>
        <div class="bp-foot">
          <div class="bp-meta">
            <span class="pw-ip-wrap">IP <span class="pw-ip" id="pw-ip-chip" aria-label="点击显示或隐藏 IP">${esc(ipShort)}</span></span>
            ${info.isp ? `<span class="bp-isp">${esc(info.isp)}</span>` : ""}
          </div>
          <svg class="bp-barcode" viewBox="0 0 58 22" fill="currentColor" aria-hidden="true">
            <rect x="0" y="1" width="2" height="20"/>
            <rect x="4" y="1" width="1" height="20"/>
            <rect x="7" y="1" width="3" height="20"/>
            <rect x="12" y="1" width="1" height="20"/>
            <rect x="15" y="1" width="2" height="20"/>
            <rect x="19" y="1" width="1" height="20"/>
            <rect x="22" y="1" width="3" height="20"/>
            <rect x="27" y="1" width="2" height="20"/>
            <rect x="31" y="1" width="1" height="20"/>
            <rect x="34" y="1" width="2" height="20"/>
            <rect x="38" y="1" width="3" height="20"/>
            <rect x="43" y="1" width="1" height="20"/>
            <rect x="46" y="1" width="2" height="20"/>
            <rect x="50" y="1" width="1" height="20"/>
            <rect x="53" y="1" width="2" height="20"/>
            <rect x="56" y="1" width="2" height="20"/>
          </svg>
        </div>
      </div>
    `;

    const refreshBtn = document.getElementById("pw-refresh");
    if (refreshBtn) refreshBtn.addEventListener("click", () => loadWelcomeInfo(true));

    const ipChip = document.getElementById("pw-ip-chip");
    if (ipChip) {
      ipChip.addEventListener("click", () => {
        ipChip.classList.toggle("is-revealed");
        if (info.ip && info.ip.includes(":")) {
          ipChip.textContent = ipChip.classList.contains("is-revealed") ? info.ip : "IPv6";
        }
      });
    }
  }

  function readCache() {
    try {
      const raw = localStorage.getItem(window.IP_CONFIG.CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || Date.now() - parsed.ts > window.IP_CONFIG.CACHE_DURATION) {
        localStorage.removeItem(window.IP_CONFIG.CACHE_KEY);
        return null;
      }
      return parsed.data;
    } catch (_) {
      return null;
    }
  }

  function writeCache(data) {
    try {
      localStorage.setItem(window.IP_CONFIG.CACHE_KEY, JSON.stringify({ data, ts: Date.now() }));
    } catch (_) {}
  }

  async function loadWelcomeInfo(forceRefresh = false) {
    const el = document.getElementById("welcome-info");
    if (!el) return;
    injectStyles();

    if (forceRefresh) {
      try {
        localStorage.removeItem(window.IP_CONFIG.CACHE_KEY);
      } catch (_) {}
    } else {
      const cached = readCache();
      if (cached) {
        renderWelcome(el, cached);
        return;
      }
    }

    renderLoading(el);
    try {
      const info = await fetchGeoNormalized();
      writeCache(info);
      const currentEl = document.getElementById("welcome-info");
      if (currentEl) renderWelcome(currentEl, info);
    } catch (_) {
      const currentEl = document.getElementById("welcome-info");
      if (currentEl) renderError(currentEl);
    }
  }

  function boot() {
    loadWelcomeInfo(false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
  document.addEventListener("pjax:complete", boot);
})();
