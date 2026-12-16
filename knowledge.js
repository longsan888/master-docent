'use strict';
// Built-in exhibit knowledge base. Each entry: keywords to match (zh + en),
// and a master-docent style story in Chinese and English.
const ENTRIES = [
  {
    id: 'terracotta',
    nameZh: '兵马俑',
    nameEn: 'Terracotta Army',
    keywords: ['兵马俑', '秦始皇', 'terracotta', 'qin shi huang', 'warriors'],
    zh: '好眼光，先看兵马俑。1974 年临潼的农民打井时一锄头下去，挖出了两千多年前的地下军团——秦始皇的陪葬坑。八千多个陶俑，个个真人大小，面孔、发式、鞋底纹路都不重样，工匠还在俑身上刻了自己的名字，像签了军令状。您凑近看将军俑的铠甲鱼鳞片，一片一片都是手工捏的。记住一个细节：俑刚出土时是彩色的，紫色裤子、粉色脸，接触空气几分钟就氧化褪色了——所以我们今天看到的"灰"，其实是褪了色的盛装。想听一号坑的布阵讲究，还是铜车马？回我关键词就行。',
    en: "Excellent first stop: the Terracotta Army. In 1974, farmers digging a well near Lintong struck a buried legion — the funerary pits of Qin Shi Huang, China's first emperor. Over 8,000 life-size clay soldiers, each with a unique face, hairstyle and even shoe-tread pattern; craftsmen carved their own names into the figures, like signing a military pledge. Look closely at a general's armor: every scale was shaped by hand. One detail to remember — the warriors were originally painted in bright colors, purple trousers and pink faces, but the pigments oxidize within minutes of exposure. The grey you see today is faded ceremonial dress. Want the battle formation of Pit 1, or the bronze chariots? Just text me a keyword.",
  },
  {
    id: 'shaanxi-museum',
    nameZh: '陕西历史博物馆',
    nameEn: 'Shaanxi History Museum',
    keywords: ['陕西历史博物馆', '陕历博', 'shaanxi history museum', 'shaanxi museum'],
    zh: '陕历博是行家才懂的地方，馆藏 37 万件，十八件国宝级文物禁止出境。镇馆之宝里我最爱讲镶金兽首玛瑙杯——唐代的，玛瑙天然纹理顺着兽头走，工匠是"顺着石头的意思"雕的，这叫因材施艺。再看鎏金银竹节熏炉，炉盖上九条龙，底座透雕蟠龙，汉武帝家的香薰。提醒一句：免费票要提前在公众号预约，旺季秒没；进馆先冲三楼唐代壁画珍品馆，那是别处看不到的。想听哪件？回我"玛瑙杯"或"壁画"。',
    en: "The Shaanxi History Museum is a connoisseur's museum: 370,000 artifacts, including 18 national treasures banned from leaving China. My favorite is the agate cup with a gold-mounted beast head from the Tang dynasty — the carver followed the stone's natural veining, letting the material dictate the design. Then there's the gilt-silver incense burner with nine dragons on its lid, once perfuming Emperor Wu of Han's palace. Practical tip: free tickets must be booked ahead on the official WeChat account and vanish in seconds in peak season. Head to the Tang tomb-mural gallery on the third floor first — you won't see those anywhere else. Text 'agate cup' or 'murals' to hear more.",
  },
  {
    id: 'city-wall',
    nameZh: '西安城墙',
    nameEn: "Xi'an City Wall",
    keywords: ['城墙', '西安城墙', 'city wall', '永宁门'],
    zh: '西安城墙是明代的，1370 年朱元璋下令扩建，13.74 公里一圈，保存最完整的古代城垣。老讲解员有个诀窍：从永宁门（南门）上，往东走，夕阳时回头看，城楼的影子落在护城河里，那是西安最出片的一刻。墙砖上刻着烧砖工匠和监造官的名字，出了问题追责到人——六百多年前的质量追溯。骑自行车绕一圈约 100 分钟，租车在城门楼下。想听瓮城怎么打仗，还是城墙的排水系统？',
    en: "Xi'an's City Wall is Ming dynasty, expanded in 1370 under the Hongwu Emperor — 13.74 km around, the best-preserved ancient city wall in China. An old docent's trick: enter at Yongning Gate (the south gate), walk east, and look back at sunset when the gate tower reflects in the moat. Bricks are stamped with the names of the kiln workers and supervising officials — quality accountability from 600 years ago. Cycling the full loop takes about 100 minutes; rentals are under the gate towers. Shall I tell you how the barbican (wengcheng) trapped attackers, or how the drainage system still works?",
  },
  {
    id: 'big-wild-goose-pagoda',
    nameZh: '大雁塔',
    nameEn: 'Giant Wild Goose Pagoda',
    keywords: ['大雁塔', '玄奘', 'wild goose pagoda', 'xuanzang', '大慈恩寺'],
    zh: '大雁塔是玄奘法师"亲自监工"的。652 年，他从印度取经回来十七年，怕经书毁于水火，上表唐高宗建塔藏经。最初五层，武则天时期加到十层，后来地震震成今天的七层，64.5 米。塔身微微倾斜——一千多年沉降了约一米，专家说还在以每年毫米级回正。塔下大慈恩寺的玄奘铜像，背着经箧、拄着杖，就是《西游记》唐僧的原型本尊。登塔要另买票，楼梯陡，膝盖不好的在下面看喷泉也很好。',
    en: "The Giant Wild Goose Pagoda was supervised by the monk Xuanzang himself. In 652, seventeen years after returning from India with scriptures, he petitioned the emperor to build a pagoda to protect them from fire and flood. It began at five stories, grew to ten under Empress Wu, and earthquakes settled it to today's seven stories, 64.5 meters. The tower leans slightly — about a meter of subsidence over 1,300 years, now slowly correcting by millimeters a year. The bronze Xuanzang statue below, scripture pack on his back, is the real-life original of the Tang Monk in Journey to the West. Climbing costs extra and the stairs are steep; the fountain show below is a fine alternative.",
  },
  {
    id: 'abacus',
    nameZh: '算盘',
    nameEn: 'Abacus (Suanpan)',
    keywords: ['算盘', 'abacus', 'suanpan'],
    zh: '问到算盘，您算问着了——这可是中国人的"手摇计算机"。一颗上珠当五，一颗下珠当一，口诀"三下五除二""二一添作五"，老账房先生拨珠子的速度不输计算器。1964 年中国第一颗原子弹的数据，有一部分就是科研人员用算盘复核的。2013 年，珠算被列入联合国教科文组织人类非物质文化遗产。博物馆里那把明代算盘，框是红木、珠是牛骨，包浆温润——那是几代账房先生手指磨出来的光。',
    en: "The abacus — China's hand-cranked computer. Each upper bead counts five, each lower bead one, worked by rhymed mnemonics that old accountants rattled off faster than a calculator. Remarkably, some calculations for China's first atomic bomb in 1964 were cross-checked on abacuses. In 2013, Chinese abacus calculation (zhusuan) joined UNESCO's Intangible Cultural Heritage list. The Ming-dynasty abacus in the museum — rosewood frame, ox-bone beads — carries a warm patina polished by generations of accountants' fingers.",
  },
  {
    id: 'bronze-chariot',
    nameZh: '铜车马',
    nameEn: 'Bronze Chariots',
    keywords: ['铜车马', 'bronze chariot', 'chariots'],
    zh: '铜车马是秦始皇陵的"车队"，1980 年在封土西侧出土，一共两乘，半真大小，青铜铸造，金银装饰。最绝的是伞盖：伞柄能拆卸、伞盖能开合，机关做得比现代雨伞还精巧；车窗是青铜丝编的"纱窗"，透气又遮阳。修复专家花了八年才把三千多块碎片拼回去。一号车是"立车"，武士驾车；二号车是"安车"，皇帝的卧铺包厢。看的时候数一数马的牙齿——连马龄都做出来了。',
    en: "The bronze chariots are Qin Shi Huang's imperial convoy, unearthed in 1980 west of the burial mound: two half-scale bronze carriages with gold and silver fittings. The canopy is the marvel — detachable handle, opening-and-closing mechanism finer than a modern umbrella — and the windows are woven bronze mesh, ventilated yet shaded. Restorers spent eight years reassembling over 3,000 fragments. Chariot No.1 is the standing war chariot; No.2 is the emperor's 'sleeper cabin'. Count the horses' teeth when you look — even their age was cast in.",
  },
  {
    id: 'bell-drum-towers',
    nameZh: '钟楼鼓楼',
    nameEn: 'Bell and Drum Towers',
    keywords: ['钟楼', '鼓楼', 'bell tower', 'drum tower'],
    zh: '钟楼鼓楼是西安的心脏，晨钟暮鼓就是从这儿来的。钟楼建于 1384 年，原来在广济街口，1582 年整体平移到了今天的位置——古代的"建筑搬家"，一砖一瓦编号拆了重拼。鼓楼比钟楼还早四年，楼上那面大鼓是仿制的，原鼓据说牛皮面、声传十里。两楼相距约 200 米，登钟楼看四条大街在脚下十字展开，西安的棋盘格局一目了然。傍晚亮灯时最美。',
    en: "The Bell and Drum Towers are Xi'an's heart — 'morning bell, evening drum' was the city's clock. The Bell Tower (1384) originally stood elsewhere; in 1582 it was dismantled brick by numbered brick and rebuilt on this spot, an ancient building relocation. The Drum Tower is four years older; its great drum is a replica of one said to be heard ten li away. From the Bell Tower, Xi'an's four great avenues spread in a cross below you — the chessboard city plan at a glance. Come at dusk when the lights come on.",
  },
  {
    id: 'tang-paradise',
    nameZh: '大唐芙蓉园',
    nameEn: 'Tang Paradise',
    keywords: ['大唐芙蓉园', '芙蓉园', 'tang paradise', 'furong'],
    zh: '大唐芙蓉园是仿唐皇家园林，建在唐代芙蓉园的遗址上——当年杨贵妃和唐玄宗常来游玩，曲江流饮、杏园探花都在这一带。紫云楼是园子的制高点，登楼看湖面，晚上水幕电影《大唐追梦》把盛唐演给你看。老实说它是新建的仿古园林，但夜景和演出确实对得起票价，适合晚上来，白天留给真古迹。',
    en: "Tang Paradise is a Tang-style imperial garden rebuilt on the site of the original Furong Garden, where Emperor Xuanzong and Yang Guifei once feasted by the Qujiang Pool. Ziyun Tower is the high point; at night the water-screen show 'Dream of Tang' performs the dynasty's glory on the lake. Honestly, it's a modern reconstruction — but the night views and shows earn the ticket. Come in the evening, and save your daylight for genuine antiquities.",
  },
  {
    id: 'shaanxi-noodles',
    nameZh: '陕西面食',
    nameEn: 'Shaanxi Noodles',
    keywords: ['面', 'biang', '油泼面', '肉夹馍', 'noodles', 'food', '吃'],
    zh: '逛累了说吃的。陕西人对面的讲究，写在那个全中国最复杂的字里——biang，一字五十七画，口诀"一点飞上天，黄河两边弯"。油泼面要趁热，辣子面浇上滚油，滋啦一声，香气冲鼻子；肉夹馍认准腊汁肉，馍要"铁圈虎背菊花心"。回民街热闹但贵，本地人更爱洒金桥。吃完面，记得来瓶冰峰汽水，西安人的"快乐水"。',
    en: "Time for food. Shaanxi's noodle obsession lives in China's most complex character — biang, 57 strokes with its own rhymed recipe for writing it. Oil-splashed noodles must be eaten hot: chili flakes hit with smoking oil, sizzling and fragrant. For roujiamo (the original 'Chinese burger'), look for wax-juice pork in a bun with a crisp ringed crust. Muslim Quarter is lively but pricey; locals prefer Sajinqiao. Wash it down with Bingfeng soda, Xi'an's own cola.",
  },
  {
    id: 'silk-road',
    nameZh: '丝绸之路',
    nameEn: 'Silk Road',
    keywords: ['丝绸之路', 'silk road', '张骞', 'zhang qian'],
    zh: '西安是丝绸之路的起点。公元前 138 年，张骞从长安出发，十三年后才回来，带回了西域的地图、葡萄和苜蓿。何家村窖藏出土的唐代金银器里，有拜占庭金币、波斯风格的银瓶——一千多年前的长安，胡商云集，西市里能听到十几种语言。陕历博的"丝路"展线值得慢慢走，每一件器物都是一张跨越大陆的船票。',
    en: "Xi'an is where the Silk Road begins. In 138 BC Zhang Qian set out from Chang'an and returned thirteen years later with maps of the Western Regions, grapes and alfalfa. The Hejiacun hoard of Tang gold and silver contains Byzantine coins and Persian-style ewers — in Tang Chang'an you could hear a dozen languages in the West Market. The museum's Silk Road gallery rewards slow walking: every object is a ticket across a continent.",
  },
];

