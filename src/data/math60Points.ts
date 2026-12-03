import type { MathDiagPoint } from '../types';

/**
 * 人教A版数学必修一 · 深度 60 考点诊断热力图数据
 * 分布：第一章(10) + 第二章(12) + 第三章(14) + 第四章(12) + 第五章(12) = 60 考点
 */
export const MATH_60_POINTS: MathDiagPoint[] = [
  // ===== 第一章 集合与常用逻辑用语 (10点) =====
  { id: 'm60-01', index: 1, chapter: '第一章 集合与逻辑', title: '元素与集合三性（互异性检验）', formula: '$a \\in A$ 且集合元素互不相同', pitfall: '求出参数未代回检验是否重复', gaokaoFreq: '高频必考', unitId: 'math-b1-01' },
  { id: 'm60-02', index: 2, chapter: '第一章 集合与逻辑', title: '描述法识别代表元素（数集 vs 点集）', formula: '$\\{x \\mid y=x^2\\} \\neq \\{y \\mid y=x^2\\}$', pitfall: '把定义域、值域与点集混为一谈', gaokaoFreq: '易错拉分', unitId: 'math-b1-01' },
  { id: 'm60-03', index: 3, chapter: '第一章 集合与逻辑', title: '子集与真子集个数公式', formula: '子集 $2^n$，真子集 $2^n-1$', pitfall: '漏减空集或漏减自身', gaokaoFreq: '高频必考', unitId: 'math-b1-01' },
  { id: 'm60-04', index: 4, chapter: '第一章 集合与逻辑', title: '含参集合包含必判空集', formula: '$A \\subseteq B$ 需先讨论 $A = \\varnothing$', pitfall: '直接列端点不等式漏掉空集解', gaokaoFreq: '易错拉分', unitId: 'math-b1-01' },
  { id: 'm60-05', index: 5, chapter: '第一章 集合与逻辑', title: '交并补混合运算与数轴端点', formula: '$A \\cap B = A \\iff A \\subseteq B$', pitfall: '端点等号取舍未代回检验', gaokaoFreq: '高频必考', unitId: 'math-b1-01' },
  { id: 'm60-06', index: 6, chapter: '第一章 集合与逻辑', title: '德摩根律与韦恩图容斥', formula: '$\\complement_U(A\\cup B)=(\\complement_U A)\\cap(\\complement_U B)$', pitfall: '容斥计数重复减交集', gaokaoFreq: '中频常考', unitId: 'math-b1-01' },
  { id: 'm60-07', index: 7, chapter: '第一章 集合与逻辑', title: '充分必要条件集合转化法', formula: '$P \\subsetneqq Q \\iff p$ 是 $q$ 充分不必要', pitfall: '大推小与小推大方向搞反', gaokaoFreq: '高频必考', unitId: 'math-b1-02' },
  { id: 'm60-08', index: 8, chapter: '第一章 集合与逻辑', title: '倒装句型「$p$ 的充分条件是 $q$」', formula: '$q \\Rightarrow p$', pitfall: '未注意主被动语态导致箭头反向', gaokaoFreq: '易错拉分', unitId: 'math-b1-02' },
  { id: 'm60-09', index: 9, chapter: '第一章 集合与逻辑', title: '全称/存在量词命题的否定', formula: '$\\neg(\\forall x, p(x)) \\iff \\exists x, \\neg p(x)$', pitfall: '改了量词却把 $x$ 的范围也改了', gaokaoFreq: '高频必考', unitId: 'math-b1-02' },
  { id: 'm60-10', index: 10, chapter: '第一章 集合与逻辑', title: '由量词真假反求参数范围', formula: '原命题假 $\\iff$ 否定命题真', pitfall: '恒成立与能成立最值方向混用', gaokaoFreq: '易错拉分', unitId: 'math-b1-02' },

  // ===== 第二章 一元二次函数、方程和不等式 (12点) =====
  { id: 'm60-11', index: 11, chapter: '第二章 不等式与二次', title: '作差比较法与不等式同向可加性', formula: '$a>b, c>d \\Rightarrow a+c>b+d$', pitfall: '对同向不等式直接相减或相除', gaokaoFreq: '中频常考', unitId: 'math-b1-03' },
  { id: 'm60-12', index: 12, chapter: '第二章 不等式与二次', title: '利用线性组合求目标式范围', formula: '用已知整体线性表出目标式', pitfall: '先单独求 $a, b$ 范围再相加导致范围扩大', gaokaoFreq: '易错拉分', unitId: 'math-b1-03' },
  { id: 'm60-13', index: 13, chapter: '第二章 不等式与二次', title: '基本不等式「一正二定三相等」', formula: '$a + b \\ge 2\\sqrt{ab} \\ (a,b>0)$', pitfall: '负数直接套公式不提负号', gaokaoFreq: '高频必考', unitId: 'math-b1-03' },
  { id: 'm60-14', index: 14, chapter: '第二章 不等式与二次', title: '基本不等式「1的代换」乘1法', formula: '$(\\frac{p}{a}+\\frac{q}{b})(ma+nb)$ 展开', pitfall: '分两次用均值且等号不能同取', gaokaoFreq: '高频必考', unitId: 'math-b1-03' },
  { id: 'm60-15', index: 15, chapter: '第二章 不等式与二次', title: '配凑定值与消元求二元最值', formula: '$(x-1) + \\frac{k}{x-1} + 1$', pitfall: '配凑后忘记补回常数项', gaokaoFreq: '易错拉分', unitId: 'math-b1-03' },
  { id: 'm60-16', index: 16, chapter: '第二章 不等式与二次', title: '取不到等号改用对勾函数单调性', formula: '$y = t + \\frac{k}{t}$ 拐点 $t = \\sqrt{k}$', pitfall: '不管 $t$ 范围强行写 $2\\sqrt{k}$', gaokaoFreq: '易错拉分', unitId: 'math-b1-03' },
  { id: 'm60-17', index: 17, chapter: '第二章 不等式与二次', title: '一元二次不等式与韦达定理逆用', formula: '$x_1+x_2=-\\frac{b}{a}, x_1x_2=\\frac{c}{a}$', pitfall: '忘记由解集形态判断开口 $a$ 正负', gaokaoFreq: '高频必考', unitId: 'math-b1-04' },
  { id: 'm60-18', index: 18, chapter: '第二章 不等式与二次', title: '分式与高次穿根法不等式', formula: '$\\frac{f(x)}{g(x)} \\le 0 \\iff f(x)g(x) \\le 0$ 且 $g(x) \\neq 0$', pitfall: '直接两边乘分母或漏掉分母不为零', gaokaoFreq: '高频必考', unitId: 'math-b1-04' },
  { id: 'm60-19', index: 19, chapter: '第二章 不等式与二次', title: '含参二次不等式分类讨论（开口与两根）', formula: '讨论 $a=0, a>0, a<0$ 与 $x_1, x_2$ 大小', pitfall: '漏掉两根相等时解集为 $\\varnothing$', gaokaoFreq: '易错拉分', unitId: 'math-b1-04' },
  { id: 'm60-20', index: 20, chapter: '第二章 不等式与二次', title: '$\\mathbb{R}$ 上二次恒成立问题', formula: '$a=0$ 单独验，或 $a>0, \\Delta<0$', pitfall: '漏验二次项系数 $a=0$', gaokaoFreq: '高频必考', unitId: 'math-b1-04' },
  { id: 'm60-21', index: 21, chapter: '第二章 不等式与二次', title: '闭区间恒成立（参变分离法）', formula: '$a \\ge g(x) \\iff a \\ge g(x)_{\\max}$', pitfall: '除变元未判符号或求错区间最值', gaokaoFreq: '高频必考', unitId: 'math-b1-04' },
  { id: 'm60-22', index: 22, chapter: '第二章 不等式与二次', title: '二次函数动轴定区间/定轴动区间最值', formula: '比较对称轴 $x=-\\frac{b}{2a}$ 与区间端点及中点', pitfall: '最大值看远端、最小值看轴位置易混', gaokaoFreq: '易错拉分', unitId: 'math-b1-04' },

  // ===== 第三章 函数的概念与性质 (14点) =====
  { id: 'm60-23', index: 23, chapter: '第三章 函数概念与性质', title: '具体函数定义域求法', formula: '分母 $\\neq 0$、偶次根 $\\ge 0$、$0^0$ 无意义', pitfall: '定义域写成不等式而未写成集合/区间', gaokaoFreq: '高频必考', unitId: 'math-b1-05' },
  { id: 'm60-24', index: 24, chapter: '第三章 函数概念与性质', title: '抽象函数定义域双原则', formula: '定义域指 $x$，同 $f$ 括号同范围', pitfall: '把 $x$ 范围直接当成内层表达式范围', gaokaoFreq: '易错拉分', unitId: 'math-b1-05' },
  { id: 'm60-25', index: 25, chapter: '第三章 函数概念与性质', title: '同一函数判定（定义域+对应法则）', formula: '$\\sqrt{x^2} = |x| \\neq x$', pitfall: '化简解析式改变了原定义域', gaokaoFreq: '中频常考', unitId: 'math-b1-05' },
  { id: 'm60-26', index: 26, chapter: '第三章 函数概念与性质', title: '换元法/配凑法求函数解析式', formula: '令 $t = g(x)$ 反解 $x$ 并标明 $t$ 范围', pitfall: '写完 $f(t)$ 忘记注明定义域限制', gaokaoFreq: '高频必考', unitId: 'math-b1-05' },
  { id: 'm60-27', index: 27, chapter: '第三章 函数概念与性质', title: '方程组法求对称解析式', formula: '用 $-x$ 或 $\\frac{1}{x}$ 替换构造联立方程', pitfall: '替换时右边常数项误变号或漏换', gaokaoFreq: '中频常考', unitId: 'math-b1-05' },
  { id: 'm60-28', index: 28, chapter: '第三章 函数概念与性质', title: '分段函数求值与解分段方程/不等式', formula: '逐段代入并检验解是否落在该段', pitfall: '算出解不验分段条件导致增根', gaokaoFreq: '高频必考', unitId: 'math-b1-05' },
  { id: 'm60-29', index: 29, chapter: '第三章 函数概念与性质', title: '分离常数法求分式函数值域', formula: '$\\frac{cx+d}{ax+b} = \\frac{c}{a} + \\frac{k}{ax+b}$', pitfall: '在限定区间内误当成全实数反比例', gaokaoFreq: '高频必考', unitId: 'math-b1-05' },
  { id: 'm60-30', index: 30, chapter: '第三章 函数概念与性质', title: '单调性定义证明与等价变式', formula: '$(x_1-x_2)[f(x_1)-f(x_2)] > 0$', pitfall: '把两个单调区间用 $\\cup$ 并起来写（应用「和」/逗号）', gaokaoFreq: '高频必考', unitId: 'math-b1-06' },
  { id: 'm60-31', index: 31, chapter: '第三章 函数概念与性质', title: '复合函数单调性「同增异减」', formula: '先定定义域，再判内外层单调', pitfall: '不先求定义域就写单调区间', gaokaoFreq: '高频必考', unitId: 'math-b1-06' },
  { id: 'm60-32', index: 32, chapter: '第三章 函数概念与性质', title: '分段函数全局单调三条件', formula: '左单调 + 右单调 + 接口处衔接', pitfall: '漏列分界点大小不等式', gaokaoFreq: '易错拉分', unitId: 'math-b1-06' },
  { id: 'm60-33', index: 33, chapter: '第三章 函数概念与性质', title: '奇偶性判定（定义域对称优先）', formula: '$f(-x)=-f(x)$ 奇，$f(-x)=f(x)$ 偶', pitfall: '未看定义域 $[a, b]$ 是否对称就下结论', gaokaoFreq: '高频必考', unitId: 'math-b1-06' },
  { id: 'm60-34', index: 34, chapter: '第三章 函数概念与性质', title: '利用奇偶性求对称区间解析式', formula: '设 $x<0 \\Rightarrow -x>0$ 代入已知段', pitfall: '把 $f(-x) = -f(x)$ 的负号漏乘某一项', gaokaoFreq: '高频必考', unitId: 'math-b1-06' },
  { id: 'm60-35', index: 35, chapter: '第三章 函数概念与性质', title: '奇偶+单调解抽象函数不等式（脱 $f$）', formula: '偶函数 $f(u)<f(v) \\iff f(|u|)<f(|v|)$', pitfall: '偶函数忘记加绝对值直接脱 $f$', gaokaoFreq: '高频必考', unitId: 'math-b1-06' },
  { id: 'm60-36', index: 36, chapter: '第三章 函数概念与性质', title: '幂函数 $y=x^\\alpha$ 图像与过定点 $(1,1)$', formula: '$\\alpha>0$ 过 $(0,0)$ 增；$\\alpha<0$ 在 $(0,+\\infty)$ 减', pitfall: '幂函数系数必须为 $1$（$2x^2$ 不是幂函数）', gaokaoFreq: '中频常考', unitId: 'math-b1-06' },

  // ===== 第四章 指数函数与对数函数 (12点) =====
  { id: 'm60-37', index: 37, chapter: '第四章 指数与对数函数', title: '根式与分数指数幂互化运算', formula: '$\\sqrt[n]{a^m} = a^{\\frac{m}{n}}, \\sqrt{a^2} = |a|$', pitfall: '偶次方根开方忘记加绝对值', gaokaoFreq: '中频常考', unitId: 'math-b1-07' },
  { id: 'm60-38', index: 38, chapter: '第四章 指数与对数函数', title: '指数函数单调性与恒过定点 $(0,1)$', formula: '$y = a^{x-h} + k$ 过定点 $(h, k+1)$', pitfall: '讨论底数 $a$ 未分 $a>1$ 与 $0<a<1$', gaokaoFreq: '高频必考', unitId: 'math-b1-07' },
  { id: 'm60-39', index: 39, chapter: '第四章 指数与对数函数', title: '对数恒等式与加减乘除法则', formula: '$\\log_a(MN)=\\log_a M+\\log_a N, a^{\\log_a N}=N$', pitfall: '错用 $\\log_a(M+N)=\\log_a M+\\log_a N$', gaokaoFreq: '高频必考', unitId: 'math-b1-07' },
  { id: 'm60-40', index: 40, chapter: '第四章 指数与对数函数', title: '换底公式与连乘化简', formula: '$\\log_a b = \\frac{\\ln b}{\\ln a}, \\log_{a^m} b^n = \\frac{n}{m}\\log_a b$', pitfall: '把底数指数 $m$ 提出来当分子而不是分母', gaokaoFreq: '高频必考', unitId: 'math-b1-07' },
  { id: 'm60-41', index: 41, chapter: '第四章 指数与对数函数', title: '对数函数单调性与真数大于零', formula: '$y=\\log_a(x-h)+k$ 过 $(h+1, k)$', pitfall: '解对数不等式漏写「真数 $>0$」', gaokaoFreq: '高频必考', unitId: 'math-b1-07' },
  { id: 'm60-42', index: 42, chapter: '第四章 指数与对数函数', title: '指对数大小比较（中间值 $0, 1, \\frac{1}{2}$）', formula: '先分正负再比 $1$，同底单调异底搭桥', pitfall: '底数在 $(0,1)$ 间却按递增比大小', gaokaoFreq: '高频必考', unitId: 'math-b1-07' },
  { id: 'm60-43', index: 43, chapter: '第四章 指数与对数函数', title: '指对复合函数奇偶性（经典 $\\ln\\frac{1+x}{1-x}$）', formula: '$f(x)=\\ln\\frac{1+x}{1-x}$ 与 $\\frac{2^x-1}{2^x+1}$ 为奇函数', pitfall: '不识别经典奇函数模型盲目硬算', gaokaoFreq: '易错拉分', unitId: 'math-b1-07' },
  { id: 'm60-44', index: 44, chapter: '第四章 指数与对数函数', title: '指对型二次换元求值域与最值', formula: '设 $t = 2^x > 0$ 或 $t = \\log_2 x$', pitfall: '设 $t=a^x$ 后漏写 $t>0$ 的范围', gaokaoFreq: '高频必考', unitId: 'math-b1-07' },
  { id: 'm60-45', index: 45, chapter: '第四章 指数与对数函数', title: '互为反函数的指对图像关于 $y=x$ 对称', formula: '$y=a^x$ 与 $y=\\log_a x$ 交点对称', pitfall: '不知 $x_1+x_2$ 利用对称点秒算', gaokaoFreq: '易错拉分', unitId: 'math-b1-08' },
  { id: 'm60-46', index: 46, chapter: '第四章 指数与对数函数', title: '零点存在定理判定零点区间', formula: '连续且 $f(a)f(b)<0 \\Rightarrow$ 至少一零点', pitfall: '把零点写成坐标点 $(x_0, 0)$', gaokaoFreq: '高频必考', unitId: 'math-b1-08' },
  { id: 'm60-47', index: 47, chapter: '第四章 指数与对数函数', title: '数形结合判断方程实根个数', formula: '$f(x)=a$ 根个数 = 图像与 $y=a$ 交点数', pitfall: '图像渐近线与端点的开闭画错', gaokaoFreq: '高频必考', unitId: 'math-b1-08' },
  { id: 'm60-48', index: 48, chapter: '第四章 指数与对数函数', title: '对数绝对值型等高线问题（$ab=1$）', formula: '$|\\ln a|=|\\ln b| (a<b) \\Rightarrow ab=1$', pitfall: '不会消元把双变量转化为单变量函数', gaokaoFreq: '易错拉分', unitId: 'math-b1-08' },

  // ===== 第五章 三角函数 (12点) =====
  { id: 'm60-49', index: 49, chapter: '第五章 三角函数', title: '弧度制与扇形弧长面积公式', formula: '$l = |\\alpha| r, S = \\frac{1}{2}lr = \\frac{1}{2}|\\alpha|r^2$', pitfall: '把角度制 $60^\\circ$ 直接代入弧度公式', gaokaoFreq: '中频常考', unitId: 'math-b1-09' },
  { id: 'm60-50', index: 50, chapter: '第五章 三角函数', title: '任意角三角函数坐标定义与象限符号', formula: '$\\sin\\alpha=\\frac{y}{r}, \\cos\\alpha=\\frac{x}{r}, \\tan\\alpha=\\frac{y}{x}$', pitfall: '终边在射线 $y=kx$ 上漏分象限讨论', gaokaoFreq: '高频必考', unitId: 'math-b1-09' },
  { id: 'm60-51', index: 51, chapter: '第五章 三角函数', title: '同角平方关系与知一求二', formula: '$\\sin^2\\alpha+\\cos^2\\alpha=1$', pitfall: '开方不结合角所在象限定正负', gaokaoFreq: '高频必考', unitId: 'math-b1-09' },
  { id: 'm60-52', index: 52, chapter: '第五章 三角函数', title: '齐次分式弦切互化（补 $1=\\sin^2+\\cos^2$）', formula: '同除 $\\cos\\alpha$ 或 $\\cos^2\\alpha$ 化为 $\\tan\\alpha$', pitfall: '非分式二次齐次忘记除以 $1$', gaokaoFreq: '高频必考', unitId: 'math-b1-09' },
  { id: 'm60-53', index: 53, chapter: '第五章 三角函数', title: '$\\sin\\alpha \\pm \\cos\\alpha$ 与 $\\sin\\alpha\\cos\\alpha$ 互求', formula: '$(\\sin\\alpha \\pm \\cos\\alpha)^2 = 1 \\pm 2\\sin\\alpha\\cos\\alpha$', pitfall: '求 $\\sin\\alpha - \\cos\\alpha$ 未判正负直接取正', gaokaoFreq: '易错拉分', unitId: 'math-b1-09' },
  { id: 'm60-54', index: 54, chapter: '第五章 三角函数', title: '诱导公式与整体配角法', formula: '奇变偶不变，符号看象限', pitfall: '判符号时未将 $\\alpha$ 视作锐角', gaokaoFreq: '高频必考', unitId: 'math-b1-09' },
  { id: 'm60-55', index: 55, chapter: '第五章 三角函数', title: '两角和差公式与拆角配角技巧', formula: '$\\beta = (\\alpha+\\beta)-\\alpha, \\ 2\\alpha=(\\alpha+\\beta)+(\\alpha-\\beta)$', pitfall: '余弦和差展开加减号记反', gaokaoFreq: '高频必考', unitId: 'math-b1-10' },
  { id: 'm60-56', index: 56, chapter: '第五章 三角函数', title: '二倍角公式与降幂升角公式', formula: '$\\cos 2\\alpha = 2\\cos^2\\alpha - 1 = 1 - 2\\sin^2\\alpha$', pitfall: '降幂公式忘记除以 $2$ 或正负号写反', gaokaoFreq: '高频必考', unitId: 'math-b1-10' },
  { id: 'm60-57', index: 57, chapter: '第五章 三角函数', title: '辅助角公式合一变形', formula: '$a\\sin x + b\\cos x = \\sqrt{a^2+b^2}\\sin(x+\\varphi)$', pitfall: '$\\sin x - \\sqrt{3}\\cos x$ 错配成 $+\\frac{\\pi}{3}$', gaokaoFreq: '高频必考', unitId: 'math-b1-10' },
  { id: 'm60-58', index: 58, chapter: '第五章 三角函数', title: '三角函数图像平移与伸缩变换', formula: '平移只改单 $x$：$\\omega(x \\pm \\Delta)$', pitfall: '先伸缩后平移忘记提取系数 $\\omega$', gaokaoFreq: '易错拉分', unitId: 'math-b1-10' },
  { id: 'm60-59', index: 59, chapter: '第五章 三角函数', title: '由图像求 $A, \\omega, \\varphi$ 解析式', formula: '振幅定 $A$，周期定 $\\omega$，五点最值点定 $\\varphi$', pitfall: '代入零点求 $\\varphi$ 未区分上升零点与下降零点', gaokaoFreq: '高频必考', unitId: 'math-b1-10' },
  { id: 'm60-60', index: 60, chapter: '第五章 三角函数', title: '$y=A\\sin(\\omega x+\\varphi)$ 整体代换求对称、单调与区间值域', formula: '令 $t = \\omega x + \\varphi$，先算 $t$ 区间再查图像', pitfall: '只代区间两端点求值域，忽略中间波峰波谷', gaokaoFreq: '高频必考', unitId: 'math-b1-10' },
];
