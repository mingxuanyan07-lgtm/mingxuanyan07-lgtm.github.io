# 论文精读专栏

本专栏记录我在 **AI4Math（数学人工智能）**、**自动形式化（Autoformalization）**、**形式化证明优化** 与 **大模型可控性 / 多智能体核验** 方向的深度阅读笔记。每篇笔记围绕核心痛点、形式化定义、工程流水线、关键实验反差以及对多智能体推理系统的启发进行拆解。

---

## 2026 年文献笔记

### 1. [ProofFlow: A Dependency Graph Approach to Faithful Proof Autoformalization](/papers/2026-12-proofflow-iclr2026)

<div class="paper-meta-card">
  <div>
    <span class="paper-tag">ICLR 2026</span>
    <span class="paper-tag">Proof Autoformalization</span>
    <span class="paper-tag">Lean 4</span>
    <span class="paper-tag">DAG Dependency</span>
  </div>
  <strong>作者：</strong>Rafael Cabral, Tuan Manh Do, Yu Xuejun, Wai Ming Tai, Zijin Feng, Xin Shen（Huawei Celia Team &amp; Huawei Noah's Ark Lab）<br/>
  <strong>核心看点：</strong>提出将自然语言数学证明拆解为有向无环依赖图（DAG）并映射为显式传参的独立 Lean 4 引理（<code>by sorry</code> 占位 + 定理证明器补全），配合统一指标 <code>ProofScore</code> 与 184 题本科证明基准 <code>ProofFlowBench</code>，揭示当前自动形式化的真正瓶颈并非策略搜索（仅占错误 5.6%），而是自然语言到形式化签名的语义保真（占错误 38.9%）。
</div>
