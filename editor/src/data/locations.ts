/**
 * 内置的国家 / 城市数据，带中英文与经纬度，供"添加点位"面板使用。
 *
 * 设计目标：覆盖全球热门旅游城市 + 中国省级/直辖市级主要目的地，
 * 避免依赖任何在线服务，保持工程"本地优先"的特性。
 */

export interface CityEntry {
  /** 城市中文名 */
  zh: string;
  /** 城市英文名 */
  en: string;
  lat: number;
  lng: number;
}

export interface CountryEntry {
  /** 国家中文名 */
  zh: string;
  /** 国家英文名 */
  en: string;
  /** ISO-3166-1 alpha-2 代码（用于展示小旗子） */
  code: string;
  /** 所属大区，用于分组展示 */
  region:
    | '东亚'
    | '东南亚'
    | '南亚'
    | '中东'
    | '欧洲'
    | '北美'
    | '中南美'
    | '大洋洲'
    | '非洲';
  cities: CityEntry[];
}

export const COUNTRIES: CountryEntry[] = [
  {
    zh: '中国',
    en: 'China',
    code: 'CN',
    region: '东亚',
    cities: [
      { zh: '北京', en: 'Beijing', lat: 39.9042, lng: 116.4074 },
      { zh: '上海', en: 'Shanghai', lat: 31.2304, lng: 121.4737 },
      { zh: '广州', en: 'Guangzhou', lat: 23.1291, lng: 113.2644 },
      { zh: '深圳', en: 'Shenzhen', lat: 22.5431, lng: 114.0579 },
      { zh: '杭州', en: 'Hangzhou', lat: 30.2741, lng: 120.1551 },
      { zh: '成都', en: 'Chengdu', lat: 30.5728, lng: 104.0668 },
      { zh: '重庆', en: 'Chongqing', lat: 29.4316, lng: 106.9123 },
      { zh: '西安', en: "Xi'an", lat: 34.3416, lng: 108.9398 },
      { zh: '南京', en: 'Nanjing', lat: 32.0603, lng: 118.7969 },
      { zh: '苏州', en: 'Suzhou', lat: 31.2989, lng: 120.5853 },
      { zh: '武汉', en: 'Wuhan', lat: 30.5928, lng: 114.3055 },
      { zh: '长沙', en: 'Changsha', lat: 28.2282, lng: 112.9388 },
      { zh: '青岛', en: 'Qingdao', lat: 36.0671, lng: 120.3826 },
      { zh: '厦门', en: 'Xiamen', lat: 24.4798, lng: 118.0894 },
      { zh: '大理', en: 'Dali', lat: 25.6065, lng: 100.2679 },
      { zh: '丽江', en: 'Lijiang', lat: 26.8721, lng: 100.2257 },
      { zh: '昆明', en: 'Kunming', lat: 24.8801, lng: 102.8329 },
      { zh: '拉萨', en: 'Lhasa', lat: 29.6534, lng: 91.172 },
      { zh: '乌鲁木齐', en: 'Urumqi', lat: 43.8256, lng: 87.6168 },
      { zh: '哈尔滨', en: 'Harbin', lat: 45.8038, lng: 126.5349 },
      { zh: '香港', en: 'Hong Kong', lat: 22.3193, lng: 114.1694 },
      { zh: '澳门', en: 'Macau', lat: 22.1987, lng: 113.5439 },
      { zh: '台北', en: 'Taipei', lat: 25.033, lng: 121.5654 },
    ],
  },
  {
    zh: '日本',
    en: 'Japan',
    code: 'JP',
    region: '东亚',
    cities: [
      { zh: '东京', en: 'Tokyo', lat: 35.6762, lng: 139.6503 },
      { zh: '大阪', en: 'Osaka', lat: 34.6937, lng: 135.5023 },
      { zh: '京都', en: 'Kyoto', lat: 35.0116, lng: 135.7681 },
      { zh: '名古屋', en: 'Nagoya', lat: 35.1815, lng: 136.9066 },
      { zh: '札幌', en: 'Sapporo', lat: 43.0618, lng: 141.3545 },
      { zh: '福冈', en: 'Fukuoka', lat: 33.5904, lng: 130.4017 },
      { zh: '横滨', en: 'Yokohama', lat: 35.4437, lng: 139.638 },
      { zh: '奈良', en: 'Nara', lat: 34.6851, lng: 135.8048 },
      { zh: '冲绳', en: 'Okinawa', lat: 26.2124, lng: 127.6809 },
      { zh: '神户', en: 'Kobe', lat: 34.6901, lng: 135.1955 },
      { zh: '镰仓', en: 'Kamakura', lat: 35.3192, lng: 139.5466 },
      { zh: '金泽', en: 'Kanazawa', lat: 36.5613, lng: 136.6562 },
    ],
  },
  {
    zh: '韩国',
    en: 'South Korea',
    code: 'KR',
    region: '东亚',
    cities: [
      { zh: '首尔', en: 'Seoul', lat: 37.5665, lng: 126.978 },
      { zh: '釜山', en: 'Busan', lat: 35.1796, lng: 129.0756 },
      { zh: '济州', en: 'Jeju', lat: 33.4996, lng: 126.5312 },
      { zh: '大邱', en: 'Daegu', lat: 35.8714, lng: 128.6014 },
      { zh: '仁川', en: 'Incheon', lat: 37.4563, lng: 126.7052 },
      { zh: '庆州', en: 'Gyeongju', lat: 35.8562, lng: 129.2247 },
    ],
  },
  {
    zh: '泰国',
    en: 'Thailand',
    code: 'TH',
    region: '东南亚',
    cities: [
      { zh: '曼谷', en: 'Bangkok', lat: 13.7563, lng: 100.5018 },
      { zh: '清迈', en: 'Chiang Mai', lat: 18.7883, lng: 98.9853 },
      { zh: '普吉', en: 'Phuket', lat: 7.8804, lng: 98.3923 },
      { zh: '芭提雅', en: 'Pattaya', lat: 12.9236, lng: 100.8825 },
      { zh: '苏梅岛', en: 'Koh Samui', lat: 9.512, lng: 100.0136 },
      { zh: '甲米', en: 'Krabi', lat: 8.0863, lng: 98.9063 },
    ],
  },
  {
    zh: '越南',
    en: 'Vietnam',
    code: 'VN',
    region: '东南亚',
    cities: [
      { zh: '河内', en: 'Hanoi', lat: 21.0285, lng: 105.8542 },
      { zh: '胡志明市', en: 'Ho Chi Minh City', lat: 10.8231, lng: 106.6297 },
      { zh: '岘港', en: 'Da Nang', lat: 16.0544, lng: 108.2022 },
      { zh: '会安', en: 'Hoi An', lat: 15.8801, lng: 108.338 },
      { zh: '顺化', en: 'Hue', lat: 16.4637, lng: 107.5909 },
      { zh: '下龙湾', en: 'Ha Long Bay', lat: 20.9101, lng: 107.1839 },
    ],
  },
  {
    zh: '新加坡',
    en: 'Singapore',
    code: 'SG',
    region: '东南亚',
    cities: [
      { zh: '新加坡', en: 'Singapore', lat: 1.3521, lng: 103.8198 },
    ],
  },
  {
    zh: '马来西亚',
    en: 'Malaysia',
    code: 'MY',
    region: '东南亚',
    cities: [
      { zh: '吉隆坡', en: 'Kuala Lumpur', lat: 3.139, lng: 101.6869 },
      { zh: '槟城', en: 'Penang', lat: 5.4141, lng: 100.3288 },
      { zh: '马六甲', en: 'Malacca', lat: 2.1896, lng: 102.2501 },
      { zh: '兰卡威', en: 'Langkawi', lat: 6.3527, lng: 99.8413 },
      { zh: '亚庇', en: 'Kota Kinabalu', lat: 5.9804, lng: 116.0735 },
    ],
  },
  {
    zh: '印度尼西亚',
    en: 'Indonesia',
    code: 'ID',
    region: '东南亚',
    cities: [
      { zh: '雅加达', en: 'Jakarta', lat: -6.2088, lng: 106.8456 },
      { zh: '巴厘岛', en: 'Bali', lat: -8.3405, lng: 115.092 },
      { zh: '日惹', en: 'Yogyakarta', lat: -7.7956, lng: 110.3695 },
      { zh: '龙目岛', en: 'Lombok', lat: -8.6501, lng: 116.3240 },
    ],
  },
  {
    zh: '菲律宾',
    en: 'Philippines',
    code: 'PH',
    region: '东南亚',
    cities: [
      { zh: '马尼拉', en: 'Manila', lat: 14.5995, lng: 120.9842 },
      { zh: '长滩岛', en: 'Boracay', lat: 11.9674, lng: 121.9248 },
      { zh: '宿务', en: 'Cebu', lat: 10.3157, lng: 123.8854 },
      { zh: '巴拉望', en: 'Palawan', lat: 9.8349, lng: 118.7384 },
    ],
  },
  {
    zh: '柬埔寨',
    en: 'Cambodia',
    code: 'KH',
    region: '东南亚',
    cities: [
      { zh: '金边', en: 'Phnom Penh', lat: 11.5564, lng: 104.9282 },
      { zh: '暹粒', en: 'Siem Reap', lat: 13.3671, lng: 103.8448 },
    ],
  },
  {
    zh: '印度',
    en: 'India',
    code: 'IN',
    region: '南亚',
    cities: [
      { zh: '新德里', en: 'New Delhi', lat: 28.6139, lng: 77.209 },
      { zh: '孟买', en: 'Mumbai', lat: 19.076, lng: 72.8777 },
      { zh: '班加罗尔', en: 'Bangalore', lat: 12.9716, lng: 77.5946 },
      { zh: '阿格拉', en: 'Agra', lat: 27.1767, lng: 78.0081 },
      { zh: '斋浦尔', en: 'Jaipur', lat: 26.9124, lng: 75.7873 },
      { zh: '瓦拉纳西', en: 'Varanasi', lat: 25.3176, lng: 82.9739 },
    ],
  },
  {
    zh: '尼泊尔',
    en: 'Nepal',
    code: 'NP',
    region: '南亚',
    cities: [
      { zh: '加德满都', en: 'Kathmandu', lat: 27.7172, lng: 85.324 },
      { zh: '博卡拉', en: 'Pokhara', lat: 28.2096, lng: 83.9856 },
    ],
  },
  {
    zh: '阿联酋',
    en: 'United Arab Emirates',
    code: 'AE',
    region: '中东',
    cities: [
      { zh: '迪拜', en: 'Dubai', lat: 25.2048, lng: 55.2708 },
      { zh: '阿布扎比', en: 'Abu Dhabi', lat: 24.4539, lng: 54.3773 },
    ],
  },
  {
    zh: '土耳其',
    en: 'Turkey',
    code: 'TR',
    region: '中东',
    cities: [
      { zh: '伊斯坦布尔', en: 'Istanbul', lat: 41.0082, lng: 28.9784 },
      { zh: '卡帕多奇亚', en: 'Cappadocia', lat: 38.6431, lng: 34.8289 },
      { zh: '安塔利亚', en: 'Antalya', lat: 36.8969, lng: 30.7133 },
      { zh: '安卡拉', en: 'Ankara', lat: 39.9334, lng: 32.8597 },
    ],
  },
  {
    zh: '以色列',
    en: 'Israel',
    code: 'IL',
    region: '中东',
    cities: [
      { zh: '特拉维夫', en: 'Tel Aviv', lat: 32.0853, lng: 34.7818 },
      { zh: '耶路撒冷', en: 'Jerusalem', lat: 31.7683, lng: 35.2137 },
    ],
  },
  {
    zh: '英国',
    en: 'United Kingdom',
    code: 'GB',
    region: '欧洲',
    cities: [
      { zh: '伦敦', en: 'London', lat: 51.5074, lng: -0.1278 },
      { zh: '爱丁堡', en: 'Edinburgh', lat: 55.9533, lng: -3.1883 },
      { zh: '曼彻斯特', en: 'Manchester', lat: 53.4808, lng: -2.2426 },
      { zh: '牛津', en: 'Oxford', lat: 51.752, lng: -1.2577 },
      { zh: '剑桥', en: 'Cambridge', lat: 52.2053, lng: 0.1218 },
      { zh: '巴斯', en: 'Bath', lat: 51.3751, lng: -2.3617 },
    ],
  },
  {
    zh: '法国',
    en: 'France',
    code: 'FR',
    region: '欧洲',
    cities: [
      { zh: '巴黎', en: 'Paris', lat: 48.8566, lng: 2.3522 },
      { zh: '尼斯', en: 'Nice', lat: 43.7102, lng: 7.262 },
      { zh: '里昂', en: 'Lyon', lat: 45.764, lng: 4.8357 },
      { zh: '马赛', en: 'Marseille', lat: 43.2965, lng: 5.3698 },
      { zh: '波尔多', en: 'Bordeaux', lat: 44.8378, lng: -0.5792 },
      { zh: '戛纳', en: 'Cannes', lat: 43.5528, lng: 7.0174 },
      { zh: '斯特拉斯堡', en: 'Strasbourg', lat: 48.5734, lng: 7.7521 },
    ],
  },
  {
    zh: '意大利',
    en: 'Italy',
    code: 'IT',
    region: '欧洲',
    cities: [
      { zh: '罗马', en: 'Rome', lat: 41.9028, lng: 12.4964 },
      { zh: '米兰', en: 'Milan', lat: 45.4642, lng: 9.19 },
      { zh: '威尼斯', en: 'Venice', lat: 45.4408, lng: 12.3155 },
      { zh: '佛罗伦萨', en: 'Florence', lat: 43.7696, lng: 11.2558 },
      { zh: '那不勒斯', en: 'Naples', lat: 40.8518, lng: 14.2681 },
      { zh: '都灵', en: 'Turin', lat: 45.0703, lng: 7.6869 },
      { zh: '五渔村', en: 'Cinque Terre', lat: 44.128, lng: 9.7106 },
    ],
  },
  {
    zh: '西班牙',
    en: 'Spain',
    code: 'ES',
    region: '欧洲',
    cities: [
      { zh: '马德里', en: 'Madrid', lat: 40.4168, lng: -3.7038 },
      { zh: '巴塞罗那', en: 'Barcelona', lat: 41.3851, lng: 2.1734 },
      { zh: '塞维利亚', en: 'Seville', lat: 37.3891, lng: -5.9845 },
      { zh: '格拉纳达', en: 'Granada', lat: 37.1773, lng: -3.5986 },
      { zh: '瓦伦西亚', en: 'Valencia', lat: 39.4699, lng: -0.3763 },
      { zh: '托莱多', en: 'Toledo', lat: 39.8628, lng: -4.0273 },
    ],
  },
  {
    zh: '德国',
    en: 'Germany',
    code: 'DE',
    region: '欧洲',
    cities: [
      { zh: '柏林', en: 'Berlin', lat: 52.52, lng: 13.405 },
      { zh: '慕尼黑', en: 'Munich', lat: 48.1351, lng: 11.582 },
      { zh: '法兰克福', en: 'Frankfurt', lat: 50.1109, lng: 8.6821 },
      { zh: '汉堡', en: 'Hamburg', lat: 53.5511, lng: 9.9937 },
      { zh: '科隆', en: 'Cologne', lat: 50.9375, lng: 6.9603 },
      { zh: '海德堡', en: 'Heidelberg', lat: 49.3988, lng: 8.6724 },
    ],
  },
  {
    zh: '瑞士',
    en: 'Switzerland',
    code: 'CH',
    region: '欧洲',
    cities: [
      { zh: '苏黎世', en: 'Zurich', lat: 47.3769, lng: 8.5417 },
      { zh: '日内瓦', en: 'Geneva', lat: 46.2044, lng: 6.1432 },
      { zh: '因特拉肯', en: 'Interlaken', lat: 46.6863, lng: 7.8632 },
      { zh: '卢塞恩', en: 'Lucerne', lat: 47.0502, lng: 8.3093 },
      { zh: '采尔马特', en: 'Zermatt', lat: 46.0207, lng: 7.7491 },
    ],
  },
  {
    zh: '奥地利',
    en: 'Austria',
    code: 'AT',
    region: '欧洲',
    cities: [
      { zh: '维也纳', en: 'Vienna', lat: 48.2082, lng: 16.3738 },
      { zh: '萨尔茨堡', en: 'Salzburg', lat: 47.8095, lng: 13.055 },
      { zh: '哈尔施塔特', en: 'Hallstatt', lat: 47.5622, lng: 13.6493 },
      { zh: '因斯布鲁克', en: 'Innsbruck', lat: 47.2692, lng: 11.4041 },
    ],
  },
  {
    zh: '荷兰',
    en: 'Netherlands',
    code: 'NL',
    region: '欧洲',
    cities: [
      { zh: '阿姆斯特丹', en: 'Amsterdam', lat: 52.3676, lng: 4.9041 },
      { zh: '鹿特丹', en: 'Rotterdam', lat: 51.9244, lng: 4.4777 },
      { zh: '海牙', en: 'The Hague', lat: 52.0705, lng: 4.3007 },
      { zh: '乌得勒支', en: 'Utrecht', lat: 52.0907, lng: 5.1214 },
    ],
  },
  {
    zh: '比利时',
    en: 'Belgium',
    code: 'BE',
    region: '欧洲',
    cities: [
      { zh: '布鲁塞尔', en: 'Brussels', lat: 50.8503, lng: 4.3517 },
      { zh: '布鲁日', en: 'Bruges', lat: 51.2093, lng: 3.2247 },
      { zh: '安特卫普', en: 'Antwerp', lat: 51.2194, lng: 4.4025 },
    ],
  },
  {
    zh: '希腊',
    en: 'Greece',
    code: 'GR',
    region: '欧洲',
    cities: [
      { zh: '雅典', en: 'Athens', lat: 37.9838, lng: 23.7275 },
      { zh: '圣托里尼', en: 'Santorini', lat: 36.3932, lng: 25.4615 },
      { zh: '米克诺斯', en: 'Mykonos', lat: 37.4467, lng: 25.3289 },
      { zh: '塞萨洛尼基', en: 'Thessaloniki', lat: 40.6401, lng: 22.9444 },
    ],
  },
  {
    zh: '葡萄牙',
    en: 'Portugal',
    code: 'PT',
    region: '欧洲',
    cities: [
      { zh: '里斯本', en: 'Lisbon', lat: 38.7223, lng: -9.1393 },
      { zh: '波尔图', en: 'Porto', lat: 41.1579, lng: -8.6291 },
      { zh: '辛特拉', en: 'Sintra', lat: 38.7984, lng: -9.3878 },
    ],
  },
  {
    zh: '挪威',
    en: 'Norway',
    code: 'NO',
    region: '欧洲',
    cities: [
      { zh: '奥斯陆', en: 'Oslo', lat: 59.9139, lng: 10.7522 },
      { zh: '卑尔根', en: 'Bergen', lat: 60.3913, lng: 5.3221 },
      { zh: '特罗姆瑟', en: 'Tromsø', lat: 69.6492, lng: 18.9553 },
    ],
  },
  {
    zh: '瑞典',
    en: 'Sweden',
    code: 'SE',
    region: '欧洲',
    cities: [
      { zh: '斯德哥尔摩', en: 'Stockholm', lat: 59.3293, lng: 18.0686 },
      { zh: '哥德堡', en: 'Gothenburg', lat: 57.7089, lng: 11.9746 },
    ],
  },
  {
    zh: '芬兰',
    en: 'Finland',
    code: 'FI',
    region: '欧洲',
    cities: [
      { zh: '赫尔辛基', en: 'Helsinki', lat: 60.1699, lng: 24.9384 },
      { zh: '罗瓦涅米', en: 'Rovaniemi', lat: 66.5039, lng: 25.7294 },
    ],
  },
  {
    zh: '丹麦',
    en: 'Denmark',
    code: 'DK',
    region: '欧洲',
    cities: [
      { zh: '哥本哈根', en: 'Copenhagen', lat: 55.6761, lng: 12.5683 },
    ],
  },
  {
    zh: '冰岛',
    en: 'Iceland',
    code: 'IS',
    region: '欧洲',
    cities: [
      { zh: '雷克雅未克', en: 'Reykjavik', lat: 64.1466, lng: -21.9426 },
    ],
  },
  {
    zh: '捷克',
    en: 'Czech Republic',
    code: 'CZ',
    region: '欧洲',
    cities: [
      { zh: '布拉格', en: 'Prague', lat: 50.0755, lng: 14.4378 },
      { zh: '克鲁姆洛夫', en: 'Český Krumlov', lat: 48.8127, lng: 14.3175 },
    ],
  },
  {
    zh: '匈牙利',
    en: 'Hungary',
    code: 'HU',
    region: '欧洲',
    cities: [
      { zh: '布达佩斯', en: 'Budapest', lat: 47.4979, lng: 19.0402 },
    ],
  },
  {
    zh: '俄罗斯',
    en: 'Russia',
    code: 'RU',
    region: '欧洲',
    cities: [
      { zh: '莫斯科', en: 'Moscow', lat: 55.7558, lng: 37.6173 },
      { zh: '圣彼得堡', en: 'Saint Petersburg', lat: 59.9311, lng: 30.3609 },
    ],
  },
  {
    zh: '美国',
    en: 'United States',
    code: 'US',
    region: '北美',
    cities: [
      { zh: '纽约', en: 'New York', lat: 40.7128, lng: -74.006 },
      { zh: '洛杉矶', en: 'Los Angeles', lat: 34.0522, lng: -118.2437 },
      { zh: '旧金山', en: 'San Francisco', lat: 37.7749, lng: -122.4194 },
      { zh: '拉斯维加斯', en: 'Las Vegas', lat: 36.1699, lng: -115.1398 },
      { zh: '芝加哥', en: 'Chicago', lat: 41.8781, lng: -87.6298 },
      { zh: '华盛顿', en: 'Washington D.C.', lat: 38.9072, lng: -77.0369 },
      { zh: '波士顿', en: 'Boston', lat: 42.3601, lng: -71.0589 },
      { zh: '西雅图', en: 'Seattle', lat: 47.6062, lng: -122.3321 },
      { zh: '迈阿密', en: 'Miami', lat: 25.7617, lng: -80.1918 },
      { zh: '夏威夷', en: 'Honolulu', lat: 21.3069, lng: -157.8583 },
      { zh: '新奥尔良', en: 'New Orleans', lat: 29.9511, lng: -90.0715 },
      { zh: '奥兰多', en: 'Orlando', lat: 28.5383, lng: -81.3792 },
    ],
  },
  {
    zh: '加拿大',
    en: 'Canada',
    code: 'CA',
    region: '北美',
    cities: [
      { zh: '多伦多', en: 'Toronto', lat: 43.6532, lng: -79.3832 },
      { zh: '温哥华', en: 'Vancouver', lat: 49.2827, lng: -123.1207 },
      { zh: '蒙特利尔', en: 'Montreal', lat: 45.5017, lng: -73.5673 },
      { zh: '魁北克', en: 'Quebec City', lat: 46.8139, lng: -71.208 },
      { zh: '班夫', en: 'Banff', lat: 51.1784, lng: -115.5708 },
    ],
  },
  {
    zh: '墨西哥',
    en: 'Mexico',
    code: 'MX',
    region: '中南美',
    cities: [
      { zh: '墨西哥城', en: 'Mexico City', lat: 19.4326, lng: -99.1332 },
      { zh: '坎昆', en: 'Cancún', lat: 21.1619, lng: -86.8515 },
      { zh: '图卢姆', en: 'Tulum', lat: 20.2114, lng: -87.4654 },
    ],
  },
  {
    zh: '古巴',
    en: 'Cuba',
    code: 'CU',
    region: '中南美',
    cities: [
      { zh: '哈瓦那', en: 'Havana', lat: 23.1136, lng: -82.3666 },
    ],
  },
  {
    zh: '巴西',
    en: 'Brazil',
    code: 'BR',
    region: '中南美',
    cities: [
      { zh: '里约热内卢', en: 'Rio de Janeiro', lat: -22.9068, lng: -43.1729 },
      { zh: '圣保罗', en: 'São Paulo', lat: -23.5505, lng: -46.6333 },
      { zh: '萨尔瓦多', en: 'Salvador', lat: -12.9714, lng: -38.5014 },
    ],
  },
  {
    zh: '阿根廷',
    en: 'Argentina',
    code: 'AR',
    region: '中南美',
    cities: [
      { zh: '布宜诺斯艾利斯', en: 'Buenos Aires', lat: -34.6037, lng: -58.3816 },
      { zh: '门多萨', en: 'Mendoza', lat: -32.8908, lng: -68.8272 },
      { zh: '巴里洛切', en: 'Bariloche', lat: -41.133, lng: -71.3103 },
    ],
  },
  {
    zh: '秘鲁',
    en: 'Peru',
    code: 'PE',
    region: '中南美',
    cities: [
      { zh: '利马', en: 'Lima', lat: -12.0464, lng: -77.0428 },
      { zh: '库斯科', en: 'Cusco', lat: -13.5319, lng: -71.9675 },
      { zh: '马丘比丘', en: 'Machu Picchu', lat: -13.1631, lng: -72.545 },
    ],
  },
  {
    zh: '智利',
    en: 'Chile',
    code: 'CL',
    region: '中南美',
    cities: [
      { zh: '圣地亚哥', en: 'Santiago', lat: -33.4489, lng: -70.6693 },
      { zh: '复活节岛', en: 'Easter Island', lat: -27.1127, lng: -109.3497 },
    ],
  },
  {
    zh: '澳大利亚',
    en: 'Australia',
    code: 'AU',
    region: '大洋洲',
    cities: [
      { zh: '悉尼', en: 'Sydney', lat: -33.8688, lng: 151.2093 },
      { zh: '墨尔本', en: 'Melbourne', lat: -37.8136, lng: 144.9631 },
      { zh: '布里斯班', en: 'Brisbane', lat: -27.4698, lng: 153.0251 },
      { zh: '黄金海岸', en: 'Gold Coast', lat: -28.0167, lng: 153.4 },
      { zh: '凯恩斯', en: 'Cairns', lat: -16.9186, lng: 145.778 },
      { zh: '珀斯', en: 'Perth', lat: -31.9505, lng: 115.8605 },
      { zh: '乌鲁鲁', en: 'Uluru', lat: -25.3444, lng: 131.0369 },
    ],
  },
  {
    zh: '新西兰',
    en: 'New Zealand',
    code: 'NZ',
    region: '大洋洲',
    cities: [
      { zh: '奥克兰', en: 'Auckland', lat: -36.8485, lng: 174.7633 },
      { zh: '惠灵顿', en: 'Wellington', lat: -41.2866, lng: 174.7756 },
      { zh: '皇后镇', en: 'Queenstown', lat: -45.0312, lng: 168.6626 },
      { zh: '基督城', en: 'Christchurch', lat: -43.5321, lng: 172.6362 },
    ],
  },
  {
    zh: '埃及',
    en: 'Egypt',
    code: 'EG',
    region: '非洲',
    cities: [
      { zh: '开罗', en: 'Cairo', lat: 30.0444, lng: 31.2357 },
      { zh: '亚历山大', en: 'Alexandria', lat: 31.2001, lng: 29.9187 },
      { zh: '卢克索', en: 'Luxor', lat: 25.6872, lng: 32.6396 },
      { zh: '红海赫尔格达', en: 'Hurghada', lat: 27.2579, lng: 33.8116 },
    ],
  },
  {
    zh: '摩洛哥',
    en: 'Morocco',
    code: 'MA',
    region: '非洲',
    cities: [
      { zh: '马拉喀什', en: 'Marrakech', lat: 31.6295, lng: -7.9811 },
      { zh: '卡萨布兰卡', en: 'Casablanca', lat: 33.5731, lng: -7.5898 },
      { zh: '菲斯', en: 'Fez', lat: 34.0181, lng: -5.0078 },
      { zh: '舍夫沙万', en: 'Chefchaouen', lat: 35.1688, lng: -5.2636 },
    ],
  },
  {
    zh: '南非',
    en: 'South Africa',
    code: 'ZA',
    region: '非洲',
    cities: [
      { zh: '开普敦', en: 'Cape Town', lat: -33.9249, lng: 18.4241 },
      { zh: '约翰内斯堡', en: 'Johannesburg', lat: -26.2041, lng: 28.0473 },
    ],
  },
  {
    zh: '肯尼亚',
    en: 'Kenya',
    code: 'KE',
    region: '非洲',
    cities: [
      { zh: '内罗毕', en: 'Nairobi', lat: -1.2921, lng: 36.8219 },
      { zh: '蒙巴萨', en: 'Mombasa', lat: -4.0435, lng: 39.6682 },
    ],
  },
];

