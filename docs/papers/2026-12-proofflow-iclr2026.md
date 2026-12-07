# ProofFlow (ICLR 2026) 深度精读：如何用依赖图根治数学证明形式化中的“跳步与结构失真”？

<div class="paper-meta-card">
  <div>
    <span class="paper-tag">ICLR 2026</span>
    <span class="paper-tag">Proof Autoformalization</span>
    <span class="paper-tag">Lean 4</span>
    <span class="paper-tag">AI4Math</span>
  </div>
  <strong>论文标题：</strong>ProofFlow: A Dependency Graph Approach to Faithful Proof Autoformalization<br/>
  <strong>作者团队：</strong>Rafael Cabral, Tuan Manh Do, Yu Xuejun, Wai Ming Tai, Zijin Feng, Xin Shen（Huawei Celia Team &amp; Noah's Ark Lab）<br/>
  <strong>原文与开源：</strong><a href="https://arxiv.org/abs/2510.15981" target="_blank" rel="noreferrer">arXiv:2510.15981</a> · <a href="https://github.com/Huawei-AI4Math/ProofFlow" target="_blank" rel="noreferrer">GitHub (Huawei-AI4Math/ProofFlow)</a>
</div>

> **一句话核心概括**：这篇论文聚焦的不是“让 AI 从零盲搜一道题的证明”，而是如何把**人类已经写好的自然语言数学证明**原汁原味、不走样地翻译成机器可检验的 **Lean 4 形式化代码**——通过“高层引理拆解 + 有向无环依赖图（DAG）物理隔离前提”，彻底堵死大模型在形式化时“绕路抄近道、架空原证明步骤”的漏洞，并能顺带利用反证法揪出人类原稿自身的逻辑瑕疵。

<figure>
  <img src="/images/proofflow/proofflow-01-abstract.png" alt="ProofFlow 论文标题与摘要" />
  <figcaption>图 1：ProofFlow（ICLR 2026）标题、作者团队与核心摘要</figcaption>
</figure>

---

## 一、背景定位：三个极易混淆的概念辨析

在读这篇工作之前，首先要厘清当前 AI4Math 领域里三条截然不同的技术路线（论文第 2 节专门用三段话画出了这张坐标图）：

1. **自动定理证明（ATP，如 `DeepSeek-Prover-V2`、`Goedel-Prover-V2`、`Kimina-Prover`）**
   * **起点是“题目已经被人工写成了 Lean 代码”**。模型只负责把证明里的占位符 `sorry` 填成合法的推理策略（`tactics`），至于怎么证出来的、走哪条路完全不管。
2. **题干形式化与草稿引导证明（Sketch-guided ATP，如 `DSP: Draft, Sketch, and Prove`）**
   * 大多数叫 Autoformalization 的工作其实**只翻译题干（Theorem Statement）**，不翻译证明过程；
   * 而像 `DSP` 或 `Goedel-Prover-V2` 的引导模式虽然用到了自然语言证明草稿，但**草稿本身并不是要被忠实翻译的目标**——它只是作为代码注释插在里面当“路标”，只要最终把总定理证出来就算赢，中间哪怕彻底抛弃了草稿的思路也无所谓。
3. **证明自动形式化（Proof Autoformalization，本文核心任务）**
   * 输入是**自然语言定理 + 人类写好的完整证明**，目标是将其**忠实地（faithfully）**翻译成 Lean 4 证明。数学家写完一段复杂的证明后，往往希望用 Lean 检查自己的每一步推导有没有暗藏漏洞或漏掉隐含条件——如果机器翻译出来的代码根本没按人类的逻辑走，这种验证就失去了意义。

---

## 二、核心痛点：为什么“Lean 编译通过 ≠ 忠实翻译”？

直觉上，把人类证明拆成一步步翻译（如前人在 Isabelle 上探索的 `StepProof`）似乎就能解决问题。但作者一针见血地指出：以往方法**默认把前面所有步骤都暴露为当前步可用的合法前提**，并且直接往低层 `tactics` 上硬翻，这会引发严重的 **结构失真（Structural Drift）** 与 **逻辑抄近道（Shortcuts）**。

