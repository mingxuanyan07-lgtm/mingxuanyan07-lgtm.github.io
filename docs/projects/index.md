# 研究与开源项目

## AI for Education：面向大学数学答疑的多智能体求解、证明核验与教学系统

<div class="paper-meta-card">
  <div>
    <span class="paper-tag">Multi-Agent Orchestration</span>
    <span class="paper-tag">Mathematical Verification</span>
    <span class="paper-tag">Pedagogical Generation</span>
    <span class="paper-tag">Python / PowerShell</span>
  </div>
  <strong>公开仓库：</strong><a href="https://github.com/mingxuanyan07-lgtm/ai-for-education-showcase" target="_blank" rel="noreferrer">github.com/mingxuanyan07-lgtm/ai-for-education-showcase</a>
</div>

### 项目背景与目标
在大学高等数学、线性代数、实分析与概率论等课程答疑场景中，单次直接调用大语言模型常面临两难困境：**强推理模型生成的证明草稿可能暗藏跳步、条件遗漏或局部算术失误；而在面向学生改写为通俗教学讲义时，二次润色又极易破坏原证明的数学严密性。**

本项目围绕这一核心矛盾，设计并实现了一套**“求解证明合同与外层教学表达解耦、全链路证据可回溯”**的多智能体协作与评测框架。

### 核心工程设计

1. **分阶段多角色编排与内容哈希绑定**
   * 将工作流拆分为：**求解生成 → 独立会话挑战核验 → 按反馈有界修订 → 面向学习者的中文教学整理 → 教学改写数学复核 → 终审归档**。
   * 引入基于 SHA-256 的输入输出绑定、命题主线合同与共享调用预算管理，确保下游教学整理严格锚定已获核验的证明，不在润色阶段篡改结论或放宽前提假设。

2. **受限符号与精确计算审计**
   * 宿主环境按显式允许列表（Allowlist）执行受限精确计算与代数核验，解决纯文本模型在复杂符号化简、边界代入与反例检验上的脆弱性；未完成的必需计算或未解决的审阅分歧不得冒充内部通过。

3. **异常恢复与静态离线排版交付**
   * 具备检查点恢复、限次传输重试以及“教学润色失败时自动保留已验证证明安全降级交付”的工程韧性设计。
   * 内置基于本地 KaTeX 转静态 MathML 的离线阅读生成管线，无需外部 CDN 脚本即可渲染复杂多行数学公式与对比报告。

4. **五维独立外部评测与跨平台 CI 验证**
   * 建立统一评测协议，分别从**数学准确性、教学清晰度、互动引导、系统可靠性与调用成本**五个维度独立报告（不将内部核验信号混同于外部独立盲审）。
   * 公开展示版仓库配备跨平台 GitHub Actions 持续集成（Windows 与 Ubuntu 双平台 350+ 项自动化测试与离线宿主合同回归验证全部通过）。