// Follow-ups the main stories explicitly invite ("回我玛瑙杯或壁画" etc.).
// Searched before ENTRIES so a specific follow-up beats its parent exhibit.
const FOLLOWUPS = [
  {
    id: 'pit-1-formation',
    keywords: ['一号坑', '布阵', 'pit 1', 'battle formation', 'formation'],
    zh: '一号坑是三个坑里最大的，东西约 230 米、南北约 62 米，估计埋着六千多个陶俑和陶马。布阵完全按真实军阵：最前面三排是先锋，弓弩手轻装上阵；中间是主力，步兵、战车相间；两侧和队尾有侧卫、后卫压阵。您站在坑边往东看，俑全部面朝东方——秦国当年就是从西向东统一六国的，军阵的方向本身就是一句宣言。坑顶原本有木梁棚盖，火烧之后塌了，所以今天看到的俑很多是碎片拼回去的，修复师拼一件要几个月。',
    en: "Pit 1 is the largest of the three — about 230 meters long and 62 meters wide, holding an estimated 6,000-plus warriors and horses. The layout is a real battle formation: three rows of lightly armed archers as the vanguard, the main body of infantry and chariots in the middle, and flank and rear guards closing the ranks. Stand at the edge and notice every figure faces east — Qin conquered the other six states marching eastward, so the formation itself is a declaration. The pit was once roofed with timber; fire brought it down, which is why so many figures you see are fragments reassembled over months of restoration work.",
  },
  {
    id: 'agate-cup',
    keywords: ['玛瑙杯', 'agate cup'],
    zh: '镶金兽首玛瑙杯，唐代的，1970 年在西安何家村窖藏出土。杯身是一整块玛瑙，红、白、褐的天然纹理顺着兽头走，工匠没跟石头较劲，而是"顺着石头的意思"雕——兽头嘴里还衔着一只小金杯，杯口镶金。这件东西为什么重要？它的造型带着明显的中亚、波斯风格，说明一千多年前的长安工匠，早就把外来样式和本土手艺揉在一起了。它是禁止出境展览的国宝级文物，想看真品只能来陕历博。',
    en: "The agate cup with a gold-mounted beast head is Tang dynasty, unearthed in 1970 from the Hejiacun hoard in Xi'an. The body is a single piece of agate whose red, white and brown veining flows with the beast's head — the carver worked with the stone, not against it, and the beast holds a small gold cup in its mouth. Why it matters: its shape carries clear Central Asian and Persian influence, proof that Tang Chang'an craftsmen were already fusing foreign forms with local technique over a thousand years ago. It is a national treasure banned from exhibition abroad, so the Shaanxi History Museum is the only place to see the original.",
  },
  {
    id: 'tang-murals',
    keywords: ['壁画', 'murals', 'mural'],
    zh: '陕历博的唐代壁画珍品馆，藏的是从唐代贵族墓里整幅揭取下来的墓室壁画——打马球、狩猎、迎宾、宫女，画的全是盛唐人的日常生活。最有名的是章怀太子墓的《马球图》和《客使图》：前者二十多匹马狂奔击球，动感十足；后者画了外国使节朝见的场面，衣纹线条被称作"吴带当风"。这些壁画怕光怕潮，展厅常年恒温恒湿、灯光压得很暗，所以看着有点暗——那是在保护它们。',
    en: "The Tang mural gallery at the Shaanxi History Museum holds tomb murals lifted whole from Tang aristocratic tombs — polo matches, hunts, welcoming ceremonies and palace ladies, everyday life in the empire's golden age. The most famous are the Polo Game and the Foreign Envoys from Prince Zhanghuai's tomb: over twenty horses at full gallop in one, visiting diplomats in the other, their drapery lines praised as 'robes flowing like wind'. The murals fear light and damp, so the gallery is kept dim and climate-controlled — the darkness is protection, not neglect.",
  },
  {
    id: 'wengcheng',
    keywords: ['瓮城', 'barbican'],
    zh: '瓮城就是城门外加的那道半圆形小城，名字取"瓮中捉鳖"。打法是这样的：敌人攻破外门冲进来，发现面前还有一道内门，两侧城墙上弓箭手、滚木礌石一起招呼，进退都堵在瓮里。西安城墙的永宁门瓮城保存得很完整，您进门时走的那段"回"字形通道就是它。古代没有火器时，这就是城门最硬的一道保险。',
    en: "The wengcheng, or barbican, is the semicircular enclosure outside a city gate — its name evokes catching a turtle in a jar. Attackers who broke through the outer gate found a second inner gate ahead and archers, rolling logs and stones raining from the walls on both sides, trapped in the jar. The barbican at Yongning Gate is beautifully preserved; that zigzag passage you walk through on entry is exactly it. Before firearms, this was a gate's hardest insurance policy.",
  },
  {
    id: 'city-wall-drainage',
    keywords: ['排水', 'drainage'],
    zh: '城墙的排水是明代工程师的得意之作。墙顶不是平的，中间高、两边低，雨水顺着坡面流进排水槽，再从墙身上的排水孔排出，孔口还伸出石槽，把水甩离墙面，免得泡坏夯土。墙体本身是夯土芯、外包青砖，顶面铺砖防渗。六百多年了，这套系统还在工作——下雨天去看，排水孔真的在哗哗流水。',
    en: "The wall's drainage is a Ming engineering pride. The top is not flat but crowned — higher in the middle, sloping to both sides — so rain runs into channels and out through drain holes in the wall face, each fitted with a stone spout that throws water clear of the rammed-earth core. The core itself is wrapped in blue brick and paved on top against seepage. Six centuries on, the system still works: visit on a rainy day and the spouts are genuinely pouring.",
  },
];

