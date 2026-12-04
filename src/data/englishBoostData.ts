import type {
  GrammarLesson,
  WritingUpgradeItem,
  AdvancedPatternItem,
  WritingGenreTemplate,
  EmotionPackItem,
} from '../types';

/**
 * 英语零基础急救 -> 高考 211 提分全套数据
 * 面向“自认语法不如小学 4~5 年级”的高中生，用大白话打通底层语法骨架 + 高级表达 + 高考高分句式 + 应用文模板 + 读后续写情绪链
 */

export const GRAMMAR_LESSONS: GrammarLesson[] = [
  // ===================== Lv0 =====================
  {
    id: 'gr-00',
    level: 0,
    levelBadge: 'Lv0 · 零基础急救',
    title: '词性大白话急救 + a/an/the、in/on/at、be动词 vs 助动词',
    plainIntro:
      '别被“语法”两个字吓跑！英语世界其实就像搭乐高，核心零件就那几种：给万物起名的叫名词，代表动作的叫动词，给名词“化妆”的叫形容词，给动作“加特效”的叫副词。先把这几个零件和小学最爱混的 a/an/the、in/on/at、is/am/are vs do/does/did 彻底分家，3 分钟就能甩掉“小学生级报错”！',
    formulaTable: [
      {
        label: '名词(n.) & 代词(pron.)',
        rule: '人或事物的“名字”及替身（he/it/they），专门站在句子的主角（主语）或对象（宾语）位置',
        example: 'Students love music. / She bought a dictionary.',
      },
      {
        label: '动词(v.)',
        rule: '句子的“发动机”，表示动作或状态；一个英语句子绝对不能没有主发动机（谓语动词）',
        example: 'He runs fast. / Wuhan is a vibrant city.',
      },
      {
        label: '形容词(adj.) vs 副词(adv.)',
        rule: '形容词专给名词“化妆”（红苹果、好人）；副词（常带 -ly）专给动词、形容词或整句“加特效”（跑得快、非常红）',
        example: 'a careful girl (形修名) / listen carefully (副修动)',
      },
      {
        label: '冠词 a / an / the',
        rule: 'a/an = “某一个”，只看后面词的“读音”是否元音音素开头（不看字母拼写）；the = “特指那一个”',
        example: 'an hour / an honest boy / a university / the sun',
      },
      {
        label: '介词 in / on / at',
        rule: '从大到小排队：in 管年月季节大地方，on 管具体某一天和物体表面，at 管精准时刻和小地点',
        example: 'in 2026 / in Wuhan -> on Monday / on May 1st -> at 7:00 / at the gate',
      },
      {
        label: 'be(is/am/are) vs 助动词(do/does/did)',
        rule: '句中没实义动作（表“是/在/很……”）用 be；句中已有实义动词（like/go/study），变否定或疑问必须请 do/does/did 帮忙，且后面动词必须打回原形！',
        example: 'I am happy. / Do you like math? / She does not watch TV.',
      },
    ],
    commonErrors: [
      {
        wrong: 'I am like playing basketball.',
        right: 'I like playing basketball.',
        why: 'am 和 like 两个动词直接撞车！句中已经有了实义动词 like，绝不能顺手乱加 am/is/are。',
      },
      {
        wrong: 'He is an university student and arrived in Monday.',
        right: 'He is a university student and arrived on Monday.',
        why: 'university 首音是辅音 /ju:/ 所以用 a；具体到星期几（或某天早中晚）一律用 on，不用 in。',
      },
      {
        wrong: 'Does she likes apples? / I no like coffee.',
        right: 'Does she like apples? / I do not like coffee.',
        why: 'does 是“照妖镜”，后面动词必须现原形 like；实义动词变否定不能直接加 no，必须借用 do/does/did + not。',
      },
    ],
    mnemonic:
      '名做主宾动做心，形修名词副修动；a/an看音不看字，in大on天at点；be后不接动词原，do/does后面现原形！',
    miniQuiz: [
      {
        id: 'gq-00-1',
        prompt: 'My brother is ______ honest boy, and he was born ______ a rainy morning in May.',
        options: [
          { key: 'A', text: 'a; in' },
          { key: 'B', text: 'an; on' },
          { key: 'C', text: 'an; in' },
          { key: 'D', text: 'the; at' },
        ],
        answer: 'B',
        chineseSkeleton:
          '【我弟弟】(主) + 【是】(系) + 【一个诚实的男孩】(表)，【他】(主) + 【出生】(谓) + 【在五月一个下雨的早晨】(状)。第1空 honest 的 h 不发音，元音音素开头用 an；第2空具体到“某一个下雨的早晨”用 on，故选 B。',
      },
      {
        id: 'gq-00-2',
        prompt: '______ your sister ______ English aloud every morning?',
        options: [
          { key: 'A', text: 'Is; reads' },
          { key: 'B', text: 'Does; reads' },
          { key: 'C', text: 'Does; read' },
          { key: 'D', text: 'Is; read' },
        ],
        answer: 'C',
        chineseSkeleton:
          '句中已有实义动词 read（读），变一般疑问句绝不用 Is，而要请助动词帮忙；主语 your sister 是第三人称单数，请出 Does，且“照妖镜”后动词打回原形 read，故选 C。',
      },
      {
        id: 'gq-00-3',
        prompt:
          'The teacher explained the grammar rule so ______ that even beginners understood it immediately.',
        options: [
          { key: 'A', text: 'patient' },
          { key: 'B', text: 'patience' },
          { key: 'C', text: 'patiently' },
          { key: 'D', text: 'impatient' },
        ],
        answer: 'C',
        chineseSkeleton:
          '【老师】(主) + 【讲解】(谓) + 【语法规则】(宾) + 【如此耐心地】(修饰动作 explained 的副词)。修饰动词必须用副词（-ly），patient 是形容词，patience 是名词，只有 patiently 是副词，故选 C。',
      },
    ],
  },

  // ===================== Lv1 =====================
  {
    id: 'gr-01',
    level: 1,
    levelBadge: 'Lv1 · 造句地基',
    title: '英语造句底层铁律：五大基本句型拆骨术',
    plainIntro:
      '哪怕高考阅读里的长难句有 40 个词，把修饰用的“肉”全刮掉后，剩下的骨头 100% 逃不出这 5 种！英语说话死守一条铁律：先亮出「谁 + 干啥/是啥 + 对谁」，再把「怎么干 + 在哪干 + 啥时候干」往后排，千万别照着中文语序逐字硬翻！',
    formulaTable: [
      {
        label: '① 主 + 谓 (S+V)',
        rule: '动作自己就能完成，后面不需要接对象（不及物动词），常带地点/时间状语',
        example: 'Birds fly. / The sun rises in the east.',
      },
      {
        label: '② 主 + 谓 + 宾 (S+V+O)',
        rule: '动作必须落到某个具体对象头上（及物动词），“谁干了什么”',
        example: 'I love Wuhan. / She finished her homework.',
      },
      {
        label: '③ 主 + 系 + 表 (S+V+P)',
        rule: '系动词相当于数学等号“=”，说明主语“是什么/怎么样”。常见系动词：be / look / sound / smell / taste / feel / become / remain',
        example: 'The soup tastes delicious. / He became a teacher.',
      },
      {
        label: '④ 主 + 谓 + 间宾 + 直宾 (S+V+IO+DO)',
        rule: '“给某人某物”双宾语结构：先人后物，人和物彼此独立不是同一件事',
        example: 'My mom gave me a watch. (= gave a watch to me)',
      },
      {
        label: '⑤ 主 + 谓 + 宾 + 宾补 (S+V+O+C)',
        rule: '宾语和后面成分之间如果加个 is 能读顺，后面那个词就是“宾语补足语”，说明宾语变成啥状态',
        example: 'We made him monitor. (he is monitor) / Music keeps me calm.',
      },
    ],
    commonErrors: [
      {
        wrong: 'I very like this English song.',
        right: 'I like this English song very much.',
        why: '中式逐字翻译大坑！very 只能修饰形容词或副词，不能直接修饰动词；表示“非常喜欢”要把 very much 放到宾语后面。',
      },
      {
        wrong: 'He yesterday at home watched a movie.',
        right: 'He watched a movie at home yesterday.',
        why: '中文爱把时间地点放前头，英语必须先把主干“He watched a movie”说完，再按“地点 -> 时间”从小到大往后放。',
      },
      {
        wrong: 'The flowers smell sweetly.',
        right: 'The flowers smell sweet.',
        why: 'smell 在这里是感官系动词“闻起来是……”，构成主系表结构，后面必须接形容词 sweet 作表语，不能用副词 sweetly！',
      },
    ],
    mnemonic:
      '主谓宾先站稳，地时状语靠后站；感官系动像等号，后接形词别加ly；宾补中间加is，读得顺口就分清！',
    miniQuiz: [
      {
        id: 'gq-01-1',
        prompt:
          'The newly baked bread in the kitchen smells so ______ that everyone feels hungry.',
        options: [
          { key: 'A', text: 'wonderful' },
          { key: 'B', text: 'wonderfully' },
          { key: 'C', text: 'deliciously' },
          { key: 'D', text: 'nicely' },
        ],
        answer: 'A',
        chineseSkeleton:
          '【面包】(主) + 【闻起来是】(感官系动词 smells) + 【极好的】(表语)。主系表结构里，系动词后必须接形容词作表语，B/C/D 全是副词，只有 A 是形容词，故选 A。',
      },
      {
        id: 'gq-01-2',
        prompt: 'Which sentence follows the correct English word order?',
        options: [
          { key: 'A', text: 'I every day at school study English hard.' },
          { key: 'B', text: 'I study English hard at school every day.' },
          { key: 'C', text: 'I very like studying English at school.' },
          { key: 'D', text: 'I at school study hard English every day.' },
        ],
        answer: 'B',
        chineseSkeleton:
          '英语语序铁律是【主语 I】+【谓语 study】+【宾语 English】+【方式状语 hard】+【地点状语 at school】+【时间状语 every day】。只有 B 完全符合“先主干、后方式地点时间”，故选 B。',
      },
      {
        id: 'gq-01-3',
        prompt:
          'In the sentence "The warm encouragement made the shy girl confident", what is the grammatical role of "confident"?',
        options: [
          { key: 'A', text: '直接宾语 (DO)' },
          { key: 'B', text: '定语 (Attribute)' },
          { key: 'C', text: '宾语补足语 (OC)' },
          { key: 'D', text: '时间状语 (Adverbial)' },
        ],
        answer: 'C',
        chineseSkeleton:
          '【温暖的鼓励】(主) + 【使得】(谓 made) + 【害羞的女孩】(宾) + 【自信】(宾补)。用检验口诀在宾语和 confident 中间加 is：the shy girl is confident 完全成立，说明 confident 是宾语补足语，故选 C。',
      },
    ],
  },

  // ===================== Lv2 =====================
  {
    id: 'gr-02',
    level: 2,
    levelBadge: 'Lv2 · 动词时态',
    title: '动词的“时间衣服”：8 大核心时态时间轴一眼通',
    plainIntro:
      '中文不管昨天吃、现在吃还是明天吃，“吃”字都长一个样；可英语超级较真——动作在过去、现在还是将来，是正在干还是已经干完，动词都得换一套对应的“衣服”（变形）！记住“时间点 + 动作状态”两把尺子，高考 8 大高频时态一眼锁定。',
    formulaTable: [
      {
        label: '一般现在 / 一般过去',
        rule: '经常习惯、客观真理用一般现在（do/does）；过去某刻发生且结束了用一般过去（did）',
        example: 'She gets up at 6 every day. / He visited Wuhan in 2024.',
      },
      {
        label: '一般将来',
        rule: '将来要发生的事：will + 动词原形 / be going to + 动词原形（标志：tomorrow / next week / in three days）',
        example: 'We will take a mock exam next Monday.',
      },
      {
        label: '现在进行',
        rule: '此时此刻或现阶段正在进行：am/is/are + doing（标志：now / Look! / Listen! / at the moment）',
        example: 'Look! The students are discussing the math problem.',
      },
      {
        label: '过去进行',
        rule: '过去某一具体时刻正在干，常作故事背景：was/were + doing（标志：at 8 last night / when + 过去动作）',
        example: 'I was reading a novel when the phone rang.',
      },
      {
        label: '现在完成',
        rule: 'have/has + done：强调“从过去一直持续到现在”或“过去做的事对现在仍有影响”（标志：since / for + 时间段 / so far / already / in the past few years）',
        example: 'I have lived in Hubei for ten years. / She has already finished the paper.',
      },
      {
        label: '过去完成 & 过去将来',
        rule: '过去完成（had + done）=“过去的过去”（比另一个过去动作更早）；过去将来（would + do）=站在过去说以后',
        example: 'The bus had left before I arrived. / He promised he would help me.',
      },
    ],
    commonErrors: [
      {
        wrong: 'I have bought this bicycle for three years.',
        right: 'I have had this bicycle for three years.',
        why: 'buy（买）是一瞬间完成的动作，不能延续三年！碰到 for + 时间段 或 since，必须把瞬间动词换成延续性状态（buy -> have, die -> be dead, leave -> be away）。',
      },
      {
        wrong: 'He has gone to Beijing in 2023.',
        right: 'He went to Beijing in 2023.',
        why: 'in 2023 是铁板钉钉的过去具体时间点，必须用一般过去时 went！现在完成时绝不能和具体的过去时间词连用。',
      },
      {
        wrong: 'If it will rain tomorrow, we will stay at home.',
        right: 'If it rains tomorrow, we will stay at home.',
        why: '“主将从现”铁律！在 if / when / as soon as / until 引导的条件、时间状语从句里，用一般现在时表示将来，绝不能加 will。',
      },
    ],
    mnemonic:
      '时间标志定大框，具体过去别现完；主将从现记心间，过去之前是过完；since/for配延续，瞬间动词要替换！',
    miniQuiz: [
      {
        id: 'gq-02-1',
        prompt: 'Great changes ______ place in our hometown in the past five years.',
        options: [
          { key: 'A', text: 'took' },
          { key: 'B', text: 'have taken' },
          { key: 'C', text: 'had taken' },
          { key: 'D', text: 'will take' },
        ],
        answer: 'B',
        chineseSkeleton:
          '【巨大的变化】(主，复数) + 【已经发生】(谓) + 【在过去五年里】(状)。时间标志 in the past five years 表示“从五年前一直延续到现在”，是现在完成时铁标志，主语复数配 have taken，故选 B。',
      },
      {
        id: 'gq-02-2',
        prompt:
          'By the time we arrived at the railway station, the train ______ for ten minutes.',
        options: [
          { key: 'A', text: 'had left' },
          { key: 'B', text: 'has left' },
          { key: 'C', text: 'had been away' },
          { key: 'D', text: 'was leaving' },
        ],
        answer: 'C',
        chineseSkeleton:
          '到站 arrived 是过去，火车离开比到站更早 -> “过去的过去”用过去完成时；但后面紧跟时间段 for ten minutes，瞬间动词 leave 不能延续，必须换成延续状态 be away，合起来就是 had been away，故选 C。',
      },
      {
        id: 'gq-02-3',
        prompt:
          'If it ______ tomorrow, we will hold the class meeting in the classroom instead.',
        options: [
          { key: 'A', text: 'rains' },
          { key: 'B', text: 'will rain' },
          { key: 'C', text: 'rained' },
          { key: 'D', text: 'has rained' },
        ],
        answer: 'A',
        chineseSkeleton:
          '主句 we will hold... 是一般将来时，if 引导的条件状语从句死守“主将从现”原则，用一般现在时表将来，主语 it 第三人称单数用 rains，故选 A。',
      },
    ],
  },

  // ===================== Lv3 =====================
  {
    id: 'gr-03',
    level: 3,
    levelBadge: 'Lv3 · 被动与存在',
    title: '被动语态（be + done 一步变身）与 there be 存在句防错',
    plainIntro:
      '想表达“玻璃被打破了”“新地铁正在修建”，不想提或不知道谁干的，就把“挨打的对象”推到主语位置，动词套上万能模具 be + done（过去分词）！时态变化全交给 be 动词，done 纹丝不动。顺手再把初中拖到高中的头号病句 there have 彻底埋葬！',
    formulaTable: [
      {
        label: '一般现 / 过被动',
        rule: 'am/is/are + done（现在被……）；was/were + done（过去被……）',
        example: 'English is widely spoken. / The window was broken yesterday.',
      },
      {
        label: '将来 / 情态动词被动',
        rule: 'will be + done；can/must/should/may + be + done',
        example: 'The sports meeting will be held next week. / Rules must be obeyed.',
      },
      {
        label: '进行时 / 完成时被动',
        rule: '正在被做：am/is/are/was/were + being + done；已经被做：have/has/had + been + done',
        example: 'A new subway is being built now. / The problem has been solved.',
      },
      {
        label: '天生无被动（主动表被动）',
        rule: '不及物动词 happen / take place / break out / belong to 永远没被动；描述物本身属性（sell well / wash easily / feel soft）也用主动表被动',
        example: 'An accident happened. (绝不写 was happened) / This pen writes smoothly.',
      },
      {
        label: 'there be 存在句铁律',
        rule: '表示“某地有某物”，永远是 there + be（is/are/was/were/will be/have been），绝对禁止出现 there have！',
        example: 'There will be a lecture tonight. (绝不写 There will have)',
      },
      {
        label: 'there be 就近原则',
        rule: 'be 动词用单数还是复数，只看紧贴在它后面的第一个名词！',
        example: 'There is a pen and two notebooks on the desk.',
      },
    ],
    commonErrors: [
      {
        wrong: 'There will have an English speech contest next Friday.',
        right: 'There will be an English speech contest next Friday.',
        why: '中式英语头号重灾区！因为中文说“将有”，就错用 have；there be 句型里永远只能变 be，将来时是 there will be。',
      },
      {
        wrong: 'A serious traffic accident was happened on the bridge last night.',
        right: 'A serious traffic accident happened on the bridge last night.',
        why: 'happen / occur / take place / belong to 都是不及物动词，没有被动语态！直接用主动式 happened。',
      },
      {
        wrong: 'The new teaching building is building now.',
        right: 'The new teaching building is being built now.',
        why: '教学楼不会自己建自己！“正在被建”必须套用进行时被动模具 is being built，少了 being 或写成 building 都是大错。',
      },
    ],
    mnemonic:
      '被动铁壳 be+done，时态全靠 be 来变；happen/belong 无被动，there 后面绝无 have；就近原则看紧邻，单复数一眼判！',
    miniQuiz: [
      {
        id: 'gq-03-1',
        prompt:
          'Look! The old teaching building ______ now, and a modern library will be built here next year.',
        options: [
          { key: 'A', text: 'is pulling down' },
          { key: 'B', text: 'is being pulled down' },
          { key: 'C', text: 'was pulled down' },
          { key: 'D', text: 'has pulled down' },
        ],
        answer: 'B',
        chineseSkeleton:
          '【旧教学楼】(主) + 【正在被拆除】(谓) + 【现在】(状)。Look! 和 now 锁定现在进行时，教学楼与拆除是被动关系，直接套“进行时被动”公式 is being pulled down，故选 B。',
      },
      {
        id: 'gq-03-2',
        prompt:
          'This kind of cotton shirt ______ very soft and ______ well among high school students.',
        options: [
          { key: 'A', text: 'is felt; is sold' },
          { key: 'B', text: 'feels; sells' },
          { key: 'C', text: 'feels; is sold' },
          { key: 'D', text: 'is felt; sells' },
        ],
        answer: 'B',
        chineseSkeleton:
          '【这种棉质衬衫】(主，单数) + 【摸起来】(感官系动词 feel，无被动) + 【柔软】，而且【卖得】(sell well 表商品属性，主动表被动) + 【很好】。两空都用主动第三人称单数，故选 B。',
      },
      {
        id: 'gq-03-3',
        prompt:
          '______ a basketball match on the playground tomorrow, and there ______ a coach and ten players getting ready for it now.',
        options: [
          { key: 'A', text: 'There will have; are' },
          { key: 'B', text: 'There will be; is' },
          { key: 'C', text: 'There is going to have; is' },
          { key: 'D', text: 'There will be; are' },
        ],
        answer: 'B',
        chineseSkeleton:
          '第1空表“明天将有”，严禁 there have，先秒杀 A/C，锁定 There will be；第2空 there be 遵守就近原则，紧挨着空格的是单数 a coach，故用 is，选 B。',
      },
    ],
  },

  // ===================== Lv4 =====================
  {
    id: 'gr-04',
    level: 4,
    levelBadge: 'Lv4 · 语法填空王炸',
    title: '一句话只能有一个谓语：非谓语动词 to do / doing / done 三步秒选',
    plainIntro:
      '高考语法填空 10 道题里稳占 2~3 空的超级大 BOSS，其实底层逻辑简单到离谱：一个简单句里只能有 1 个“大老板”（谓语动词）！只要句子里已经有谓语、又没有 and/but/which 这些连词帮忙分家，多出来的动词就必须“降级打工”——穿上 to do / doing / done 三件打工马甲！',
    formulaTable: [
      {
        label: '第一步：判谓语还是非谓语',
        rule: '先扫全句找有没有已经变形的谓语动词，再看有无连词。已有谓语且无连词 -> 100% 填非谓语！',
        example: 'He sat by the desk, reading a book. (已有谓语 sat，无连词，read 降级为 reading)',
      },
      {
        label: '第二步：to do（目的 / 将来）',
        rule: '翻译成“为了……”或动作还没发生（将来）；也接在 want/decide/refuse/manage/offer/afford 后',
        example: 'To get into a 211 university, she makes a daily plan.',
      },
      {
        label: '第三步：doing（主动 / 进行）',
        rule: '动作发出者（逻辑主语）与动词是“主动”或“正在进行”关系；也接在所有介词及 enjoy/avoid/suggest/finish/mind 后',
        example: 'Hearing the good news, all the students cheered loudly.',
      },
      {
        label: '第四步：done（被动 / 完成）',
        rule: '逻辑主语与动词是“被动承受”或“已经完成”关系',
        example: 'Seen from the Yellow Crane Tower, the Yangtze River looks magnificent.',
      },
      {
        label: '高频状态词：直接用 done',
        rule: 'absorbed in / faced with / located in / dressed in / devoted to / seated / lost in 作状语时去掉 be，直接以过去分词领头',
        example: 'Faced with great pressure, he remained calm and focused.',
      },
    ],
    commonErrors: [
      {
        wrong: 'There are many students play basketball on the playground.',
        right: 'There are many students playing basketball on the playground.',
        why: '句中已经有了大老板谓语 are，绝不能再塞一个动词原形 play！学生是主动打球且正在进行，改为 playing。',
      },
      {
        wrong: 'Seeing from the top of the hill, Wuhan looks breathtaking.',
        right: 'Seen from the top of the hill, Wuhan looks breathtaking.',
        why: '找逻辑主语一定要看逗号后面真正的主语 Wuhan！武汉是“被从山顶看”，不是武汉自己长眼睛看，所以用被动 Seen。',
      },
      {
        wrong: 'I look forward to hear from you soon.',
        right: 'I look forward to hearing from you soon.',
        why: 'look forward to 里的 to 是介词，不是不定式符号！同理 be used to / pay attention to / devote...to / lead to 后面通通接 doing。',
      },
    ],
    mnemonic:
      '一山不容二谓语，无连词就非谓语；找准主语看关系：主动进行用doing，被动完成用done，目的将来to do跟！',
    miniQuiz: [
      {
        id: 'gq-04-1',
        prompt: "______ by his teacher's warm words, the boy decided to try one more time.",
        options: [
          { key: 'A', text: 'Encouraging' },
          { key: 'B', text: 'Encouraged' },
          { key: 'C', text: 'To encourage' },
          { key: 'D', text: 'Having encouraged' },
        ],
        answer: 'B',
        chineseSkeleton:
          '逗号后已有谓语 decided 且无连词 -> 判非谓语；逻辑主语是逗号后的 the boy，男孩是“被老师的话鼓舞”（且有标志词 by），被动关系直接选过去分词 Encouraged，故选 B。',
      },
      {
        id: 'gq-04-2',
        prompt: 'She sat quietly by the window, ______ the falling snow outside.',
        options: [
          { key: 'A', text: 'watched' },
          { key: 'B', text: 'watches' },
          { key: 'C', text: 'watching' },
          { key: 'D', text: 'to be watched' },
        ],
        answer: 'C',
        chineseSkeleton:
          '【她】(主) + 【安静地坐着】(唯一谓语 sat)，中间没有 and，所以 watch 必须降级为非谓语；主语 she 主动看着雪花，表伴随动作用现在分词 watching，故选 C。',
      },
      {
        id: 'gq-04-3',
        prompt: 'All of us are looking forward to ______ the Hubei Provincial Museum this weekend.',
        options: [
          { key: 'A', text: 'visit' },
          { key: 'B', text: 'visiting' },
          { key: 'C', text: 'visited' },
          { key: 'D', text: 'have visited' },
        ],
        answer: 'B',
        chineseSkeleton:
          '【我们所有人】(主) + 【正期待着】(谓 are looking forward to) + 【参观湖北省博物馆】(宾)。固定搭配 look forward to 中的 to 是介词，介词后接动词必须用动名词 doing，故选 B。',
      },
    ],
  },

  // ===================== Lv5 =====================
  {
    id: 'gr-05',
    level: 5,
    levelBadge: 'Lv5 · 定语从句',
    title: '修饰名词的尾巴：定语从句（which/that/who/whose/where/when/as）',
    plainIntro:
      '中文说“我昨天买的那本书”，修饰成分全塞在名词前；英语怕头重脚轻，先亮出名词 the book，再在后面拖一条小句子当“尾巴”来修饰它——这就是定语从句！选连词永远只做两步：① 看修饰的是人还是物；② 把名词塞回尾巴里，看从句缺不缺主语或宾语！',
    formulaTable: [
      {
        label: '关系代词 who / whom / which / that',
        rule: '从句缺主语或宾语时用！指人用 who/that（宾语可用 whom），指物用 which/that',
        example: 'The girl who/that won the prize is my deskmate.',
      },
      {
        label: '万能“谁的” whose',
        rule: '不管前面是人还是物，只要空格后紧跟名词、翻译成“……的（名词）”，一律填 whose',
        example: 'I live in a room whose window faces the East Lake.',
      },
      {
        label: '关系副词 where / when / why',
        rule: '从句主谓宾已经完整、不缺主语宾语，只缺地点/时间/原因状语（等价于 介词 + which）',
        example: 'This is the school where (= in which) we met three years ago.',
      },
      {
        label: '非限制性定从（逗号后面）',
        rule: '逗号后面死活不能用 that！指代物或前面一整件事一律用 which，指人用 who/whom',
        example: 'He passed the exam, which made his parents very proud.',
      },
      {
        label: '介词 + which / whom',
        rule: '介词提前放在连词前时，指物只用 which（绝不用 that），指人只用 whom（绝不用 who）',
        example: 'The pen with which he wrote this essay was a gift.',
      },
      {
        label: '“正如” as 引导定从',
        rule: '意为“正如……”，可放句首、句中或句尾（which 绝不能放句首），常考 as is known to all / as we expected',
        example: 'As is known to all, diligence leads to success.',
      },
    ],
    commonErrors: [
      {
        wrong: 'He was late again, that made the headteacher angry.',
        right: 'He was late again, which made the headteacher angry.',
        why: '逗号后是非限制性定语从句，铁律是“that 见逗号就死”！指代前面一整件事必须用 which。',
      },
      {
        wrong: 'This is the museum where we visited last Sunday.',
        right: 'This is the museum which/that we visited last Sunday.',
        why: '千万别看见地点名词就无脑填 where！看从句 we visited ___，及物动词 visited 后面缺宾语，缺宾语必须用关系代词 which/that。',
      },
      {
        wrong: 'The student whom won the first prize comes from Class 3.',
        right: 'The student who/that won the first prize comes from Class 3.',
        why: '从句 ___ won the first prize 缺的是主语！whom 只能作宾语，作主语必须用 who 或 that。',
      },
    ],
    mnemonic:
      '先找先行词，再看从句缺不缺：缺主缺宾用代词（which/that/who），完整不缺用副词（where/when/why）；逗号介词避开that，“谁的”永远填whose！',
    miniQuiz: [
      {
        id: 'gq-05-1',
        prompt: 'I will never forget the quiet village ______ we spent our happiest childhood.',
        options: [
          { key: 'A', text: 'which' },
          { key: 'B', text: 'that' },
          { key: 'C', text: 'where' },
          { key: 'D', text: 'whose' },
        ],
        answer: 'C',
        chineseSkeleton:
          '主干是【我永远不会忘记那个安静的村庄】。看尾巴从句：we(主) + spent(谓) + our happiest childhood(宾)，主谓宾齐全，只缺地点状语“在村庄里 (in the village)”，不缺主宾填关系副词 where，故选 C。',
      },
      {
        id: 'gq-05-2',
        prompt:
          'She won the first prize in the English speech contest, ______ made her whole family proud.',
        options: [
          { key: 'A', text: 'that' },
          { key: 'B', text: 'what' },
          { key: 'C', text: 'which' },
          { key: 'D', text: 'who' },
        ],
        answer: 'C',
        chineseSkeleton:
          '逗号前是完整主句“她赢得演讲比赛一等奖”，逗号后引导非限制性定语从句修饰前面整件事，且作 made 的主语；逗号后不用 that，what 不能引导定语从句，唯一正确是 which，故选 C。',
      },
      {
        id: 'gq-05-3',
        prompt:
          'We visited a famous museum ______ roof was shaped like a traditional folding fan.',
        options: [
          { key: 'A', text: 'which' },
          { key: 'B', text: 'that' },
          { key: 'C', text: 'where' },
          { key: 'D', text: 'whose' },
        ],
        answer: 'D',
        chineseSkeleton:
          '先行词是 museum，空格后紧跟名词 roof，合起来读作“博物馆的屋顶 (the museum\'s roof)”。无论人还是物，表“……的”一律选 whose，故选 D。',
      },
    ],
  },

  // ===================== Lv6 =====================
  {
    id: 'gr-06',
    level: 6,
    levelBadge: 'Lv6 · 名词性从句',
    title: '句子当名词用：名词性从句（that vs what vs whether/if 死磕三连）',
    plainIntro:
      '以前当主语、宾语、表语的是单个名词，现在直接把一整个小句子打包成一个“大名词块”！塞在主语位叫主语从句，塞在动词/介词后叫宾语从句，塞在 be 后叫表语从句，紧跟 fact/news 解释内容叫同位语从句。高考 90% 的题全在死磕 that、what、whether 这三兄弟！',
    formulaTable: [
      {
        label: 'that（透明打包盒）',
        rule: '从句意思和结构都完全完整、不缺任何成分，that 不充当成分也没意思（宾从中常省略，但主/表/同位语从句绝不可省）',
        example: 'That he failed the test surprised us. / The truth is that we need more practice.',
      },
      {
        label: 'what（缺啥补啥王）',
        rule: '从句缺主语、宾语或表语时必选 what，意为“……的东西/事情/样子”（等价于 the thing that）',
        example: 'What matters most is your persistence. / I didn\'t catch what you said.',
      },
      {
        label: 'whether / if（表“是否”）',
        rule: '从句结构完整，但意思缺“是否”。位于句首的主语从句、介词后、表语/同位语从句、以及 whether...or not 只能用 whether，禁填 if！',
        example: 'Whether we will hold the picnic depends on the weather.',
      },
      {
        label: '陈述语序铁律',
        rule: '所有名词性从句（含 who/when/where/why/how 引导）必须用“主语在前、动词在后”的陈述语序！',
        example: 'Could you tell me where the library is? (绝不写 where is the library)',
      },
      {
        label: '同位语从句 vs 定语从句',
        rule: 'news / fact / idea / belief / hope + that 从句：that 后成分完整且在解释名词内容 = 同位语从句（只能用 that）；缺主宾 = 定语从句（可用 which/that）',
        example: 'The news that our team won is exciting. (完整 -> 同位语从句)',
      },
    ],
    commonErrors: [
      {
        wrong: 'Could you please tell me what is your favorite subject?',
        right: 'Could you please tell me what your favorite subject is?',
        why: '宾语从句铁律：必须改成陈述语序！把主语 your favorite subject 搬到动词 is 前面。',
      },
      {
        wrong: 'If he will attend the meeting is still uncertain.',
        right: 'Whether he will attend the meeting is still uncertain.',
        why: '位于句首引导主语从句表“是否”时，绝对不能用 if，必须用 whether！',
      },
      {
        wrong: 'That you really need right now is a good night of sleep.',
        right: 'What you really need right now is a good night of sleep.',
        why: '看主语从句 you really need ___ right now，及物动词 need 后缺宾语！缺主宾表就必须用 what，不能用不充当成分的 that。',
      },
    ],
    mnemonic:
      '先看缺不缺主宾表：缺就填what不犹豫；完整不缺看语义：啥也不缺填that，表“是否”用whether，句首介后别用if，从句一律陈述序！',
    miniQuiz: [
      {
        id: 'gq-06-1',
        prompt:
          '______ impressed me most during the trip to Wuhan was the warm smile of the local people.',
        options: [
          { key: 'A', text: 'That' },
          { key: 'B', text: 'What' },
          { key: 'C', text: 'Which' },
          { key: 'D', text: 'Whether' },
        ],
        answer: 'B',
        chineseSkeleton:
          '【在武汉旅行中最打动我的事情】(主语从句) + 【是】(系 was) + 【当地人温暖的微笑】(表)。看主语从句 ___ impressed me most，明显缺主语，缺主宾表且指“……的事情”秒选 What，故选 B。',
      },
      {
        id: 'gq-06-2',
        prompt:
          'We were all thrilled to hear the news ______ our school team had won the provincial final.',
        options: [
          { key: 'A', text: 'which' },
          { key: 'B', text: 'what' },
          { key: 'C', text: 'that' },
          { key: 'D', text: 'where' },
        ],
        answer: 'C',
        chineseSkeleton:
          '空格后的从句 our school team(主) + had won(谓) + the provincial final(宾) 结构完全完整，是在解释 the news 的具体内容 -> 同位语从句！不缺成分且无语义，只能填 that，故选 C。',
      },
      {
        id: 'gq-06-3',
        prompt:
          'Whether we can go hiking depends on ______ the weather clears up tomorrow morning.',
        options: [
          { key: 'A', text: 'if' },
          { key: 'B', text: 'that' },
          { key: 'C', text: 'what' },
          { key: 'D', text: 'whether' },
        ],
        answer: 'D',
        chineseSkeleton:
          '主干是【我们能否徒步】取决于【明早天气是否放晴】。从句结构完整但意思缺“是否”，且空格紧跟在介词 on 后面，介词后严禁使用 if，只能用 whether，故选 D。',
      },
    ],
  },

  // ===================== Lv7 =====================
  {
    id: 'gr-07',
    level: 7,
    levelBadge: 'Lv7 · 长难句手术',
    title: '状语从句与高考 40 词长难句“砍枝留干”5步手术法',
    plainIntro:
      '一看到高考阅读里三行才打一个句号的 40 词长难句就头晕眼花？其实长难句全都是“纸老虎”——本质不过是 1 个 5 词小学生主干，身上挂了一堆介词短语、非谓语和从句！先认全状语从句路标词，再用这套“砍枝留干 5 步手术法”，再长的句子 10 秒拆成大白话！',
    formulaTable: [
      {
        label: '时间 / 条件状从路标',
        rule: 'when / while / as soon as / until / before / since / if / unless (除非) / as long as (只要)',
        example: 'Unless you review regularly, you will forget new words quickly.',
      },
      {
        label: '让步 / 原因状从铁律',
        rule: 'although / though / even though / while(句首表尽管) 绝不和 but 连用；because / since / as 绝不和 so 连用！',
        example: 'Although it rained heavily, we still reached the mountain top.',
      },
      {
        label: '目的 / 结果状从',
        rule: '目的：so that / in order that；结果：so + adj./adv. + that vs such + (a/an) + adj. + n. + that',
        example: 'She spoke so clearly that everyone took detailed notes.',
      },
      {
        label: '手术第 1~2 步：去标点 & 砍介词短语',
        rule: '先拿括号划掉两逗号之间的插入语，再划掉所有“介词 (in/on/of/for/with/by/through) + 名词”',
        example: 'The boy (in a blue jacket), (as we know), won. -> The boy won.',
      },
      {
        label: '手术第 3~4 步：砍非谓语 & 切从句',
        rule: '划掉修饰名词的 doing/done/to do 短语，再把 which/that/who/when/because 领头的从句整体打包移开',
        example: 'Students [who work hard] (to realize dreams) always shine. -> Students always shine.',
      },
      {
        label: '手术第 5 步：拎出裸奔主谓宾',
        rule: '剩下的 3~5 个核心词就是整句话的灵魂！先翻懂主干“谁干了啥”，再把枝叶按中文顺序贴回去',
        example: '先抓主干不迷路，阅读理解定位答案快一倍！',
      },
    ],
    commonErrors: [
      {
        wrong: 'Although he was exhausted, but he kept reviewing until midnight.',
        right: 'Although he was exhausted, he kept reviewing until midnight.',
        why: '中文爱说“虽然……但是……”，英语里 although/though 和 but 水火不容，只能留一个！同理 because 和 so 也只能二选一。',
      },
      {
        wrong: 'It was so a moving story that many students burst into tears.',
        right: 'It was such a moving story that many students burst into tears.',
        why: '口诀“形副用 so，名词用 such”！核心词是名词 story，用 such a moving story（若非要用 so，只能倒成 so moving a story）。',
      },
      {
        wrong: 'I will not leave here until he will come back.',
        right: 'I will not leave here until he comes back.',
        why: 'until 引导时间状语从句遵守“主将从现”！同时记住 not...until... 翻译成“直到……才……”。',
      },
    ],
    mnemonic:
      '虽然但是二选一，因为所以不连用；so形such名记心底；长难句别硬扛，去介去非去从句，三刀砍出主谓宾！',
    miniQuiz: [
      {
        id: 'gq-07-1',
        prompt:
          '______ the task seemed impossible at first, the team never gave up and finally succeeded.',
        options: [
          { key: 'A', text: 'Because' },
          { key: 'B', text: 'Unless' },
          { key: 'C', text: 'Although' },
          { key: 'D', text: 'If' },
        ],
        answer: 'C',
        chineseSkeleton:
          '前半句“任务起初看似不可能”，后半句“团队从未放弃并最终成功”，前后明显是转折让步关系，且后半句没有 but，选用引导让步状语从句的 Although，故选 C。',
      },
      {
        id: 'gq-07-2',
        prompt:
          'It was ______ an inspiring speech ______ all the students stood up and applauded warmly.',
        options: [
          { key: 'A', text: 'so; that' },
          { key: 'B', text: 'such; that' },
          { key: 'C', text: 'such; as' },
          { key: 'D', text: 'so; as' },
        ],
        answer: 'B',
        chineseSkeleton:
          '空格后紧跟名词短语 an inspiring speech（一场鼓舞人心的演讲），后面是完整结果句“所有学生起立热烈鼓掌”，直接套用“such + a/an + adj. + 名词 + that 从句”，故选 B。',
      },
      {
        id: 'gq-07-3',
        prompt:
          '长难句拆骨实战：在 "The young scientist, who spent ten years studying rare plants in the mountains, finally published a paper changing our view of nature." 中，核心主干（主+谓+宾）是？',
        options: [
          { key: 'A', text: 'The young scientist spent ten years.' },
          { key: 'B', text: 'Rare plants changed our view.' },
          { key: 'C', text: 'The young scientist published a paper.' },
          { key: 'D', text: 'A paper studied rare plants.' },
        ],
        answer: 'C',
        chineseSkeleton:
          '手术第1刀砍掉两逗号间的非限制性定从 (who spent...mountains)；第2刀砍掉尾部修饰 paper 的现在分词短语 (changing our view of nature)；剩下的光秃秃主干就是 The young scientist(主) + published(谓) + a paper(宾)，故选 C。',
      },
    ],
  },

  // ===================== Lv8 =====================
  {
    id: 'gr-08',
    level: 8,
    levelBadge: 'Lv8 · 情态与虚拟',
    title: '情态动词表推测 & 虚拟语气（if 三时段 + suggest/insist 必考考点）',
    plainIntro:
      '英语不光讲现实，还爱“猜一猜”（肯定/不可能/本应该）和“做白日梦”（如果我当初努力就好了）。看着名字唬人，其实套路死板得像乘法口诀表——背熟“推测三剑客”和“虚拟往后退一格”，完形填空、语法填空和建议信写作一把通杀！',
    formulaTable: [
      {
        label: '肯定 / 否定推测',
        rule: '一定用 must，可能用 may/might/could，否定推测“不可能”只能用 can\'t（绝不用 mustn\'t！）；对过去推测统一加 have done',
        example: 'He must have stayed up late. / That can\'t be Lucy—she is in Beijing.',
      },
      {
        label: '对过去的懊悔与责备',
        rule: 'should have done (本该做却没做)；shouldn\'t have done (本不该做却做了)；needn\'t have done (本没必要做却做了)',
        example: 'You should have told me earlier! / You needn\'t have bought so many snacks.',
      },
      {
        label: 'if 虚拟①：与现在相反',
        rule: '条件从句用过去式 did / were（be 一律用 were）；主句用 would / could / might + 动词原形',
        example: 'If I were you, I would seize this valuable opportunity.',
      },
      {
        label: 'if 虚拟②：与过去相反',
        rule: '条件从句用 had + done；主句用 would / could / might + have done',
        example: 'If you had worked harder, you would have passed the exam easily.',
      },
      {
        label: 'if 虚拟③：与将来相反',
        rule: '条件从句用 did / were to do / should do；主句用 would / could / might + 动词原形',
        example: 'If it should rain tomorrow, we would move the party indoors.',
      },
      {
        label: '“坚持命令建议要求”虚拟',
        rule: 'insist / order, command / suggest, advise, recommend / demand, require, request 后接宾语从句，谓语一律用 (should) + 动词原形！',
        example: 'I strongly suggest that you (should) make a realistic study plan.',
      },
    ],
    commonErrors: [
      {
        wrong: 'The classroom is completely dark, so he must not be inside.',
        right: 'The classroom is completely dark, so he cannot be inside.',
        why: 'mustn\'t / must not 的意思是“禁止、绝不许”！表示有把握的否定推测“不可能”，必须用 can\'t / cannot。',
      },
      {
        wrong: 'She suggested that we went to the library together.',
        right: 'She suggested that we (should) go to the library together.',
        why: 'suggest 表示“建议”时，后面从句无论主句是不是过去时，都要用虚拟语气 (should) + 动词原形！（只有当 suggest 意为“暗示、表明”时才用真实时态）',
      },
      {
        wrong: 'If I would have enough time, I would learn to play the guitar.',
        right: 'If I had enough time, I would learn to play the guitar.',
        why: 'if 虚拟条件句记住“从句不用 would，would 只留给主句”！与现在事实相反，if 从句直接退一格用过去式 had。',
      },
    ],
    mnemonic:
      '肯定must否定can\'t，mustn\'t意思是禁止；本该没做should have done；if虚拟往后退一格，建议要求(should)接原形！',
    miniQuiz: [
      {
        id: 'gq-08-1',
        prompt:
          'I failed the English quiz today. I ______ more time reviewing the grammar notes last night.',
        options: [
          { key: 'A', text: 'must spend' },
          { key: 'B', text: 'should have spent' },
          { key: 'C', text: 'cannot have spent' },
          { key: 'D', text: 'need not have spent' },
        ],
        answer: 'B',
        chineseSkeleton:
          '语境是“今天小测没及格，后悔昨晚本应该花更多时间复习却没花”。表达对过去“本该做而未做”的懊悔，直接套用 should have done，故选 B。',
      },
      {
        id: 'gq-08-2',
        prompt:
          'If I ______ his sincere advice yesterday, I would not have made such a careless mistake.',
        options: [
          { key: 'A', text: 'took' },
          { key: 'B', text: 'would take' },
          { key: 'C', text: 'had taken' },
          { key: 'D', text: 'have taken' },
        ],
        answer: 'C',
        chineseSkeleton:
          '时间词 yesterday + 主句 would not have made，100% 锁定“与过去事实相反的虚拟语气”。从句退一格必须用过去完成时 had done，即 had taken，故选 C。',
      },
      {
        id: 'gq-08-3',
        prompt:
          'The teacher strongly recommended that every student ______ an error notebook for grammar review.',
        options: [
          { key: 'A', text: 'keep' },
          { key: 'B', text: 'kept' },
          { key: 'C', text: 'keeps' },
          { key: 'D', text: 'keeping' },
        ],
        answer: 'A',
        chineseSkeleton:
          '动词 recommended（推荐/建议）触发“建议要求类”虚拟语气！无论前面是过去时 recommended 还是主语是单数 every student，从句谓语都用 (should) + 动词原形 keep，故选 A。',
      },
    ],
  },

  // ===================== Lv9 =====================
  {
    id: 'gr-09',
    level: 9,
    levelBadge: 'Lv9 · 写作提分核武',
    title: '高考写作提分利器：倒装句、强调句、it 形式主宾与 with 复合结构',
    plainIntro:
      '恭喜闯进终极第 10 关！这一关的目标不再只是“不写病句”，而是把平平无奇的初中流水账，一键升级成让湖北高考阅卷老师眼前一亮的第一档（211 冲刺线）高级句式！这 4 件核武器不需要生僻词，套上普通高中词汇照样拿高分！',
    formulaTable: [
      {
        label: '部分倒装（否定词 / only + 状语）',
        rule: 'Never / Seldom / Hardly / Only + 状语放在句首，主句立刻变成“一般疑问句语序”（把 be/助动词/情态动词提到主语前）',
        example: 'Only in this way can we overcome the difficulty.',
      },
      {
        label: 'Not only...but also... 倒装',
        rule: '黄金口诀“前倒后不倒”：Not only 放句首，前半句部分倒装，but also 后半句恢复正常语序',
        example: 'Not only does reading broaden our horizons, but it also enriches our soul.',
      },
      {
        label: '强调句（万能聚光灯）',
        rule: 'It is / was + 被强调部分 + that / who + 其余部分。检验金标准：去掉 It is...that 后，剩下的词依然是一句完整的原句！',
        example: 'It was his perseverance that finally helped him enter a 211 university.',
      },
      {
        label: 'it 作形式主语（治头重脚轻）',
        rule: 'It is + adj. / n. + (for / of sb.) + to do / that 从句，把真正冗长的主语放到后面，句式稳重高级',
        example: 'It is universally acknowledged that teamwork plays a vital role.',
      },
      {
        label: 'it 作形式宾语（6123结构）',
        rule: 'find / think / consider / make / feel + it + adj. / n. + to do / that 从句',
        example: 'I find it immensely rewarding to keep an English diary every day.',
      },
      {
        label: 'with 复合结构（读后续写神技）',
        rule: 'with + 宾语 + doing(主动) / done(被动) / to do(将来) / adj. / 介词短语，一招拉满电影画面感',
        example: 'With tears rolling down her cheeks, she hugged her mother tightly.',
      },
    ],
    commonErrors: [
      {
        wrong: 'Only by working hard we can achieve our dream.',
        right: 'Only by working hard can we achieve our dream.',
        why: 'Only + 状语放在句首，后面主句必须部分倒装！要把情态动词 can 提到主语 we 前面。',
      },
      {
        wrong: 'I think that is very helpful to recite model essays.',
        right: 'I think it very helpful to recite model essays.',
        why: 'think / find / make 后作形式宾语只能用 it，不能用 that，而且 it 和形容词之间绝不能加 is！',
      },
      {
        wrong: 'It was in Wuhan where we spent our most unforgettable summer.',
        right: 'It was in Wuhan that we spent our most unforgettable summer.',
        why: '高考超级经典坑！去掉 It was ... that，还原成 We spent our most unforgettable summer in Wuhan 完全完整 -> 这是强调句，只能用 that，绝不能看见地点 Wuhan 就乱选 where！',
      },
    ],
    mnemonic:
      '否定only放句首，助动提前别忘掉；强调去掉It is that，原句完整才算对；形主形宾it扛，with画面最吸睛！',
    miniQuiz: [
      {
        id: 'gq-09-1',
        prompt: 'Only when we lose our health ______ how precious it truly is.',
        options: [
          { key: 'A', text: 'we realize' },
          { key: 'B', text: 'do we realize' },
          { key: 'C', text: 'we realized' },
          { key: 'D', text: 'did we realize' },
        ],
        answer: 'B',
        chineseSkeleton:
          'Only + 时间状语从句 (when we lose our health) 放在句首，后面的主句必须部分倒装（排除 A/C）；且从句 lose 与 is 均为一般现在时，借用助动词 do 提至主语 we 前，即 do we realize，故选 B。',
      },
      {
        id: 'gq-09-2',
        prompt: 'It was in the school library ______ I came across that inspiring biography.',
        options: [
          { key: 'A', text: 'where' },
          { key: 'B', text: 'which' },
          { key: 'C', text: 'that' },
          { key: 'D', text: 'when' },
        ],
        answer: 'C',
        chineseSkeleton:
          '使用强调句检验金标准——删掉 It was 和空格，拼出 I came across that inspiring biography in the school library，成分完全完整！所以不是定语从句而是强调句，固定用 that，故选 C。',
      },
      {
        id: 'gq-09-3',
        prompt: 'With all his homework ______, the boy went out to play badminton with a big smile.',
        options: [
          { key: 'A', text: 'finishing' },
          { key: 'B', text: 'finished' },
          { key: 'C', text: 'to finish' },
          { key: 'D', text: 'finish' },
        ],
        answer: 'B',
        chineseSkeleton:
          'with 复合结构【with + 宾语 all his homework + 宾补】。作业只能“被完成”，且都已经写完了才能开心出去打羽毛球，被动完成用过去分词 finished，故选 B。',
      },
    ],
  },
];