<figure>
  <img src="/images/proofflow/proofflow-02-lemma-vs-tactic.png" alt="Tactic 方法与 Lemma 依赖图方法对比" />
  <figcaption>图 2（原文 Figure 1）：传统低层 Tactic 直译法（中）往往用一条自动化策略合并多步推理，破坏原证明脉络；ProofFlow 的高层 Lemma 方法（右）严格镜像原证明步骤及依赖图</figcaption>
</figure>

### 一个直观实例：等差数列里的“死代码摆设”

什么是**结构失真**？通俗地说就是：**每一行代码都零报错编译通过了，最终结论也证出来了，但代码里“谁推出谁”的因果链条变形了，导致人类写的中间核心步骤被彻底架空成了没人调用的废代码。**

看原文第 18 页（Figure 9）给出的一个非常直观的例子：
* **题目**：已知等差数列 $(a_n)$ 满足 $a_1 = 5$、$a_3 = 11$，求证 $a_5 = 17$。
* **人类原稿的 5 步推导链**：
  * `L1`：由等差定义知 $a_3 = a_1 + 2d$
  * `L2`：代入已知数值，得 $11 = 5 + 2d$
  * `L3`：移项化简得 $2d = 6$
  * `L4`：解出公差 $d = 3$
  * `L5`：同时由通项公式有 $a_5 = a_1 + 4d$
  * `TS`（最终结论）：将 $a_1 = 5$ 与刚求出的 **`L4`（$d = 3$）** 代入 `L5`，得 $a_5 = 5 + 4(3) = 17$。

<figure>
  <img src="/images/proofflow/proofflow-04-structural-drift.png" alt="等差数列实例中 DAG 与无 DAG 的结构失真对比" />
  <figcaption>图 3（原文 Figure 9）：上图为 ProofFlow DAG 忠实还原的依赖结构；下图为不限制依赖（noDAG）时的实际证明流向——红色箭头直接绕回题干条件推导最终结论 TS，蓝色虚线处原本对 L4 (d=3) 的依赖被切断，导致 L1～L4 全部沦为废步</figcaption>
</figure>

如果不锁死每一步的可见前提（上图下半部分的 `NoDAG`）：
1. 模型在前面很听话地把 `L1`、`L2`、`L3`、`L4`（$d = 3$）全部翻译成 Lean 代码并证完了；
2. 但在证最后一步 `TS`（$a_5 = 17$）时，因为系统把开头的题干条件 $a_1 = 5, a_3 = 11$ 也摆在了上下文里，Lean 的自动算术策略直接在后台消元（相当于暗算 $2a_3 - a_1 = 22 - 5 = 17$）一步秒出了结论！
3. **后果**：表面上看整篇证明全部通过了机器核验，实际上前面花 4 步求公差的主线成了**纯粹的摆设**。假如这是一个学生写错中间步骤的证明，模型的“绕路抄近道”就会制造出危险的**“伪验证通过”假象**。

---

## 三、方法拆解：ProofFlow 的三阶段架构与“物理前提隔离”

为了同时解决“低层 Tactic 难直接对齐自然语言”和“跨步乱用前提”两大难题，ProofFlow 设计了三阶段接力流水线：

<figure>
  <img src="/images/proofflow/proofflow-03-pipeline.png" alt="ProofFlow 三阶段自动形式化流水线" />
  <figcaption>图 4（原文 Figure 3）：ProofFlow 完整流水线——（1）Graph Builder 构建依赖图并补全自包含陈述；（2）Formalizer 生成带显式入参的独立 Lean 4 引理骨架；（3）Tactic Completer 结合编译器报错闭环补全证明策略</figcaption>
</figure>

### 1. `Graph Builder`：拆解四类节点 + 补全“自包含陈述” + 图体检
推理大模型首先把自然语言定理和证明解析为有向无环图 $G = (V, E)$，并将所有节点严格划分为四个互不相交的集合：