const MENU_ZH = [
  '您好，我是大师讲解员。发我一个展品或景点名，我给您讲它的故事。',
  '可以问：兵马俑 / 陕西历史博物馆 / 西安城墙 / 大雁塔 / 算盘 / 铜车马 / 钟楼鼓楼 / 大唐芙蓉园 / 丝绸之路 / 陕西面食',
  '也可以直接用英文问，I speak English too.',
].join('\n');

const MENU_EN = [
  "Hello, I'm your master docent. Text me the name of an exhibit or site and I'll tell you its story.",
  'Try: Terracotta Army / Shaanxi History Museum / City Wall / Wild Goose Pagoda / Abacus / Bronze Chariots / Bell Tower / Tang Paradise / Silk Road / Noodles',
  '也可以用中文问，我都听得懂。',
].join('\n');

function detectLang(text) {
  return /[\u4e00-\u9fff]/.test(text || '') ? 'zh' : 'en';
}

function findEntry(text) {
  const t = (text || '').toLowerCase();
  let best = null;
  let bestLen = 0;
  for (const e of [...FOLLOWUPS, ...ENTRIES]) {
    for (const k of e.keywords) {
      if (t.includes(k.toLowerCase()) && k.length > bestLen) {
        best = e;
        bestLen = k.length;
      }
    }
  }
  return best;
}

function ruleReply(text) {
  const lang = detectLang(text);
  const t = (text || '').trim().toLowerCase();
  if (!t || ['activate', 'hi', 'hello', 'hey', '你好', '您好', 'menu', '菜单', 'help', '帮助', 'start'].includes(t)) {
    return lang === 'zh' ? MENU_ZH : MENU_EN;
  }
  const entry = findEntry(text);
  if (entry) return lang === 'zh' ? entry.zh : entry.en;
  return lang === 'zh'
    ? '这个问题问得好，不过我的展厅里暂时没有这一件。您可以问我：兵马俑、陕西历史博物馆、西安城墙、大雁塔、算盘、铜车马、钟楼鼓楼、大唐芙蓉园、丝绸之路，或者发"菜单"看全部。'
    : "Good question — that piece isn't in my gallery yet. Ask me about: Terracotta Army, Shaanxi History Museum, City Wall, Wild Goose Pagoda, Abacus, Bronze Chariots, Bell Tower, Tang Paradise, Silk Road — or text 'menu' for the full list.";
}

module.exports = { ENTRIES, FOLLOWUPS, MENU_ZH, MENU_EN, detectLang, findEntry, ruleReply };