// ===================== 42 条“小学基础词句 -> 高考 211 降维升级表达” =====================

export const WRITING_UPGRADES: WritingUpgradeItem[] = [
  // ---------- 1. 观点态度 (6条) ----------
  {
    id: 'wu-01',
    category: '观点态度',
    basicExpr: 'I think / In my opinion',
    advancedExpr: 'From my perspective / As far as I am concerned',
    zhMeaning: '在我看来 / 就我而言',
    sampleEn: 'From my perspective, building a solid grammar foundation is the smartest shortcut to high scores.',
    sampleZh: '在我看来，打牢语法地基是通往高分最聪明的捷径。',
  },
  {
    id: 'wu-02',
    category: '观点态度',
    basicExpr: 'Many people think that...',
    advancedExpr: 'It is universally acknowledged that...',
    zhMeaning: '众所周知 / 人们普遍认为……',
    sampleEn: 'It is universally acknowledged that reading extensively sharpens both our language sense and critical thinking.',
    sampleZh: '人们普遍认为，广泛阅读既能磨炼语感，又能提升批判性思维。',
  },
  {
    id: 'wu-03',
    category: '观点态度',
    basicExpr: 'I agree with...',
    advancedExpr: 'I am strongly in favor of / subscribe to...',
    zhMeaning: '我非常赞同……',
    sampleEn: 'I am strongly in favor of holding an English drama festival to spark students\' passion for speaking.',
    sampleZh: '我非常赞同举办英语戏剧节，以此点燃同学们开口说英语的热情。',
  },
  {
    id: 'wu-04',
    category: '观点态度',
    basicExpr: 'I do not agree with...',
    advancedExpr: 'I hold a contrasting view / take issue with...',
    zhMeaning: '我持相反观点 / 对……不敢苟同',
    sampleEn: 'While some favor memorizing isolated words, I hold a contrasting view that context matters far more.',
    sampleZh: '尽管有人偏爱孤立地背单词，但我持相反观点，认为语境重要得多。',
  },
  {
    id: 'wu-05',
    category: '观点态度',
    basicExpr: 'I really want to...',
    advancedExpr: 'I am eager to / have a burning desire to...',
    zhMeaning: '我热切渴望……',
    sampleEn: 'I have a burning desire to become a volunteer guide for the international cultural exchange week.',
    sampleZh: '我热切渴望成为国际文化交流周的一名志愿讲解员。',
  },
  {
    id: 'wu-06',
    category: '观点态度',
    basicExpr: 'be good for...',
    advancedExpr: 'be beneficial / conducive to...',
    zhMeaning: '对……大有裨益 / 有助于……',
    sampleEn: 'Regular morning jogging is remarkably conducive to relieving exam stress and boosting focus.',
    sampleZh: '规律的晨跑非常有助于缓解考试压力并提升专注力。',
  },

  // ---------- 2. 因果过渡 (5条) ----------
  {
    id: 'wu-07',
    category: '因果过渡',
    basicExpr: 'because of...',
    advancedExpr: 'owing to / on account of / due to...',
    zhMeaning: '由于 / 归因于……',
    sampleEn: 'Owing to his consistent daily review, his English score jumped from 85 to 126 within one semester.',
    sampleZh: '由于坚持每日复盘，他的英语成绩在一个学期内从 85 分跃升到了 126 分。',
  },
  {
    id: 'wu-08',
    category: '因果过渡',
    basicExpr: 'so / therefore',
    advancedExpr: 'consequently / as a consequence / hence',
    zhMeaning: '因此 / 结果',
    sampleEn: 'She analyzed every mistake carefully; consequently, she rarely fell into the same grammar trap twice.',
    sampleZh: '她认真剖析了每一道错题，因此极少在同一个语法陷阱里跌倒两次。',
  },
  {
    id: 'wu-09',
    category: '因果过渡',
    basicExpr: 'but / however',
    advancedExpr: 'nevertheless / on the contrary / by contrast',
    zhMeaning: '然而 / 恰恰相反 / 相比之下',
    sampleEn: 'The task looked daunting at first; nevertheless, we broke it into small goals and conquered it.',
    sampleZh: '这项任务起初看似令人生畏，然而我们把它拆成一个个小目标并最终攻克了它。',
  },
  {
    id: 'wu-10',
    category: '因果过渡',
    basicExpr: 'and / also / besides',
    advancedExpr: 'furthermore / moreover / in addition to that',
    zhMeaning: '此外 / 而且 / 更重要的是',
    sampleEn: 'Joining the club improves your spoken English; moreover, it introduces you to lifelong friends.',
    sampleZh: '加入社团能提升你的英语口语；此外，还能让你结识一生的挚友。',
  },
  {
    id: 'wu-11',
    category: '因果过渡',
    basicExpr: 'cause / lead to',
    advancedExpr: 'give rise to / trigger / contribute to',
    zhMeaning: '引发 / 导致 / 促成',
    sampleEn: 'Excessive reliance on short videos may give rise to a shorter attention span among teenagers.',
    sampleZh: '过度依赖短视频可能导致青少年的注意力持续时间变短。',
  },

  // ---------- 3. 重要影响 (6条) ----------
  {
    id: 'wu-12',
    category: '重要影响',
    basicExpr: 'very important',
    advancedExpr: 'vital / crucial / of paramount importance',
    zhMeaning: '至关重要的 / 举足轻重的',
    sampleEn: 'Effective time management is of paramount importance for senior high students aiming for top universities.',
    sampleZh: '高效的时间管理对于志在名校的高中生而言至关重要。',
  },
  {
    id: 'wu-13',
    category: '重要影响',
    basicExpr: 'have a big influence on...',
    advancedExpr: 'exert a profound impact on...',
    zhMeaning: '对……产生深远影响',
    sampleEn: 'That encouraging conversation with my English teacher exerted a profound impact on my confidence.',
    sampleZh: '和英语老师的那次暖心长谈对我的自信心产生了深远影响。',
  },
  {
    id: 'wu-14',
    category: '重要影响',
    basicExpr: 'play an important part in...',
    advancedExpr: 'play an indispensable / pivotal role in...',
    zhMeaning: '在……中扮演不可或缺/关键角色',
    sampleEn: 'Traditional festivals play an indispensable role in passing down our shared cultural heritage.',
    sampleZh: '传统节日在传承我们共同的文化遗产中扮演着不可或缺的角色。',
  },
  {
    id: 'wu-15',
    category: '重要影响',
    basicExpr: 'be very useful / helpful',
    advancedExpr: 'prove immensely rewarding / be of great value',
    zhMeaning: '证明受益匪浅 / 极具价值',
    sampleEn: 'The volunteer experience at the community library proved immensely rewarding for every participant.',
    sampleZh: '在社区图书馆的志愿经历对每位参与者而言都受益匪浅。',
  },
  {
    id: 'wu-16',
    category: '重要影响',
    basicExpr: 'change a lot',
    advancedExpr: 'undergo a dramatic transformation',
    zhMeaning: '发生翻天覆地的变化',
    sampleEn: 'Over the past decade, our campus has undergone a dramatic transformation in both facilities and atmosphere.',
    sampleZh: '过去十年间，我们校园的设施与氛围都发生了翻天覆地的变化。',
  },
  {
    id: 'wu-17',
    category: '重要影响',
    basicExpr: 'attract people\'s attention',
    advancedExpr: 'capture the spotlight / arouse widespread concern',
    zhMeaning: '成为焦点 / 引起广泛关注',
    sampleEn: 'The issue of teenage mental health has aroused widespread concern across schools and families.',
    sampleZh: '青少年心理健康问题已在学校与家庭中引起广泛关注。',
  },

  // ---------- 4. 努力成长 (5条) ----------
  {
    id: 'wu-18',
    category: '努力成长',
    basicExpr: 'try my best to...',
    advancedExpr: 'spare no effort to / go to great lengths to...',
    zhMeaning: '不遗余力地 / 竭尽全力去……',
    sampleEn: 'We should spare no effort to turn every weak point into a reliable source of scores.',
    sampleZh: '我们应当不遗余力地把每一个薄弱环节转化为稳定的得分点。',
  },
  {
    id: 'wu-19',
    category: '努力成长',
    basicExpr: 'work hard at...',
    advancedExpr: 'devote oneself to / commit oneself to...',
    zhMeaning: '全身心投入 / 致力于……',
    sampleEn: 'Determined to catch up, she devoted herself to mastering one core grammar rule every single night.',
    sampleZh: '下定决心迎头赶上后，她每晚全身心投入，攻克一条核心语法规则。',
  },
  {
    id: 'wu-20',
    category: '努力成长',
    basicExpr: 'solve the problem',
    advancedExpr: 'tackle / address the issue effectively',
    zhMeaning: '有效攻克/解决这一问题',
    sampleEn: 'To address this issue effectively, I propose setting up peer study groups after class.',
    sampleZh: '为了有效解决这一问题，我建议课后成立互助学习小组。',
  },
  {
    id: 'wu-21',
    category: '努力成长',
    basicExpr: 'get over difficulties',
    advancedExpr: 'overcome obstacles / rise above adversity',
    zhMeaning: '克服障碍 / 战胜逆境',
    sampleEn: 'It is the courage to rise above adversity that truly defines our youth.',
    sampleZh: '正是战胜逆境的勇气真正定义了我们的青春。',
  },
  {
    id: 'wu-22',
    category: '努力成长',
    basicExpr: 'make great progress',
    advancedExpr: 'make remarkable strides / achieve a breakthrough',
    zhMeaning: '取得显著进步 / 实现突破',
    sampleEn: 'With systematic grammar training, you are bound to make remarkable strides in reading and writing.',
    sampleZh: '通过系统性的语法训练，你定会在阅读与写作上取得显著进步。',
  },

  // ---------- 5. 环保科技 (5条) ----------
  {
    id: 'wu-23',
    category: '环保科技',
    basicExpr: 'protect the environment',
    advancedExpr: 'preserve the ecological balance / champion green living',
    zhMeaning: '维护生态平衡 / 倡导绿色生活',
    sampleEn: 'Every citizen bears the responsibility to preserve the ecological balance for future generations.',
    sampleZh: '每位公民都肩负着为子孙后代维护生态平衡的责任。',
  },
  {
    id: 'wu-24',
    category: '环保科技',
    basicExpr: 'save energy / use less plastic',
    advancedExpr: 'conserve natural resources / adopt a low-carbon lifestyle',
    zhMeaning: '节约自然资源 / 践行低碳生活',
    sampleEn: 'Starting with small habits like cycling to school helps us adopt a low-carbon lifestyle.',
    sampleZh: '从骑车上学这样的小习惯做起，有助于我们践行低碳生活。',
  },
  {
    id: 'wu-25',
    category: '环保科技',
    basicExpr: 'develop very fast',
    advancedExpr: 'advance by leaps and bounds / witness rapid breakthroughs',
    zhMeaning: '突飞猛进 / 见证飞速突破',
    sampleEn: 'Artificial intelligence has advanced by leaps and bounds, reshaping how students access learning resources.',
    sampleZh: '人工智能突飞猛进，正在重塑学生获取学习资源的方式。',
  },
  {
    id: 'wu-26',
    category: '环保科技',
    basicExpr: 'make our life easier',
    advancedExpr: 'bring unprecedented convenience to our daily routine',
    zhMeaning: '为日常生活带来前所未有的便利',
    sampleEn: 'Smart digital tools have brought unprecedented convenience to our daily routine and study planning.',
    sampleZh: '智能数字工具为我们的日常生活与学习规划带来了前所未有的便利。',
  },
  {
    id: 'wu-27',
    category: '环保科技',
    basicExpr: 'be bad / harmful for...',
    advancedExpr: 'pose a severe threat to...',
    zhMeaning: '对……构成严重威胁',
    sampleEn: 'Untreated plastic waste poses a severe threat to marine wildlife and coastal ecosystems.',
    sampleZh: '未经处理的塑料垃圾对海洋野生动物和沿海生态系统构成了严重威胁。',
  },

  // ---------- 6. 情绪心理 (5条) ----------
  {
    id: 'wu-28',
    category: '情绪心理',
    basicExpr: 'very happy',
    advancedExpr: 'overjoyed / thrilled / on cloud nine',
    zhMeaning: '欣喜若狂 / 激动万分',
    sampleEn: 'Hearing that our class had won the championship, we were all overjoyed and jumped to our feet.',
    sampleZh: '听到我们班夺冠的消息，大家都欣喜若狂，纷纷跳了起来。',
  },
  {
    id: 'wu-29',
    category: '情绪心理',
    basicExpr: 'very nervous / worried',
    advancedExpr: 'seized by intense anxiety / on pins and needles',
    zhMeaning: '被强烈焦虑笼罩 / 如坐针毡',
    sampleEn: 'Waiting outside the speech hall, I was seized by intense anxiety, my palms sweating slightly.',
    sampleZh: '在演讲厅外候场时，我被强烈的焦虑笼罩，手心微微冒汗。',
  },
  {
    id: 'wu-30',
    category: '情绪心理',
    basicExpr: 'very moved / touched',
    advancedExpr: 'deeply touched / overwhelmed by a wave of warmth',
    zhMeaning: '深受感动 / 被一阵暖流淹没',
    sampleEn: 'Seeing the handwritten notes from my deskmate, I was overwhelmed by a wave of warmth.',
    sampleZh: '看到同桌手写的笔记，一阵暖流瞬间将我淹没。',
  },
  {
    id: 'wu-31',
    category: '情绪心理',
    basicExpr: 'very surprised',
    advancedExpr: 'astonished / frozen in disbelief',
    zhMeaning: '大吃一惊 / 惊得僵在原地',
    sampleEn: 'Frozen in disbelief, he stared at the shining medal resting in his palm.',
    sampleZh: '他惊得僵在原地，目不转睛地盯着掌心闪闪发亮的奖牌。',
  },
  {
    id: 'wu-32',
    category: '情绪心理',
    basicExpr: 'very tired',
    advancedExpr: 'utterly exhausted / worn out',
    zhMeaning: '筋疲力尽 / 疲惫不堪',
    sampleEn: 'Though utterly exhausted after the 5-kilometer charity run, everyone wore a proud smile.',
    sampleZh: '尽管五公里公益长跑后大家筋疲力尽，但每个人都露出了自豪的笑容。',
  },

  // ---------- 7. 动作描写 (5条) ----------
  {
    id: 'wu-33',
    category: '动作描写',
    basicExpr: 'look at...',
    advancedExpr: 'gaze at / fix one\'s eyes on / cast a glance at...',
    zhMeaning: '凝视 / 目光紧锁 / 瞥了一眼',
    sampleEn: 'She fixed her eyes on the finish line, refusing to slow down even for a single second.',
    sampleZh: '她目光紧锁终点线，哪怕一秒也不肯放慢脚步。',
  },
  {
    id: 'wu-34',
    category: '动作描写',
    basicExpr: 'run quickly to...',
    advancedExpr: 'dash / sprint / rush headlong toward...',
    zhMeaning: '飞奔向 / 猛冲向……',
    sampleEn: 'Without a moment\'s hesitation, he dashed toward the crying child and helped her up gently.',
    sampleZh: '他毫不犹豫地冲向哭泣的小女孩，温柔地将她扶了起来。',
  },
  {
    id: 'wu-35',
    category: '动作描写',
    basicExpr: 'cry sadly',
    advancedExpr: 'burst into tears / sob uncontrollably',
    zhMeaning: '放声大哭 / 泣不成声',
    sampleEn: 'Unable to hold back her emotions any longer, she buried her face in her hands and burst into tears.',
    sampleZh: '再也抑制不住情绪，她双手捂住脸放声大哭起来。',
  },
  {
    id: 'wu-36',
    category: '动作描写',
    basicExpr: 'say loudly / quietly',
    advancedExpr: 'exclaim excitedly / whisper in a trembling voice',
    zhMeaning: '激动地喊道 / 用颤抖的声音低语',
    sampleEn: '"We finally made it!" Tom exclaimed excitedly, waving the admission notice in the air.',
    sampleZh: '“我们终于做到了！”汤姆激动地喊道，在空中挥舞着录取通知书。',
  },
  {
    id: 'wu-37',
    category: '动作描写',
    basicExpr: 'hold tightly',
    advancedExpr: 'clasp tightly / grip with trembling hands',
    zhMeaning: '紧紧握住 / 用颤抖的双手攥住',
    sampleEn: 'Gripping the microphone with trembling hands, I took a deep breath and began my speech.',
    sampleZh: '我用微微颤抖的双手紧握话筒，深吸一口气，开始了我的演讲。',
  },

  // ---------- 8. 开头结尾 (5条) ----------
  {
    id: 'wu-38',
    category: '开头结尾',
    basicExpr: 'I am writing to tell you...',
    advancedExpr: 'I am writing with the sincere intention of informing you...',
    zhMeaning: '我诚挚致信，意在告知您……',
    sampleEn: 'I am writing with the sincere intention of inviting you to attend our upcoming Chinese Culture Fair.',
    sampleZh: '我诚挚致信，意在邀请您出席我们即将举办的中华文化节。',
  },
  {
    id: 'wu-39',
    category: '开头结尾',
    basicExpr: 'Thank you very much.',
    advancedExpr: 'I would appreciate it tremendously if... / Words fail to convey my heartfelt gratitude.',
    zhMeaning: '若能……我将感激不尽 / 千言万语难表衷心谢意',
    sampleEn: 'I would appreciate it tremendously if you could take my suggestions into favorable consideration.',
    sampleZh: '若您能惠予考虑我的建议，我将感激不尽。',
  },
  {
    id: 'wu-40',
    category: '开头结尾',
    basicExpr: 'I hope you can come.',
    advancedExpr: 'Your presence would surely add brilliance to the occasion.',
    zhMeaning: '您的光临定将为本次活动增光添彩',
    sampleEn: 'We sincerely look forward to your early reply, as your presence would surely add brilliance to the occasion.',
    sampleZh: '我们诚挚期盼您的早日回复，您的光临定将为本次活动增光添彩。',
  },
  {
    id: 'wu-41',
    category: '开头结尾',
    basicExpr: 'In a word / All in all',
    advancedExpr: 'Taking everything into account / To sum up',
    zhMeaning: '综合考量一切 / 总而言之',
    sampleEn: 'Taking everything into account, combining steady daily practice with timely reflection is the key to success.',
    sampleZh: '综合考量一切，将稳扎稳打的每日练习与及时复盘相结合才是成功之匙。',
  },
  {
    id: 'wu-42',
    category: '开头结尾',
    basicExpr: 'We should take action now.',
    advancedExpr: 'It is high time that we took concrete action without delay.',
    zhMeaning: '我们是时候毫不拖延地采取切实行动了',
    sampleEn: 'It is high time that we took concrete action without delay to safeguard our blue skies and green rivers.',
    sampleZh: '我们是时候毫不拖延地采取切实行动，守护我们的蓝天碧水了。',
  },
];

