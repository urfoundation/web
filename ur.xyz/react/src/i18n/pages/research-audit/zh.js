// Chinese copy of the security audit page (/zh/research/audit). Keys mirror
// en.js. Cure53's two quotes stay in English on the page; quote1Translation and
// quote2Translation are the translations shown under them.
export default {
    name: "安全审计",
    eyebrow: "研究 · 安全审计",
    metaTitle: "Cure53 安全审计 | UR",
    description: "Cure53 于 2026 年 11 月对 URnetwork 密码学和协议进行的独立安全审计，以及 PDF 格式的完整报告。",
    release: "即时发布",
    heading: "URnetwork 完成与 Cure53 合作的首次独立安全审计，密码学基础获得验证，所有发现的问题均已修复",
    subtitle: "由四名审计员进行的白盒审查验证了 URnetwork 的核心密码学，未发现任何侧信道计时缺陷；已识别的全部九个协议和网络问题均已解决，并经 Cure53 重新验证。",
    dateline: "加利福尼亚州旧金山 - 2026 年 11 月 29 日",
    intro: "Bring Your, Inc. (d.b.a. URnetwork) 是由成员驱动的隐私网络，今天宣布完成其首次独立安全审计，审计由总部位于柏林的安全公司 Cure53 执行。",
    scope: "这次深入的白盒渗透测试和源代码审计于 2026 年 11 月进行，历时两周，共计 22 个审计员日。由四名 Cure53 专家组成的团队审查了 URnetwork 的核心架构，包括其 connect 协议、数据平面、会话加密和对等节点身份机制。",
    highlight: "Cure53 的最终报告强调了 URnetwork 密码学工程的实力，并着重指出其核心安全设计的合理性：",
    quote1Translation: "“底层密码学原语、密钥长度和随机数生成均配置得当。此外，自定义构造满足其文档所述的设计目标，而针对各密码学实现的侧信道测试未发现任何计时缺陷。”",
    concluding: "在对代码库的总结评估中，Cure53 还指出：",
    quote2Translation: "“内部团队显然理解算法选择以及各构造的预期行为。”",
    findings: "与对抗性白盒评估的目标一致，Cure53 在较高层的连接管理、出口过滤和资源处理方面发现了九个可利用的漏洞。URnetwork 工程团队通过实时报告与 Cure53 密切合作，解决了每一项发现，Cure53 也独立验证了全部九个问题均已修复且不再存在。最新发布的版本包含所有修复。",
    colwellQuote: "“我们打造 URnetwork，是为了兑现让每个人都能享有日常加密的承诺。这次审计是我们继续展现透明度、加强开发流程的重要一步。”",
    colwellAttribution: "— Brien Colwell，开发者",
    report: "Cure53 审计报告全文请见 {link}。",
    aboutHeading: "关于 URnetwork",
    aboutBody: "URnetwork 是由成员驱动的隐私网络。URnetwork 不通过集中式数据中心 VPN 服务器路由流量，而是通过参与成员的设备路由用户流量，从而提供去中心化的隐私保护和韧性。了解更多：{site}。",
    mediaHeading: "媒体联系",
    translationLabel: "译文",
};
