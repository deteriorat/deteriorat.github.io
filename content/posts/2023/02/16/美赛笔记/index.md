---
title: 美赛笔记
date: 2023-02-16T10:48:09.000Z
tags: 笔记
---

# 美赛笔记

2023难度排序

**难度：D\>C\>A=E\>B=F，开放度：D=F\>A=B=E\>C。**

另一个 说CEABFD

#### A:受干旱影响的植物群落

感觉是需要对植物群落做建模，然后分析其合理性和在各种情况下的表现。也许可以使用元胞自动机，对各种植物种群赋予不同的参数。

激励模型，微分模型，Lotka-Volterra模型。

群落-物种竞争模型。注意**种内竞争**。

有一个难点在于，植物的生长不能仅看干旱度一个条件，还需要考虑酸碱度等。

生态位宽度

现在的难点在于建立植物生长的模型。ode45？龙格库塔？RK45？用经验数据进行校准拟合

主要是数据比较难找，要是我是读生物的就写这样的论文。

求解方法：里斯-绍德尔理论就是关于[巴拿赫空间](https://baike.baidu.com/item/%E5%B7%B4%E6%8B%BF%E8%B5%AB%E7%A9%BA%E9%97%B4/771548?fromModule=lemma_inlink)上的[全连续算子](https://baike.baidu.com/item/%E5%85%A8%E8%BF%9E%E7%BB%AD%E7%AE%97%E5%AD%90/91516?fromModule=lemma_inlink)与20世纪初对第二类积分方程所建立的[弗雷德霍姆定理](https://baike.baidu.com/item/%E5%BC%97%E9%9B%B7%E5%BE%B7%E9%9C%8D%E5%A7%86%E5%AE%9A%E7%90%86/19127746?fromModule=lemma_inlink)相对应的理论。

香农-维纳多样性，皮尔森均匀度指数，辛普森多样性

物种内部的合作行为

![image-20230218083518991](./image-20230218083518991.png)

TWINSPAN

不同植物选取

草本 灌木 乔木 蕨类 苔藓 以及 特殊植物（如仙人掌）

仙人掌：土壤湿度0.12-0.18,PH6.8-7.0

我们忽略植物个体在不同生长周期的情况，而将植物种群作为一个整体考虑

#### B:管理动物保护区

平衡人和动物，多种政策，分析长期的结果。感觉可以对经济和人与动物的互动分别建模。总的来说还是要预测。

#### C:WORDLE

单词游戏的趋势（包括提交数量和得分分布）预测和因素（给定的单词难度）分析。也许可以用词频来分析。

#### D:联合国目标优先级

也许可以用图论算法，或者神经网络？需要关注很多种信息。

也许可以将各个目标排成一个顺序图，前面是后面的必要条件。

用聚类找贫困国家，用协方差矩阵，典型相关分析，逻辑斯蒂模型，

#### E:光污染

给的信息不多，需要分析光污染指标、污染情况并给出解决策略

# 读论文：岷江上游植被群落特征研究

p3.地球表面的水热条件及其组合是决定植物群落分布的主要因素,致了对于水分梯度与植物群落物种多样性关系的研究存在很大的差异
p4.多样性与海拔梯度格局的关系正相关、负相关或单峰关系在很大程度上依赖于环境变量之间的协变与互作

# 美赛读论文笔记

论文写法的一些总结。

主要来说，很多定义性的东西可以直接上英文百科。

## 1 Introduction

简练优美即可。

### 1.1 problem Background

问题背景，写一些问题现状和解决的意义

### 1.2 Restatement of the problem

问题重述，不要重复内容，可以讲一些我们理解的问题重点在哪些地方以及处理方式

### 1.3 Literature Review

文献评论，这里可以引用一些其他的解决此问题的文献\[引用方法？\]，并说明此处采用的方法的正确性和优势。

### 1.4 Our work \&\& model overview

讲讲自己做的工作，实际上也就是把几个模型拼起来吹一吹。可以放图片说明。

## 2 Assumptions

主要是一些假设，分小点并说明理由。

## 3 Notations

就是一些记号，用表格。一些常用的表示方法可以学一下。

## 4 Vanilla Grid Strategy

讲一下用到的交易策略模型。放伪代码。可以举一些简单的例子。然后放此模型得到的一些（中间）结果。

## 5 Adaptive Periodic Grid Model

假设：

I. Precipitation is the main indicator of the degree of aridity of a region
Explanation: Although the degree of regional aridity is determined by a variety of complex factors, the lack of soil moisture due to reduced rainfall is the decisive indicator affecting the number and abundance of species in the region; therefore, to simplify the problem, we use precipitation as the main indicator to measure the degree of regional aridity.

considering the effect of precipitation on plant communities, we modified the Lotka-Volterra species competition model.

明天任务：

找出几种植物的特征，放到微分方程中计算。

尝试找到降雨量。松潘的。找到了成都的。还得是外网。

蕨类植物的化学计量特征：

C:N 15.69\~39.20

C:P  633.50\~1433.27

N:P  23.40\~84.94

编一些物种数据

pH  H2O  N    P    K

Hydrangea sargentiana

Lotka-Volterra

2.22补充：完结啦，希望结果好一点。准备复习去了。