// ===================== 18 个高考 211 高分核心句式 =====================

export const ADVANCED_PATTERNS: AdvancedPatternItem[] = [
  {
    id: 'ap-01',
    name: '非谓语动词开头作状语',
    scoreImpact: '应用文 & 读后续写 +2~3 分（去流水账第一招）',
    structure: 'Doing (主动) / Done (被动) / To do (目的), 主语 + 谓语...',
    usageTip: '把两句并列简单句合并成一句！务必确保逗号后面的主语，就是前面非谓语动作的发出者或承受者。',
    exampleEn: 'Learning that you are keen on traditional Chinese painting, I am writing to invite you to our exhibition.',
    exampleZh: '得知你酷爱中国传统国画，我特致信邀请你参观我们的画展。',
  },
  {
    id: 'ap-02',
    name: 'with 复合结构（画面感神器）',
    scoreImpact: '读后续写 +3 分（一秒写出电影特写）',
    structure: 'With + 宾语 + doing / done / to do / adj. / 介词短语, 主句',
    usageTip: '极适合描写人物表情、环境氛围或伴随状态（眼泪滑落、阳光洒下、手心冒汗），放在句首或句尾都惊艳。',
    exampleEn: 'With warm sunlight streaming through the classroom window, we began our morning reading energetically.',
    exampleZh: '温暖的阳光透过教室窗户洒进来，我们精力充沛地开始了早读。',
  },
  {
    id: 'ap-03',
    name: '否定词放句首部分倒装',
    scoreImpact: '读后续写 & 议论文 +2~3 分（高级句型认证）',
    structure: 'Never / Seldom / Little / Hardly + 助动词/情态动词/be + 主语 + 动词原形/分词',
    usageTip: '表达“从未如此感动/从未放弃/绝不会忘记”时直接套用 Never have I...，阅卷老师秒给亮眼标记！',
    exampleEn: 'Never have I felt so proud of my own persistence as I did at that unforgettable moment.',
    exampleZh: '我从未像在那个难忘的时刻一样，为自己的坚持感到如此自豪。',
  },
  {
    id: 'ap-04',
    name: 'Only + 状语放句首部分倒装',
    scoreImpact: '应用文结尾 & 演讲稿 +2~3 分（压轴升华王牌）',
    structure: 'Only + 介词短语 / 副词 / 状语从句 + 助动词/情态动词 + 主语 + 动词',
    usageTip: '放在演讲稿、建议信或环保议论文最后一段收尾，气势拉满！切记“Only 后必须跟状语，且倒装主句不倒从句”。',
    exampleEn: 'Only by joining hands and taking action today can we create a greener tomorrow.',
    exampleZh: '唯有今天携手并肩、付诸行动，我们才能创造一个更加绿色的明天。',
  },
  {
    id: 'ap-05',
    name: 'Not only...but also... 倒装升格',
    scoreImpact: '应用文推荐/活动意义 +2~3 分（一箭双雕必杀技）',
    structure: 'Not only + 助动词/情态动词 + 主语 + 动词, but (also) + 主语 + 谓语',
    usageTip: '写活动意义、推荐理由、学习好处时，用“前倒后不倒”串联两个亮点，瞬间秒杀平庸的 and！',
    exampleEn: 'Not only did the cultural tour broaden our horizons, but it also deepened our love for Hubei history.',
    exampleZh: '这次文化研学不仅开阔了我们的眼界，还加深了我们对荆楚历史的热爱。',
  },
  {
    id: 'ap-06',
    name: 'So...that... 倒装强调',
    scoreImpact: '读后续写高潮段 +2~3 分（放大情绪冲击力）',
    structure: 'So + adj./adv. + be/助动词 + 主语 + ... + that + 结果从句',
    usageTip: '描写人物“如此激动/感动/紧张，以至于……”时把 So + 形容词甩到句首倒装，情绪张力翻倍！',
    exampleEn: 'So touched was the old craftsman that tears glistened in his eyes as he held our thank-you card.',
    exampleZh: '老手艺人感动得热泪盈眶，双手捧着我们的感谢卡。',
  },
  {
    id: 'ap-07',
    name: 'as 引导让步状语从句倒装',
    scoreImpact: '读后续写 & 议论文 +2 分（替代烂大街的 although）',
    structure: 'adj. / adv. / 单数名词(不加冠词!) / 动词 + as + 主语 + 谓语, 主句',
    usageTip: '超级短小精悍！特别注意：如果把单数可数名词提前（如 Child as he is），名词前必须扔掉冠词 a/an。',
    exampleEn: 'Exhausted as we were after the long hike, our hearts were brimming with joy and accomplishment.',
    exampleZh: '尽管长途徒步后我们筋疲力尽，但心中却洋溢着喜悦与成就感。',
  },
  {
    id: 'ap-08',
    name: 'It is / was ... that 强调句',
    scoreImpact: '全题型通用 +2 分（给核心主题打聚光灯）',
    structure: 'It is / was + 被强调部分 (人/物/时间/地点/原因) + that / who + 句子其余部分',
    usageTip: '读后续写结尾点题升华的神级句型！把“善意/坚持/友谊”放进聚光灯里，一篇普通故事瞬间有电影大片收尾感。',
    exampleEn: 'It was that small act of kindness that melted the icy barrier between the two neighbors.',
    exampleZh: '正是那次小小的善举，融化了两位邻居之间冰冷的隔阂。',
  },
  {
    id: 'ap-09',
    name: '无灵主语（情绪 / 时间 / 地点当主语）',
    scoreImpact: '读后续写第一档标志 +3 分（告别全篇 I / He 开头）',
    structure: 'A wave / surge of + 情绪名词 + swept over / seized / flooded + 某人',
    usageTip: '不要总写 I felt happy / He felt nervous！让情绪、阳光、沉默、勇气当主语主动“扑向”人物，地道程度直接拉满。',
    exampleEn: 'A surge of warmth and relief swept over her the instant she heard her father\'s familiar voice.',
    exampleZh: '听到父亲熟悉的声音的那一瞬间，一阵温暖与宽慰涌上她的心头。',
  },
  {
    id: 'ap-10',
    name: '非限制性定语从句升格（, which...）',
    scoreImpact: '应用文万能衔接 +2 分（自然扩充字数与深度）',
    structure: '完整主句, which + 动词(第三人称单数) + 评价 / 好处 / 影响',
    usageTip: '说完一件事或一个建议后，打个逗号接 which + 动词，顺手点出它的意义或结果，句式立刻变高级长句！',
    exampleEn: 'We will organize a weekly English corner, which will undoubtedly create an authentic language environment.',
    exampleZh: '我们将组织每周一次的英语角，这无疑会营造出一个地道的语言环境。',
  },
  {
    id: 'ap-11',
    name: 'it 作形式主语 / 形式宾语',
    scoreImpact: '应用文 & 演讲稿 +2 分（稳重地道零风险）',
    structure: 'It is + adj./n. + (for sb.) + to do / that...  |  find/consider/make + it + adj. + to do',
    usageTip: '作文中想表达“我认为做某事很有意义”“显而易见……”时优先用 it 占位，避免头重脚轻的病句。',
    exampleEn: 'I consider it essential for teenagers to strike a healthy balance between study and physical exercise.',
    exampleZh: '我认为青少年在学习与体育锻炼之间找到健康平衡至关重要。',
  },
  {
    id: 'ap-12',
    name: '虚拟语气提建议（建议信压轴）',
    scoreImpact: '建议信 & 环保演讲 +2~3 分（展示语法天花板）',
    structure: 'It is high time that we did / should do...  |  I strongly recommend that sb. (should) do...',
    usageTip: '比干巴巴的 We should... 高出两个档次！写 It is high time that 后记得用动词过去式（如 took）或 should + 原形。',
    exampleEn: 'I strongly recommend that you spare twenty minutes every morning to read classic English passages aloud.',
    exampleZh: '我强烈建议你每天早晨抽出二十分钟大声朗读经典英语短文。',
  },
  {
    id: 'ap-13',
    name: 'The + 比较级, the + 比较级',
    scoreImpact: '议论文 & 演讲稿 +2 分（节奏铿锵有说服力）',
    structure: 'The + 比较级 + 主谓, the + 比较级 + 主谓',
    usageTip: '表达“越努力越幸运”“投入越多收获越大”的黄金句式，短小有力，极易背诵且不容易出错。',
    exampleEn: 'The more patiently you dissect sentence structures, the more effortlessly you will handle long passages.',
    exampleZh: '你越耐心地拆解句子结构，处理长难文章时就会越游刃有余。',
  },
  {
    id: 'ap-14',
    name: 'What 引导主语从句（高亮重点）',
    scoreImpact: '活动报道 & 读后续写 +2 分（一招抓住读者眼球）',
    structure: 'What + 动词 (impresses / matters / surprises / counts) + ... + is (that) ...',
    usageTip: '写活动中最精彩的一幕或最深的感悟时，用 What impressed us most was that... 开场，自然引出核心亮点。',
    exampleEn: 'What impressed every participant most was that the students designed the entire exhibition independently.',
    exampleZh: '令每位参与者印象最深刻的是，同学们独立设计了整场展览。',
  },
  {
    id: 'ap-15',
    name: 'What / How 感叹句（读后续写抒情点睛）',
    scoreImpact: '读后续写结尾 +1.5~2 分（真情流露不生硬）',
    structure: 'What + (a/an) + adj. + n. (+ 主谓)!  |  How + adj./adv. + 主谓!',
    usageTip: '放在读后续写结尾收束情感，用 What an unforgettable lesson...! 或 How grateful I was...! 自然点题。',
    exampleEn: 'What an unforgettable journey it was, teaching me that courage grows whenever we dare to take the first step!',
    exampleZh: '这是一段多么难忘的旅程啊，它教会我：只要敢迈出第一步，勇气便会随之生长！',
  },
  {
    id: 'ap-16',
    name: '独立主格结构（双主语电影分镜）',
    scoreImpact: '读后续写压轴 +3 分（130+ 学霸杀手锏）',
    structure: '名词/代词 + doing / done / to do / adj. / 介词短语, 主语 + 谓语',
    usageTip: '其实它就是把 with 复合结构里的 with 去掉！当两个动作各有各的主语（如“眼眶泛红”+“他微笑着”）时超好用。',
    exampleEn: 'Heart pounding wildly and palms sweating, she stepped onto the stage and faced the audience.',
    exampleZh: '心跳剧烈、手心冒汗，她还是迈步走上舞台，面向了观众。',
  },
  {
    id: 'ap-17',
    name: '分词作状语三连动作情绪链',
    scoreImpact: '读后续写核心得分引擎 +3 分（让文字活起来）',
    structure: 'Doing A (伴随/前奏), 主语 + did B, doing C (情绪/结果收尾)',
    usageTip: '把“他站起来、走过去、抱住妈妈、眼里含泪”四件事压缩成一条丝滑的动作情绪链，画面流畅度直接爆表！',
    exampleEn: 'Taking a deep breath, he stepped forward and handed over the lost wallet, his eyes shining with honesty.',
    exampleZh: '深吸一口气，他走上前递还了捡到的钱包，眼中闪烁着诚实的光芒。',
  },
  {
    id: 'ap-18',
    name: 'There is no denying that...（无可否认）',
    scoreImpact: '议论文 & 演讲稿首段 +2 分（开篇立意大气稳健）',
    structure: 'There is no denying (the fact) that + 完整观点句',
    usageTip: '用来亮明文章大背景或公认事实，比干瘪的 Everyone knows that... 优雅高级得多！',
    exampleEn: 'There is no denying that mastering English opens a wider window onto global science and culture.',
    exampleZh: '无可否认，掌握英语能为我们打开一扇通往世界科技与文化的更广阔之窗。',
  },
];

