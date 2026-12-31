// 史料按出处与文本用途分别著录。各文献卡另列俄文原文的逐条链接。
{
const len=p=>'https://www.marxists.org/archive/lenin/works/'+p+'.htm'
const st=p=>'https://www.marxists.org/reference/archive/stalin/works/'+p+'.htm'
const tr=p=>'https://www.marxists.org/archive/trotsky/'+p+'.htm'
const rus=i=>'https://istmat.org/node/'+i
const cam='https://www.cambridge.org/core/books/abs/leon-trotsky-and-the-politics-of-economic-isolation/'
window.VOL2_REFS={
 ...Object.fromEntries(['ussr','national','equality','unity','tax','china','comintern','body','hegel','lacan','zizek','repeat'].map(k=>[k,window.REFS[k]])),
 last:['列宁 · 1922 年 12 月至 1923 年 1 月','给代表大会的信，含 1 月 4 日补充',len('1922/dec/testamnt/congress'),'逐日口授的几段文字。留意中央委员会人数、阶级联盟、斯大林与托洛茨基三者的关系。'],
 chron:['列宁生平资料 · 1923','最后几篇文章的口授、发表和疾病时间表',len('lifework/worklife/1923'),'区分口授日与公开发表日。'],
 will:['International Review of Social History · 剑桥大学出版社','托洛茨基致克鲁普斯卡娅的一封信 · 1927 年 5 月 17 日及编者考证','https://www.cambridge.org/core/services/aop-cambridge-core/content/view/C5A5DAF8E5D4D913B5601DE9CCE20D67/S0020859000004223a.pdf/a-letter-from-trotsky-to-krupskaya-17-may-1927.pdf#page=2','参见编者对 1924 年 5 月 22 日讨论如何传达列宁信件的重建。'],
 calendar:['俄罗斯总统图书馆','列宁生平与逝世时间','https://www.prlib.ru/history/619187','生平年表，只用于核对日期。'],
 diary:['列宁 · 1923 年 1 月 2 日','日记摘录 · 含识字统计表',len('1923/jan/02'),'表据 1922 年出版的《俄国的识字情况》。单位为每千人，保留原表分区，不能外推为苏联全境学龄儿童的数据。'],
 coop:['列宁 · 1923 年 1 月 4、6 日','论合作社',len('1923/jan/06'),'关注贷款、参与是否出于自愿，以及列宁认为必要的政治和所有制前提。'],
 fewer:['列宁 · 1923 年 3 月 2 日','宁肯少些，但要好些',len('1923/mar/02'),'联系机关质量、工农联盟、工业化的节约和国际前景。'],
 culture:['中国社会科学网','列宁“两种民族文化”理论对文化遗产的转化意义','https://www.cssn.cn/ztzl/ztzl_skwzg/ggfy/llgj/202310/t20231013_5690238.shtml','关于文化建设与取得政权先后次序的讨论。'],
 industry:['托洛茨基 · 1923 年 4 月','关于工业的提纲',tr('1923/04/industry'),'检查关于成本、价格与农业购买力的主张，避免以日后的政治标签代替他的经济方案。'],
 scissors:['М. М. Лифиц · 苏联商业史','《苏维埃商业三十年》印页 36—37','https://istmat.org/files/uploads/35584/lific_m.m._sovetskaya_torgovlya_za_30_let.pdf#page=22','记录 1923/24 年度几种工业品批发价格降幅。后出的苏联总结带有政策辩护倾向，零售端的体验另需材料。'],
 course:['托洛茨基 · 1923 年 12 月 8 日','新方针 · 给党内会议的一封信',tr('1923/newcourse/x01'),'把机关同党内各代人的关系放到争论中心。'],
 forty:['1923 年反对派文件选编','关于党内状况的讨论 · 提案与决议','https://www.marxists.org/history/etol/document/ilo/1923-lo/ch03.htm','结合十月声明与随后内部讨论，区分联署人、另致信者和不同保留意见。'],
 german:['Arnulf Scriba · 德国历史博物馆','1923 年的“德国十月”','https://www.dhm.de/lemo/kapitel/weimarer-republik/innenpolitik/deutscher-oktober-1923','萨克森、图林根和汉堡在同一危机中的不同走向。'],
 revise:['斯大林 · 1926 年 1 月','论列宁主义的几个问题 · 第六节',st('1926/01/25'),'作者回顾 1924 年初版的两个公式，并承认改写其一。应同当时的论敌和其他版本对读。'],
 domestic:['斯大林 · 1925 年 4 月 16 日','致全苏第一次无产阶级大学生代表会议',st('1925/04/16'),'把社会主义建设的可能同抵御干涉的保证分开。'],
 xiv:['斯大林 · 1925 年 12 月 18 日起','十四大政治报告及结论',st('1925/12/18'),'留意设备进口、农业、工业能力和党内分歧的关系。'],
 block:['斯大林 · 1926 年 11 月','共产国际执委会第七次扩大全会材料',st('1926/11/22'),'关于反对派结盟的多数派叙事。需和反对派自述相互校验。'],
 xv:['斯大林 · 1927 年 12 月','十五大政治报告及结论',st('1927/12/02'),'领导层对经济、农村和反对派的公开定性。'],
 home:['Richard B. Day · 剑桥大学出版社','托洛茨基与经济孤立的政治 · 一国社会主义',cam+'socialism-in-one-country/EE855147A21D78F72715ADF294543574','章节摘要。戴强调布哈林为这一主张提供了国内经济论证。'],
 abroad:['Richard B. Day · 剑桥大学出版社','托洛茨基与经济孤立的政治 · 托洛茨基的替代方案',cam+'trotskys-alternative/58620C16721F4119E289C8A6738FD824','章节摘要。争论关系到资本稀缺和世界市场，不能简化为谁更乐观。'],
 inter:['托洛茨基 · 1928','共产国际纲领草案批判 · 生产力与国界',tr('1928/3rd/ti03'),'这是 1928 年回看前几年争论的文字，不冒充 1924 年当场的答辩。'],
 joint:['联合反对派 · 1927','联合反对派纲领 · 第三、四章等','https://www.marxists.org/archive/trotsky/1927/opposition/opposition.pdf#page=15','对照其税收、工业投资、农产品和工业品价格建议。纲领代表多个签署者，并非一个人的意见。'],
 front:['托洛茨基 · 1927 年 4 月 3 日','中国革命中的阶级关系',tr('1927/04/china'),'文章写于上海四一二之前，所据英译后来发表。集中讨论组织独立与结盟能否并存。'],
 wuhan:['斯大林 · 1927 年 4 月 21 日','中国革命问题',st('1927/04/21'),'上海政变后，作者仍在武汉国民党内部寻找革命联盟。'],
 cn:['中共中央党史和文献研究院','共产国际与中国革命','https://www.dswxyjy.org.cn/n1/2019/0617/c427165-31158436.html','中国党史研究中的回顾，结合国共合作与共产国际政策演变阅读。'],
 cnDate:['湖南省工信厅党史资料','中共党史大事记简表 · 1927 年','https://gxt.hunan.gov.cn/gxt/syzt/dsxxjy/dsydyy/dsdsj/202103/t20210329_15076528.html','用以核对上海与武汉政治分裂的先后。'],
 balance:['International Review of Social History · 剑桥大学出版社','红旗下的血迹 · 第一个社会主义国家的原始积累','https://www.cambridge.org/core/journals/international-review-of-social-history/article/blood-on-the-red-banner-primitive-accumulation-in-the-worlds-first-socialist-state/8B6D5DB086D968F16273E80A364CB346','一种强调城乡交换与积累压力的解释。与哈里森关于政策可调整性的讨论对照。'],
 harrison:['Mark Harrison · 华威大学','新经济政策还能否经营得更好？ · 参见论文第 5 页','https://wrap.warwick.ac.uk/id/eprint/254/1/WRAP_Harrison_7470248-271008-ep80postprint.pdf#page=5','对比粮价与畜产品的相对收益，并检视新经济政策是否注定崩溃。'],
 goods:['Journal of Institutional Economics · 剑桥大学出版社','俄国作为大国 · 第一部分，参见新经济政策段落','https://www.cambridge.org/core/journals/journal-of-institutional-economics/article/russia-as-a-great-power-from-1815-to-the-present-day-part-1/266C39E2BCF07078CC2D83A9DFC269D8','商品荒和价格政策怎样改变农户交粮选择。'],
 choice:['中国社会科学网','马克思主义基本原理的创造性运用与创新性发展','https://www.cssn.cn/mkszy/mkszy_mkszyjbll/202207/t20220728_5433112.shtml','有关收购危机、李可夫与布哈林主张的中文讨论。文中对后果的评价是作者判断。'],
 jan:['联共（布）中央 · 1928 年 1 月 5 日','给各党组织的粮食收购指令',rus(28730),'1 月 6 日发出。见催缴税费、保险和预付货款等条。'],
 siberia:['西伯利亚会议后致斯大林、瑟尔佐夫的信 · 1928 年 1 月 19 日','关于对持粮者适用刑法第 107 条的异议',rus(28748),'题名为斯大林赴西伯利亚征购，正文却包含写给他的异议信。'],
 police:['国家政治保卫总局经济管理局 · 1928 年 1 月 23 日','1927/28 年度粮食收购工作第 9 号汇报',rus(53977),'沃罗涅日、萨拉托夫等地的布匹兑粮和凭证转售。观察者带有治安与阶级分类的预设。'],
 tractor:['国家政治保卫总局 · 1928 年 2 月','1928 年 1 月苏联政治状况综述',rus(25758),'沃罗涅日的拖拉机要求由政治警察转述，不是农户访谈逐字稿。'],
 june:['俄罗斯联邦司法人民委员部 · 1928 年 6 月 5 日','关于粮食收购中不得破坏法制的通令',rus(29226),'封闭集市、禁止出售如何反过来增加对国家供应的需求。'],
 july:['斯大林 · 1928 年 7 月 9 日','中央全会关于工业化和粮食问题的发言',st('1928/07/04'),'“贡赋”比喻的上下文，包括作者对期限、支农与工业速度的限定。'],
 august:['俄罗斯联邦司法人民委员部 · 1928 年 8 月 7 日','立即释放因刑法第 107 条被判刑的中农和贫农的通令',rus(29331),'须辨别有权获得复查的对象和实际释放结果。'],
 totals:['苏联贸易人民委员部 · 1928 年 12 月 29 日','粮食收购与供应情况报告摘录 · 所引数字限 1926、1927 年同期',rus(29577),'《苏联农村的悲剧》第一卷，第 473—479 页。网页全谷物月表与总数对不上，图中仅使用黑麦和小麦分表及能核对的总数。'],
 directives:['《历史材料》文献集注释 · 第 282 条','联共（布）第十五次代表大会及议程',rus(25716),'起草五年计划的指示与后来获准实施的方案要分开。'],
 notes:['布哈林 · 1928 年 9 月 30 日','经济学家札记 · 新经济年度开始之际','https://libbabr.com/?book=2289','俄文转录。借储备、投资配比和建设周期说明他对计划内部失衡的批评。'],
 plan:['俄罗斯历史网 · 历史讲座','大转折 · 第一个计划年度','https://history.ru/watch/lectures/vielikii-pierielom?hl=ru_RU','1928 年 10 月 1 日作为计划期起点，不能等同于最终文本批准日。'],
 ratify:['俄罗斯总统图书馆','苏联第五次苏维埃代表大会五年计划决议草案审议委员会速记记录','https://www.prlib.ru/item/1710724','仅供辨别正式审议阶段，不将 1929 年政策结果带回 1928 年。']
}
}
Object.assign(window.VOL2_REFS,{
 inspect:['列宁 · 1923 年 1 月 23 日','怎样改组工农检查院','https://www.marxists.org/archive/lenin/works/1923/jan/23.htm','中央监察委员会增选工农与检查院精简人员是两项不同的提议。'],
 geo:['列宁 · 1923 年 3 月 6 日','致姆迪瓦尼、马哈拉泽等人','https://www.marxists.org/archive/lenin/works/1923/mar/06b.htm','格鲁吉亚争执中的短信，另抄送托洛茨基和加米涅夫。'],
 mao:['毛泽东 · 1927 年 3 月','湖南农民运动考察报告','https://www.shkjdw.gov.cn/c/2014-05-13/489629.shtml','与莫斯科的策略文章对读，注意观察范围、作者动员立场和农会内部差异。'],
 united:['联合反对派纲领 · 英译前言','1926 年联合声明与反对派的形成','https://www.marxists.org/archive/trotsky/1927/opposition/forward.htm','编者同情反对派。其叙述提供的事件次序，需与斯大林在共产国际的发言对读。'],
 agrarian:['俄文农业政策研究','新经济政策退潮中的粮食问题，1928—1929','https://cyberleninka.ru/article/n/prodovolstvennyy-aspekt-sovetskoy-agrarnoy-politiki-v-usloviyah-svyortyvaniya-nepa-1928-1929-gg','本文取其关于经济作物、畜产品与谷物相对收益的讨论，不把单一价格比推广到全国。'],
 approval:['俄罗斯历史文献电子图书馆','苏联第五次苏维埃代表大会五年计划决议摘录 · 1929 年 5 月 28 日','https://docs.historyrussia.org/ru/nodes/136534','续年文献，仅据以核实批准日期。']
})
Object.assign(window.VOL2_REFS,{
 auto:['列宁 · 1922 年 12 月 30—31 日','关于民族或“自治化”问题 · 英译对照','https://www.marxists.org/archive/lenin/works/1922/dec/testamnt/autonomy.htm','区分压迫民族与被压迫民族，及奥尔忠尼启则事件。'],
 conference:['斯大林 · 1925 年 5 月 9 日','俄共（布）第十四次代表会议的工作结果','https://www.marxists.org/reference/archive/stalin/works/1925/05/09.htm','对保证不受干涉和国内建成条件的辨析，注意如何引用《论合作社》。'],
 accumulation:['International Review of Social History · 剑桥大学出版社','专题导论 · 原始积累与社会主义','https://www.cambridge.org/core/journals/international-review-of-social-history/article/introduction-primitive-accumulation-and-socialism/F1C7E8E63C09AB65349854834AB32630','普列奥布拉任斯基设想的计划性转移和后来的行政强制需要分别考察。'],
 debate:['联共（布）政治局 · 1926 年 10 月 8、11 日','关于党内形势的会议速记','https://istmat.org/node/63149','可核查反对派内部成分、工资与工业化提速主张。'],
 exile:['托洛茨基 · 《我的生平》第 43 章','流放 · 包含妻子谢多娃的回忆','https://www.marxists.org/archive/trotsky/1930/mylife/ch43.htm','含 1928 年阿拉木图时期的信件和往来数字。自传纪事不可当作中立记录。']
})
Object.assign(window.VOL2_REFS,{
 sorge:['斯坦福哲学百科','海德格尔 · 生存与时间性','https://plato.stanford.edu/entries/heidegger/','借用人的处境、可能性和时间结构解释行动。把这些概念用于政策经验，是本卷的尝试。'],
 early:['列宁 · 1915 年 8 月','论欧洲联邦口号','https://www.marxists.org/archive/lenin/works/1915/aug/23.htm','同时读到首先在一国胜利、组织生产和推动其他国家的斗争。'],
 slogan:['William Henry Chamberlin · 1929','《苏俄》第四章','https://www.marxists.org/archive/chamberlin-william/1929/soviet-russia/ch04.htm','记者对布哈林收回口号的近事回顾。作者对争论各方的揣测需要另证。'],
 hire:['苏联人民委员会 · 1925 年 4 月 18 日','关于农户使用辅助雇工条件的暂行规则','https://docs.historyrussia.org/ru/nodes/394764','核对雇工规则的法令背景，不能据此推定各村执行情况。'],
 draft:['联共（布）十五大 · 1927 年 12 月 19 日','编制国民经济五年计划的指示','https://docs.historyrussia.org/ru/nodes/354875','编制指示的俄文文献条目，与批准决议区分。']
})
Object.assign(window.VOL2_REFS,{
 sequence:['列宁 · 1923 年 1 月 16—17 日','论我国革命 · 评苏汉诺夫的札记','https://ru.wikisource.org/wiki/О_нашей_революции_(По_поводу_записок_Н._Суханова)_(Ленин)','据俄文《列宁全集》第五版第 45 卷第 378—382 页转录。对照第一节的文化前提与第二节的“细节”。'],
 rates:['国家政治保卫总局经济管理局 · 1928 年 8 月 15 日','1928/29 农业年度粮食收购工作通令','https://www.istmat.org/node/29332','《苏联农村的悲剧》第一卷第 121 号，见价格政策部分。按 7 月 19 日决定列各地每普特拟调高的戈比数。'],
 prices:['Mark Harrison · 华威大学','1927 年政治局里的价格问题 · 市场均衡与强制','https://warwick.ac.uk/fac/soc/economics/staff/mharrison/public/politburo2008.pdf#page=6','对照 1927 年 1 月会议，考察商品荒下压低零售价的反作用。这是一种经济机制解释。'],
 plenary:['联共（布）中央七月全会 · 1928 年 7 月 9—10 日','斯大林、布哈林、莫洛托夫的发言节选','https://istmat.org/node/29302','留意斯大林反对把非常措施长期化，却又不愿保证今后不再使用。'],
 arcos:['英国议会 · 1927 年 5 月 24 日','英国下院关于终止贸易协定的声明和问答','https://hansard.parliament.uk/Commons/1927-05-24/debates/9426e20b-d4fd-4152-ab16-50ffd558232e/TerminationOfTradeAgreement','阅读英国政府怎样为断交争取支持，其关于苏方活动的指控需要另行证明。'],
 relations:['俄罗斯纪录片史博物馆','1927 年英苏断交','https://csdfmuseum.ru/history/61-разрыв-дипломатических-отношений-между-ссср-и-великобританией','与英国议会记录和斯大林十二月的解释对读。']
})
Object.assign(window.VOL2_REFS,{
defendGeo:['列宁 · 1923 年 3 月 5 日','致托洛茨基的电话口授信及秘书附注','https://www.marxists.org/archive/lenin/works/1923/mar/05b.htm','与次日给姆迪瓦尼等人的信对照，分清维护当事人申辩权和赞成全部政策主张。'],
secretariat:['詹姆斯·哈里斯 · 剑桥大学出版社','斯大林任总书记时的干部任命程序与权力性质','https://www.cambridge.org/core/books/abs/stalin/stalin-as-general-secretary-the-appointments-process-and-the-nature-of-stalins-power/A3E90CEDA03F5BD0ED0F4685EA14417F','章节摘要。任命权和受任者长期政治忠诚之间的联系需要说明。'],
staffing:['斯大林 · 1923 年 4 月','俄共（布）十二大中央组织报告及结论','https://www.marxists.org/reference/archive/stalin/works/1923/04/17.htm','干部登记、工业企业负责人和县委书记培养计划。'],
oath:['斯大林 · 1924 年 1 月','悼列宁演说','https://www.marxists.org/reference/archive/stalin/works/1924/01/30.htm','以党员集体名义承诺忠于列宁所提出的任务。'],
lessons:['托洛茨基 · 1924','十月的教训','https://www.marxists.org/archive/trotsky/1924/lessons/index.htm','为重印 1917 年文稿所作的序言，结合德国革命失利理解作者为什么重提起义时机。'],
polemic:['斯大林 · 1924 年 11 月','托洛茨基主义还是列宁主义？','https://www.marxists.org/reference/archive/stalin/works/1924/11_19.htm','对照《十月的教训》。这是交锋一方对党史的解释。'],
redResign:['托洛茨基 · 1930','《我的生平》第 42 章 · 最后阶段的党内斗争','https://www.marxists.org/archive/trotsky/1930/mylife/ch42.htm','回忆 1925 年一月离开军事领导岗位而保留政治局席位的经过。'],
bukharinDebate:['托尼·克利夫 · 托洛茨基传第三卷第六章','执政三人集团的分裂','https://www.marxists.org/archive/cliff/works/1991/trotsky3/06-split.html','关于布哈林四月讲话、季诺维也夫六月答复和十四大后的列宁格勒。作者支持反对派，立场与斯大林的大会报告不同。'],
luoShanghai:['中共中央党史和文献研究院','纪念党的早期领导人罗亦农同志','https://www.dswxyjy.org.cn/n1/2019/0228/c423732-30916774.html','按上海区委的活动追溯三次武装起义和北伐军进城的先后。'],
wangShanghai:['中共中央党史和文献研究院','上海总工会委员长汪寿华的生平','https://www.dswxyjy.org.cn/n1/2018/0502/c244523-29960425.html','上海市民代表会议、工人纠察队、复工令及四月清党。'],
partyPress:['共产国际英文通讯 · 1927 年 11 月 17 日','关于开除反对派领导人的报道','https://www.marxists.org/history/international/comintern/inprecor/1927/v07n64-nov-17-1927-inprecor-op.pdf#page=13','以多数派的立场描述周年纪念中的反对派活动，对读托洛茨基回忆录。'],
juneChina:['托尼·克利夫 · 托洛茨基传第三卷第九章','中国革命与联合反对派','https://www.marxists.org/archive/cliff/works/1991/trotsky3/09-chirev.html','引录 1927 年 6 月 23 日托洛茨基内部通函，区分他个人的判断和联合反对派何时公开主张中共退出国民党。'],
 loan:['联合反对派 · 1927 年 9 月','联合反对派纲领 · 粮食借款一项','https://vtoraya-literatura.com/pdf/kommunisticheskaya_oppozitsiya_v_sssr_tom4_1988__ocr.pdf#page=138','《苏联的共产主义反对派》第四卷扫描。分清前项对超额利润征税的卢布数和本项以普特计的粮食借款。'],
 turn:['托洛茨基 · 1928 年','列宁以后的第三国际 · 关于收购危机和政策转向','https://www.marxists.org/archive/trotsky/1928/3rd/ti13.htm','托洛茨基称为强制借款并回述为一亿五千万至两亿普特。正文据纲领本身，保留其“不少于”的说法。'],
zindel:["捷尔任斯基致俄共（布）中央 · 1923 年 9 月 2 日","工人罢工运动及反对派政治团体的活动 · 截至九月一日","https://www.sorgesu.com/library.html?id=ISTMAT-64711","苏俄历史原始文献库第 64711 件。查找 Циндель，厂方的关厂威胁、四人委员会及跨厂联系均据报告，未见工人大会记录。"],
ruralPrices:["国家政治保卫总局 · 1923 年 11—12 月","苏联政治经济状况综述 · 农村的价格剪刀差","https://istmat.org/node/24550","查找 В Алтайской губ.。以当地购买力为例，未交代布的具体产地。不能据此认定出自莫斯科津德尔厂，也不能把两地的比价推及全国。"]
})