$$V = V_{TC} \cup V_D \cup V_L \cup V_{TS}$$

分别代表 **定理条件（`TC`）**、**额外定义（`D`）**、**中间引理（`L`）** 和 **最终结论（`TS`）**，有向边 $(u, v) \in E$ 表示“证明 $v$ 直接依赖前提 $u$”。

这里有两个非常扎实的工程细节：
* **改写自包含陈述（Self-contained statement）**：自然语言证明里的单句话一旦单独拎出来往往没头没尾（例如原话只有半句 `Since AB = I, then |A||B| = 1`，脱离前文根本不知道 `A, B` 是实数还是什么维度的方阵）。因此每个节点字典都会让 LLM 显式补全“**We assume**（前置条件）+ **Therefore we conclude**（当前结论）”，使得后续单步形式化彻底摆脱对全文上下文的依赖。
* **自动图合法性体检**：程序自动检查是否存在**前向引用**、是否存在**环（cycles）**，以及除最终结论 `TS` 外**每个节点是否都有出边**（防止出现证完却没被使用的悬空节点），不合格则打回让 LLM 修正图结构。

### 2. `Formalizer`：只写带签名的 `by sorry` 引理壳子，锁死入参
这是整篇论文最精妙的一步——它没有顺着一个大证明往下写 `have`（在 Lean 4 中，`have` 会自动把前面所有历史上下文暴露给后面所有步骤），而是把图里的每个节点**单独翻译成一条独立的顶层 `lemma` 声明**，证明体暂时统一填上占位符 `:= by sorry`：

```lean
lemma L2 {n : Type*} [Fintype n] [DecidableEq n]
  {A B : Matrix n n ℝ}
  (TC2 : A * B = 1) :
  Matrix.det A * Matrix.det B = 1 := by
  sorry
```

注意看它的函数签名：**入参列表里只传入了 DAG 允许的直接父节点（如 `TC2`）**。
这样做一石二鸟：
1. **编译器级物理防作弊**：没传进参数列表的步骤在当前 `lemma` 作用域内根本不存在，证明器想偷看前面的条件抄近道也无从下手；
2. **收窄证明搜索空间（Constraining Search Space）**：不给冗余历史步骤，后续证明模型不会被十几个无关假设干扰，既省 Token 又提高了单步证明成功率；同时各个 `lemma` 编译彼此独立，彻底避免了传统逐步写 Tactic 时“一步缩进或语法写错，后面全篇雪崩”的窘境。

### 3. `Tactic Completer`：专用证明大模型做“短距离架桥”
当第 2 步产出的引理签名通过 Lean 4 语法与类型检查后，第 3 步调用专门经强化学习与合成数据训练的定理证明大模型（如 `Goedel-Prover-V2 32B` 或 `DeepSeek-Prover-V2 671B`），结合 Lean 编译器报错闭环重试（主实验采用 `Pass@5`），将每个引理里的 `by sorry` 替换为真正的证明指令（如 `rw [←det_mul, TC2, det_one]`）。

---

## 四、评测体系 `ProofScore` 与“反证否定命题”查错机制

### 1. 三项连乘的一票否决指标：`ProofScore`
为了改变过去“只看能不能编译过”或“拿粗糙 BLEU 测词面重合度”的做法，作者定义了对整篇证明 $n$ 个节点求均值的综合指标（取值 $[0, 1]$）：

$$\text{ProofScore} = \frac{1}{n} \sum_{i=1}^{n} f_i \cdot c_i \cdot \mathbb{I}\big[D_{\text{est}}(v_i) \in \mathcal{D}_{\text{true}}(v_i)\big]$$