// ===================== 6 类高考经典应用文万能高分模板 =====================

export const WRITING_GENRE_TEMPLATES: WritingGenreTemplate[] = [
  {
    id: 'wg-01',
    genre: '建议信 (Letter of Advice)',
    opening:
      'Learning that you have been troubled by [具体困难/问题], I am writing with the sincere intention of offering some practical suggestions, which I hope will be of great help to you.',
    bodyConnectors:
      'First and foremost, I strongly recommend that you (should) [建议一], as it is conducive to [好处一]. Furthermore, it would also be a wise choice to [建议二], which not only [效果A], but also [效果B]. Last but not least, why not consider [建议三]?',
    closing:
      'I genuinely hope that these suggestions will prove beneficial to you. Please do not hesitate to reach out to me if you need any further assistance. Wishing you every success!',
    pitfall:
      '切忌用命令口吻连写三个 You must...！建议信语气一定要委婉真诚，多用 I recommend that... / It would be wise to...，且每条建议必须配一句“为什么要这样做”的理由。',
  },
  {
    id: 'wg-02',
    genre: '邀请信 (Letter of Invitation)',
    opening:
      'Knowing that you have a keen interest in [相关主题], I am writing on behalf of our school to extend our warmest invitation to you to attend [活动名称], which is scheduled to take place in [地点] from [开始时间] to [结束时间].',
    bodyConnectors:
      'Aimed at [活动目的], this event promises to be both enlightening and enjoyable. To begin with, [环节一] will kick off the occasion. Following that, participants will have the golden opportunity to [环节二]. What will definitely capture the spotlight is [压轴亮点环节].',
    closing:
      'We would feel tremendously honored if you could accept our invitation, as your presence would surely add brilliance to the occasion. I would appreciate it if you could confirm your availability at your earliest convenience.',
    pitfall:
      '切忌漏写活动时间、地点、主题三大硬性要点！务必在首段交代清楚时间地点，中段写出 2~3 个具体有吸引力的活动环节，尾段礼貌请求对方尽早回复。',
  },
  {
    id: 'wg-03',
    genre: '活动报道 (News Report / Event Coverage)',
    opening:
      'Last [具体日期], our school successfully hosted an inspiring event themed "[活动主题]" in [地点], which attracted enthusiastic participation from over [人数] teachers and students.',
    bodyConnectors:
      'To kick off the event, [开场环节，如校长致辞/精彩表演] set a vibrant tone. Subsequently, students actively engaged in [核心活动一] and [核心活动二]. What impressed everyone most was [最精彩的高潮细节], with laughter and applause echoing across the hall.',
    closing:
      'This meaningful event proved immensely rewarding. Not only did it enrich our campus life and relieve study pressure, but it also deepened our understanding of [活动主旨/精神升华].',
    pitfall:
      '切忌通篇乱用一般现在时！活动已经举办完毕，叙述过程必须死守“一般过去时”；最后一段写意义与收获时，再用一句 Not only did it... 升华主题，切忌写成流水账。',
  },
  {
    id: 'wg-04',
    genre: '演讲稿 (Speech)',
    opening:
      'Good morning, distinguished judges and fellow students! It is my great privilege to stand here today and deliver a speech on the topic of "[演讲主题]".',
    bodyConnectors:
      'There is no denying that [现状/重要性]. However, [当前存在的问题或挑战]. Faced with this situation, what concrete action should we take? First of all, [举措一]. Moreover, [举措二], which plays an indispensable role in [积极影响].',
    closing:
      'Only by taking immediate action today can we embrace a brighter tomorrow! Let us join hands and make a real difference right now. Thank you all for your attentive listening!',
    pitfall:
      '切忌没有演讲感，写成了干巴巴的书面议论文！开头必须有问候语，正文要有互动感（如设问句 what should we do? 和呼吁句 Let us...），结尾必须道谢。',
  },
  {
    id: 'wg-05',
    genre: '道歉 / 求助信 (Letter of Apology / Asking for Help)',
    opening:
      '【道歉】I am writing to offer my sincerest apology for [道歉事由], which must have caused you considerable inconvenience. / 【求助】I am writing to seek your valuable guidance regarding [求助难题], as I am currently confronted with a challenge I cannot tackle alone.',
    bodyConnectors:
      '【道歉解释+补救】The reason why this happened is that [客观原因，简短诚恳不狡辩]. To make up for my fault, I have already [补救措施一] and would gladly [补救措施二]. / 【求助具体点】Specifically, I find it particularly tough to [痛点一]. In addition, I am puzzled about how to [痛点二].',
    closing:
      'Once again, please accept my heartfelt apology / I would be tremendously grateful if you could spare some time to lend me a helping hand. Looking forward to your early reply.',
    pitfall:
      '切忌道歉信找一堆借口甩锅却不提“怎么补救”；求助信只喊“我很苦恼”却不说具体需要对方帮什么！诚恳 + 具体行动/具体需求才是拿第一档的关键。',
  },
  {
    id: 'wg-06',
    genre: '推荐 / 介绍信 (Letter of Recommendation / Introduction)',
    opening:
      'Learning that you are looking for [对方想要了解的城市/景点/书籍/人选], I am writing with great enthusiasm to recommend [推荐对象] to you, which stands out as an ideal choice.',
    bodyConnectors:
      'Located in / Known for [基本概况], [推荐对象] boasts several remarkable highlights. First and foremost, [核心优势一 + 细节支撑]. Equally impressive is [核心优势二], allowing visitors/readers to [带来的独特体验]. Moreover, [补充优势三].',
    closing:
      'Taking everything into account, I firmly believe [推荐对象] will never fail to exceed your expectations. Should you need any further information, please feel free to contact me.',
    pitfall:
      '切忌空喊 It is very good / famous / beautiful！高分推荐信必须紧扣对方身份与需求，给出 2~3 个有血有肉的具体亮点（如武汉黄鹤楼的历史底蕴 + 东湖绿道的自然风光 + 地道荆楚美食）。',
  },
];