/**
 * 国家 code 到 emoji 国旗：把两个 ASCII 字母转成 Regional Indicator Symbols。
 * 少数浏览器（如 Windows 原生）可能只显示字母，不影响可用性。
 */
export function codeToFlag(code: string): string {
  if (code.length !== 2) return '';
  const A = 0x1f1e6;
  const a = 'A'.charCodeAt(0);
  const first = code.charCodeAt(0) - a + A;
  const second = code.charCodeAt(1) - a + A;
  return String.fromCodePoint(first, second);
}

export interface Suggestion {
  country: CountryEntry;
  city: CityEntry;
}

/**
 * 基于关键字对所有 "国家 + 城市" 组合做模糊匹配并按相关度打分。
 * 匹配范围涵盖中英文城市名、国家名，以及首字母缩写。
 */
export function searchLocations(keyword: string, limit = 30): Suggestion[] {
  const kw = keyword.trim().toLowerCase();
  const out: Array<Suggestion & { score: number }> = [];
  for (const c of COUNTRIES) {
    for (const city of c.cities) {
      const haystack = [c.zh, c.en, city.zh, city.en].map((x) => x.toLowerCase());
      let score = 0;
      if (!kw) {
        score = 1;
      } else {
        for (const h of haystack) {
          if (h === kw) score = Math.max(score, 100);
          else if (h.startsWith(kw)) score = Math.max(score, 60);
          else if (h.includes(kw)) score = Math.max(score, 30);
        }
      }
      if (score > 0) out.push({ country: c, city, score });
    }
  }
  out.sort((a, b) => b.score - a.score);
  return out.slice(0, limit).map(({ country, city }) => ({ country, city }));
}

/**
 * 汇总所有城市名字（去重），作为 <datalist> 选项，
 * 让 MarkerDetail 中的 country/city 文本框能有联想提示。
 */
export function allCityNames(): string[] {
  const set = new Set<string>();
  for (const c of COUNTRIES) for (const city of c.cities) set.add(city.zh);
  return Array.from(set).sort();
}

export function allCountryNames(): string[] {
  return COUNTRIES.map((c) => c.zh);
}

/**
 * 根据中文名反查（城市 / 国家），用于自动推断缺失的国家。
 */
export function findByCityZh(cityZh: string): Suggestion | null {
  const needle = cityZh.trim();
  if (!needle) return null;
  for (const c of COUNTRIES) {
    const city = c.cities.find((x) => x.zh === needle);
    if (city) return { country: c, city };
  }
  return null;
}