求和项内部是严格的三项连乘——任意一步只要有一项为 $0$，该步得分直接归零：
* **结构保真项 $\mathbb{I}[D_{\text{est}}(v_i) \in \mathcal{D}_{\text{true}}(v_i)] \in \{0, 1\}$**：检查实际调用的前置依赖是否匹配标准答案允许的依赖图集合 $\mathcal{D}_{\text{true}}(v_i)$（考虑到如 $1+13+5=14+5=19$ 拆成一步或两步均合理，允许多个等价粒度图）；
* **语法正确项 $c_i \in \{0, 1\}$**：第 3 步填完证明策略后，是否零报错通过 Lean v4.15.0 编译器验证；
* **语义忠实项 $f_i \in [0, 1]$**：防止第 2 步把复杂原命题偷偷篡改成 `1 = 1` 这类极易证明的平凡命题。计算时先将自然语言自包含陈述与 Lean 引理签名拆解为逻辑子组件，由裁判模型逐组件做三档评定（`Perfectly match` / `Minor inconsistency` / `Major inconsistency`），对任何“重大逻辑偏差”实行**零容忍一票否决（直接判 0）**，最后通过 **Sugeno 模糊积分** 聚合出连续分值 $f_i$。

### 2. 四关错误归因与 `Prove Negation` 给人类原稿捉虫

当某个引理节点未能顺利走完流程时，到底是翻译歪了、证明器太弱，还是**人类写的原始数学证明本来就有错**？作者设计了一套四关自动排查机制：

<figure>
  <img src="/images/proofflow/proofflow-05-error-analysis.png" alt="ProofFlow 四关错误检测流程与抓出的人类自然语言证明漏洞实例" />
  <figcaption>图 5：上图（原文 Figure 5）为逐引理四关错误归因流程图；下图（原文 Table 4）为通过“证明否定命题”在真实本科题自然语言证明中抓出的 6 类典型数学漏洞</figcaption>
</figure>

最精彩的设计在第 4 关：当第 2 步语义忠实度过关（$f_i > 0.6$），但第 3 步证明器怎么重试都证不出来时，系统会**把该命题取逻辑否定（Negation），反过来让模型去证它的反面**：
* 一旦**否定命题通过了 Lean 编译器的严格检验**，就铁证实锤**人类写的原始自然语言步骤本身不成立或漏掉了关键前提**（归类为 `NL statement error`）！
* 如上图下半部分（原文 Table 4）所示，这套机制真正在人类证明里抓出了不少极具代表性的漏洞：
  * **代数恒等式算错**：把 $3(a^2 - b^2)(a - b)$ 漏乘系数写成 $(a^2 - b^2)(a - b)$；
  * **遗漏定义域隐含条件**：由复数幅角 $\mathrm{Arg}(z) = \pi/6$ 写极坐标形式时，漏掉了 $z \neq 0$ 的必要前提；
  * **遗漏退化边界**：利用二次多项式判别式推导柯西不等式 $(X \cdot Y)^2 \le |X|^2 |Y|^2$ 时，漏掉了 $Y = 0$ 时二次项退化的情形；
  * **遗漏分析学光滑性假设**：偏微分方程积分出 $v(x, y) = 2xy + 3y + g(x)$ 时，漏写积分函数 $g(x)$ 必须可微。

---

## 五、184 题基准实验与最反直觉的核心发现

针对现有数据集要么只考计算、要么引用外部定理不自包含的问题，作者构建并人工逐题核验了包含 **184 道大学本科数学证明题** 的 **`ProofFlowBench`**（覆盖实分析 42、不等式 36、概率与集合论 31、数论与代数 27、复分析 25、数列与级数 23 共六大板块，平均每题依赖图含 8.4 个节点）。

<figure>
  <img src="/images/proofflow/proofflow-06-results-tables.png" alt="ProofFlowBench 主实验结果与单步错误源拆解表" />
  <figcaption>图 6：上图（原文 Table 1）为 184 题 Pass@5 主实验对比；下图（原文 Table 2）为 1,737 个证明步骤的失败归因拆解</figcaption>
</figure>

结合表 1 与表 2 的实验数据，可以提炼出三个非常值得深思的结论：