// ===================== 8 组读后续写高频“情绪-动作链”弹药库 =====================

export const EMOTION_PACKS: EmotionPackItem[] = [
  {
    emotion: '喜悦兴奋',
    basicWord: 'happy / excited',
    advancedPhrases: [
      'be overjoyed / thrilled beyond words',
      'a bright smile spread across one\'s face',
      'eyes sparkling / twinkling with pure joy',
      'jump to one\'s feet in sheer delight',
      'a wave of excitement swept over sb.',
    ],
    actionSentence:
      'Hearing the thrilling result, she jumped to her feet with a radiant smile spreading across her face, her eyes sparkling with sheer delight.',
    zh: '听到这个激动人心的结果，她一下跳了起来，灿烂的笑容在脸上绽开，眼中闪烁着纯粹的喜悦。',
  },
  {
    emotion: '紧张焦虑',
    basicWord: 'nervous / worried',
    advancedPhrases: [
      'be seized by intense anxiety',
      'heart pounding wildly against one\'s chest',
      'palms sweating and knees trembling',
      'feel butterflies in one\'s stomach',
      'pace back and forth restlessly',
    ],
    actionSentence:
      'With her heart pounding wildly against her chest and palms sweating, she stood frozen behind the curtain, feeling a swarm of butterflies in her stomach.',
    zh: '心脏在胸口剧烈跳动、手心不断冒汗，她僵在幕布后面，心里像揣了无数只乱撞的蝴蝶一样七上八下。',
  },
  {
    emotion: '感动温暖',
    basicWord: 'moved / touched',
    advancedPhrases: [
      'be overwhelmed by a wave of warmth',
      'tears of gratitude welling up in one\'s eyes',
      'feel a lump rising in one\'s throat',
      'words failed to convey one\'s gratitude',
      'wrap one\'s arms tightly around sb.',
    ],
    actionSentence:
      'Overwhelmed by a warm surge of gratitude, he felt a lump rising in his throat, warm tears quietly welling up in his eyes.',
    zh: '一股炽热的感激暖流将他淹没，他喉头一阵哽咽，温热的泪水悄然盈满眼眶。',
  },
  {
    emotion: '愧疚自责',
    basicWord: 'sorry / guilty',
    advancedPhrases: [
      'a wave of guilt and regret washed over sb.',
      'lower one\'s head in deep shame',
      'cheeks flushing with embarrassment',
      'bite one\'s lip tightly',
      'whisper an apology in a trembling voice',
    ],
    actionSentence:
      'Lowering his head in deep shame with cheeks flushing, he bit his lip tightly and whispered a heartfelt apology in a trembling voice.',
    zh: '他羞愧地低下头，脸颊涨得通红，紧紧咬住嘴唇，用微微颤抖的声音低语出一句衷心的道歉。',
  },
  {
    emotion: '震惊愣住',
    basicWord: 'surprised / shocked',
    advancedPhrases: [
      'freeze on the spot in disbelief',
      'jaw dropping open in astonishment',
      'eyes widening in sheer shock',
      'stand rooted to the ground, speechless',
      'be caught completely off guard',
    ],
    actionSentence:
      'Frozen on the spot in utter disbelief, he stood rooted to the ground, his eyes widening and jaw dropping open as he stared at the unexpected gift.',
    zh: '他难以置信地僵在原地，双脚仿佛生了根一般，瞪大双眼、张大了嘴，呆呆盯着那份意外的礼物。',
  },
  {
    emotion: '沮丧绝望',
    basicWord: 'sad / hopeless',
    advancedPhrases: [
      'a heavy cloud of despair hung over sb.',
      'sink into the chair with slumped shoulders',
      'stare blankly at the floor',
      'let out a long, bitter sigh',
      'feel one\'s heart sink to the bottom',
    ],
    actionSentence:
      'Feeling his heart sink to the bottom, he slumped into the chair with drooping shoulders, letting out a long sigh as he stared blankly at the exam paper.',
    zh: '感到心猛地沉到谷底，他垂着肩膀瘫坐进椅子里，盯着考卷茫然发呆，发出了一声长长的叹息。',
  },
  {
    emotion: '坚定鼓起勇气',
    basicWord: 'brave / determined',
    advancedPhrases: [
      'gather / summon up all one\'s courage',
      'a determined gleam flashed in one\'s eyes',
      'clench one\'s fists firmly',
      'take a deep breath and straighten one\'s back',
      'refuse to yield to adversity',
    ],
    actionSentence:
      'Taking a deep breath and clenching his fists firmly, he straightened his back, a determined gleam flashing in his eyes as he stepped forward.',
    zh: '他深吸一口气，紧紧攥起拳头，挺直脊背迈步向前，眼中闪过一道坚定的光芒。',
  },
  {
    emotion: '如释重负',
    basicWord: 'relaxed / relieved',
    advancedPhrases: [
      'breathe / heave a long sigh of relief',
      'a huge weight lifted off one\'s shoulders',
      'tension melting away in an instant',
      'lean back with a soft, relieved smile',
      'feel light-hearted and at ease',
    ],
    actionSentence:
      'Heaving a long sigh of relief, she felt a huge weight lifted off her shoulders, all her tension melting away into a soft smile.',
    zh: '她长长舒了一口气，只觉得肩头千斤重担瞬间卸下，所有紧绷的情绪都在一抹轻柔的微笑中烟消云散。',
  },
];
