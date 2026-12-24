---
title: UR 矿工与 Orchid | UR
description: 将 Bittensor SN25 上的 UR 矿工与 Orchid 提供者对比：你运行什么、奖励如何确定、质押、开源以及你承载谁的流量。
published: 2026-11-18
---

# UR 矿工与 Orchid 对比

事实核查于 2026-11-18。

本页只比较机制：不提供任一网络的收益数字、预测或代币价格。Orchid 的事实来自 [Orchid 文档](https://docs.orchid.com/en/latest/)、[Orchid 代码仓库](https://github.com/OrchidTechnologies/orchid)和 [Orchid 隐私政策](https://www.orchid.com/privacy-policy)。关于 UR 的事实来自[运行矿工](/docs/miner)、[通过挖矿获得报酬](/docs/miner/rewards)和[研究方法](/research/methodology)。另请参阅[所有网络对比](/docs/compare)。[挖矿 Bittensor SN25](/miners)在一处介绍了 UR 这一方。

## 并列对比

| | UR 矿工 | Orchid |
| --- | --- | --- |
| 你运行什么 | 在一台保持在线的 Linux、macOS 或 Windows 电脑上运行 `provider` 程序，需要一个稳定的公网地址，并为其扩展器开放入站 TCP 端口 443 | 在 Orchid 的 Ethereum 目录中登记的提供者服务器；未见文档说明硬件要求 |
| 其他要求 | 一个网络运营商账户和一个 Bittensor coldkey | 在目录中质押 OXT |
| 奖励如何确定 | 分得子网矿工发行的一部分，与已完成流量成正比；付费流量和免费流量获得同样的收益 | 用户通过概率性纳米支付向提供者付款；提供者按质押加权随机选出 |
| 支付资产 | α ($UR)，作为你 coldkey 上的原生 α 质押 | 除纳米支付外未见文档说明 |
| 钱包或 KYC | 一个通过签名声明证明归你所有的 Bittensor coldkey；所引用页面未描述身份核验 | 一个 Ethereum 账户；未见文档说明身份核验 |
| 开源客户端 | 指南基于 GitHub 上的 `sn/miner` 源代码 | 是，AGPL-3.0 |
| 你承载的流量 | 作为网络运营商的出口，为其承载互联网流量 | Orchid VPN 用户的流量 |
| 谁承担责任 | 本页引用的页面未涉及；请阅读你的运营商的条款 | 未见文档说明 |
| 数据与卸载 | 矿工把其身份和钱包历史保存在 `~/.urnetwork` 中；所引用页面未涉及卸载 | Orchid 表示不收集个人数据；清除应用数据即删除其唯一副本 |

## 奖励机制的差异

一个处于运营商池中的 UR 矿工按其已完成的使用字节数，成比例地获得池的一部分。验证者测量这些工作；不存在按字节计算的价格。奖励按周期计算，在主网上约为一周，之后再领取。

Orchid 是一个 VPN 提供者市场，而不是住宅带宽共享应用。提供者质押 OXT，并通过按质押加权的随机选择竞争请求。用户使用链下的彩票式票据付款，提供者在提供服务前会核验这些票据。

## Orchid 的优势

- **明确的许可证：** 代码仓库采用 AGPL-3.0。
- **数据处理说明清楚：** Orchid 的隐私政策称其不收集个人数据。

## 你要放弃什么

- 命令行设置、开放端口，以及一份签名的 Bittensor 钱包声明。
- 每个周期结束后领取，并使用持有少量 TAO 用作 gas 的中继密钥提交。
- 你无法为自己的带宽定价。
- 本页引用的页面没有说明谁对出口流量负责；你的运营商的条款会说明。

## UR 的不同之处

UR 公开它如何衡量网络变更，包括被否决的结果：请参阅[研究方法](/research/methodology)。