### 1. 独立引理架构彻底解决了跨步崩溃，DAG 隔离还能反向提升证明率
* 传统按步续写策略的 `Step Proof` 整篇编译通过率仅有惨烈的 **`0.5%`**（`ProofScore = 0.072`），整篇直译 `Full Proof` 也只有 **`14.1%`**（`ProofScore = 0.123`）；而 `ProofFlow DAG`（Thinking 模式）将整篇完全编译通过率拉升至 **`37.5%`**，`ProofScore` 达到 **`0.545`**。
* 对比消融版 `noDAG`：加上 DAG 前提锁死后，不仅 `ProofScore` 从 `0.417` 跃升到 `0.545`，**单步 Tactic 证明通过率也从 `68.1%` 提升到了 `74.2%`**，输出 Token 反而从 `98.5k` 降到 `94.2k`——实证了“屏蔽无关历史前提能显著帮证明器降噪”。
* 更有意思的是：在关闭 Thinking（弱模型）时，`noDAG` 的纯语法通过率（`4.9%`）反而比 `DAG`（`2.7%`）略高一点，但 `ProofScore` 依然更低——这恰恰抓到了弱模型在正路走不通时偷拿前序条件“抄近道混过编译”的现行。

### 2. 真正的卡脖子瓶颈根本不在“不会证”，而在“翻译走样”！
对比表 1 和表 2 里的一组惊人反差（Thinking 模式下 `ProofFlow DAG` 共 1,737 个步骤）：
* 表 1 中，第 2 步 `Formalizer` 的**语法编译通过率高达 `93.9%`**；
* 但表 2 的错误归因却显示：除了 `53.3%` 完全成功的步骤外，真正卡在第 3 步 `Tactic` 证明器证不出来的只有区区 **`5.6%`**，而**死在第 2 步 `Formalizer` 的比例竟然高达 `38.9%`**！

为什么语法 93.9% 都过了，却有近四成死在 `Formalizer`？
原因非常深刻：**让大模型写出一段“语法合法、能骗过 Lean 编译器的命题签名”很容易，但要写出一段“与人类自然语言原话在数学上严格语义等价的命题签名”极难。** 绝大多数失败都是因为在把自然语言隐含约定转为形式化类型时漏了条件或偏离了原意，被语义忠实度关卡（$f_i \le 0.6$）直接拦截。

---

## 六、个人思考：对数学推理与核验多智能体系统的启发

把 `ProofFlow` 放回更广义的数学推理与教育答疑多智能体设计（例如我们在 [ai-for-education-showcase](https://github.com/mingxuanyan07-lgtm/ai-for-education-showcase) 中探索的多角色证明核验与教学改写工作流）来看，它的三个设计思想具有很强的可迁移性：

1. **核验上下文的“最小必要暴露原则”**：无论是在 Lean 4 形式化还是自然语言证明分步核验中，把全文历史一股脑喂给核验器往往会诱发模型“脑补跳步”。通过显式依赖图（DAG）把长证明切分为输入边界受控的局部子合同，既防幻觉又省预算。
2. **把“命题对齐审计”和“单步推导核验”显式拆开**：正如 `ProofFlow` 中 38.9% 的错误出在题面/步骤的语义偷换而非推导本身，在多智能体数学答疑里，“检查模型是不是偷偷改弱了原题条件（原题对齐检查）”与“检查计算推导对不对”也必须分成两个独立的审计环节。
3. **证不出时主动“构造反例 / 证否定命题”**：面对疑似有误的中间推导步骤，与其让核验模型反复做模糊的正面打分，不如专门派一个挑战角色（Challenger）尝试构造反例或证明其否定命题——一旦反例被精确计算或符号工具坐实，就能给出无可辩驳的硬核错因诊断。

---

### 参考文献
```bibtex
@inproceedings{cabral2026proofflow,
  title     = {ProofFlow: A Dependency Graph Approach to Faithful Proof Autoformalization},
  author    = {Cabral, Rafael and Do, Tuan Manh and Yu, Xuejun and Tai, Wai Ming and Feng, Zijin and Shen, Xin},
  booktitle = {International Conference on Learning Representations (ICLR)},
  year      = {2026},
  url       = {https://arxiv.org/abs/2510.15981}
}
```
