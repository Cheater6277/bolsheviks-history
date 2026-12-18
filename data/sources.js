// [资料机构或作者，标题与定位，网址，阅读提示]。每一章以键名引用。
{
const de = (id, slug, day='2014-10-08') => 'https://encyclopedia.1914-1918-online.net/wp-content/uploads/2023/01/ams/'+id+'/pdf/1914-1918-Online-'+slug+'-'+day+'.pdf'
const len = path => 'https://www.marxists.org/archive/lenin/works/'+path+'.htm'
const ar = id => 'https://docs.historyrussia.org/ru/nodes/'+id
window.REFS = {
emancipation:['俄罗斯总统图书馆','1861 年废除农奴制宣言','https://www.prlib.ru/history/619069','解放法令的日期、条件与限度。'],
labor:['柏林自由大学 · 1914-1918-online','劳工与战争 · 俄罗斯帝国',de(959699,'labour_russian_empire'),'留意雇佣劳动、产业工人与季节劳动力的不同口径，以及尼古拉耶夫海军工厂罢工。'],
women:['柏林自由大学 · 1914-1918-online','女性的战争动员 · 俄罗斯帝国','https://encyclopedia.1914-1918-online.net/pdf/1914-1918-Online-womens_mobilization_for_war_russian_empire-2021-06-09-V2.0.pdf','工厂、农业与士兵家庭中的劳动变动。'],
paper:['中国社会科学网','论列宁的报刊活动经历及其历史贡献','https://cssn.cn/xwcbx/xwx/202401/t20240122_5730193.shtml','报刊网络的形成。可与列宁关于报纸的设想互读。'],
begin:['列宁 · 1901','从何着手？',len('1901/may/04'),'全俄政治报与组织网络的关系，英译校读。'],
reorg:['列宁 · 1905','党的改组 · 第一节',len('1905/reorg/i'),'1905 年扩大参与的主张，限制了对职业革命家论的静态读法。'],
petro:['S. A. Smith · 剑桥大学出版社','红色彼得格勒 · 劳工运动的社会结构','https://www.cambridge.org/core/books/abs/red-petrograd/social-structure-of-the-labour-movement/EBC22405FAF75921DBD68DF6C4680AFC','章节摘要。熟练工、新近离农的劳动者与妇女之间的差异。'],
feb:['S. A. Smith · 剑桥大学出版社','二月革命与工厂里的新秩序','https://www.cambridge.org/core/books/abs/red-petrograd/february-revolution-a-new-dispensation-in-the-factories/730A72E0B787207FF794A55B91F30512','章节摘要。罢工如何越出单个工厂。'],
revolution:['柏林自由大学 · 1914-1918-online','俄罗斯帝国的革命',de(959681,'revolutions_russian_empire'),'村社、工厂委员会和军队中的代表制。'],
dual:['柏林自由大学 · 1914-1918-online','双重政权',de(958811,'dual_power'),'名义权威和执行能力的分离。'],
april:['列宁 · 1917','论无产阶级在这次革命中的任务',len('1917/apr/04'),'尤其第 2 至 5 条。英译对照。'],
land:['全俄苏维埃第二次代表大会','土地法令与农民委托书 · 英译','https://www.marxists.org/history/ussr/government/1917/firstdecreesofsovietpower.pdf#page=22','阅读被纳入法令的农民要求，区分使用权和所有权。'],
party:['柏林自由大学 · 1914-1918-online','俄国的政府、议会与政党',de(959673,'governments_parliaments_and_parties_russian_empire'),'制宪会议选举、政党分裂与联合政权。'],
transition:['中国社会科学网','十月革命胜利初期列宁“向社会主义过渡”的思想','https://www.cssn.cn/mkszy/mkszy_gwmkszyyj/202207/t20220728_5432871.shtml','该文强调渐进措施，可与战时共产主义的多因解释对读。'],
peace:['柏林自由大学 · 1914-1918-online','布列斯特－立陶夫斯克条约',de(958322,'brest-litovsk_treaty_of','2014-11-30'),'分阶段重建谈判转折及德国攻势。'],
left:['列宁 · 1918','奇怪而可怕的东西',len('1918/feb/28'),'列宁对左派共产主义者的反驳，带有直接的派别论战目的。'],
comintern:['列宁 · 1921','共产国际第三次代表大会 · 俄共策略报告提纲',len('1921/jun/12'),'注意不稳定的国际均势、工农关系和粮食储备同时出现。'],
military:['Christopher Gilley · 柏林自由大学','红军',de(958461,'red_army'),'征兵、旧军官与政治委员的制度矛盾。'],
civil:['Evan Mawdsley · 格拉斯哥大学','国际社会与俄国内战',de(959719,'international_responses_to_the_russian_civil_war_russian_empire'),'比较控制区、干涉者、军事强制与社会支持，另见结语对终点的说明。'],
violence:['1914-1918-online · 东中欧','战后的军事行动与暴力 · 反犹屠杀一节','https://encyclopedia.1914-1918-online.net/article/post-war-military-action-and-violence-east-central-europe/?format=pdf#page=5','跨越国界的针对平民的暴力。估计数受地域和时段影响。'],
red:['俄罗斯历史文献电子图书馆','人民委员会关于红色恐怖的决议 · 1918 年 9 月 5 日',ar(170620),'正式授权的对象及手段，不能据此直接推算死难总数。'],
warcom:['Siobhan Peeling · 1914-1918-online','战时共产主义',de(958573,'war_communism'),'政策的应急动因、意识形态目的与制度遗产。'],
food:['柏林自由大学 · 1914-1918-online','粮食与营养 · 俄罗斯帝国',de(959701,'food_and_nutrition_russian_empire','2018-08-13'),'战前到革命时期，生产、运输、定价与排队的关系。'],
hostage:['俄罗斯历史文献电子图书馆','坦波夫人质问题 · 全俄中央执行委员会全权委员会 7 月 11 日会议记录摘录',ar(371378),'关于红军镇压期间扣押儿童的文件组。注意这是处理人质问题的会议记录。'],
nansen:['红十字国际委员会 · 日内瓦档案','弗里乔夫·南森与饥荒救济','https://blogs.icrc.org/cross-files/fridtjof-nansen/','国际救援如何进入苏俄。'],
aid:['胡佛研究所档案展','面包与药物 · 1921—1923 年美国对苏俄的饥荒救济','https://www.hoover.org/research/bread-medicine-american-famine-relief-soviet-russia-1921-1923','救济机构自身的回顾，须与本地证词对读。'],
kron:['剑桥大学出版社 · American Slavic and East European Review','1921 年喀琅施塔得起义','https://www.cambridge.org/core/journals/american-slavic-and-east-european-review/article/abs/kronstadt-revolt-of-1921-a-study-in-the-dynamics-of-revolution/321C1117E2F518AF3193A21668B49163','研究史入口。水兵的诉求另见本卷文献。'],
tax:['列宁 · 中文译本','俄共（布）第十次全国代表会议 · 关于粮食税的报告','https://www.marxists.org/chinese/lenin-cworks/41/034.htm','1921 年 5 月，粮食、合作社和大工业之间的关系。'],
china:['刘军、孙翠苹 · 中国社会科学院马克思主义研究网','关于列宁新经济政策的三大误读与正解','https://marxism.cass.cn/gwmszy/202312/t20231210_5705177.shtml','对暂时退却说的反驳。注意其理论立场，政策的长期意向与具体做法仍需区分。'],
workers:['А. Г. Рашин · 苏联科学院历史研究所','苏联工业劳动力的变动，1917—1958 · 印页 9，表 1','https://istmat.org/files/uploads/60117/izmeneniya_v_chislennosti_i_sostave_sovetskogo_rabochego_klassa_1961g.pdf#page=7','载《苏联工人阶级人数和构成的变化》（莫斯科，1961），表内引用 1927 年十年统计集第 230 页。原单位千人。'],
dispersal:['列宁 · 1921 年 10 月 17 日','新经济政策和政治教育部门的任务',len('1921/oct/17'),'列宁对何谓无产阶级的专门限定，参见打火机的例子。'],
trade:['俄共（布）中央委员会 · 1922','新经济政策条件下工会的作用和任务',len('1921/dec/30'),'1922 年 1 月通过，特别关注国营企业、工人利益和罢工的关系。'],
opposition:['施略普尼柯夫 · 1921','在俄共（布）十大上的发言 · 中译','https://www.marxists.org/chinese/reference-books/workers-opposition/13.htm','关于由谁组成生产者大会的争论。'],
kollontai:['亚历山德拉·科伦泰 · 1921','工人反对派','https://www.marxists.org/archive/kollonta/1921/workers-opposition/','工人参与经济管理的另一种设想。'],
unity:['俄共（布）第十次代表大会','关于党的统一 · 1921 年 3 月 16 日','https://www.marxists.org/history/ussr/government/party-congress/10th/16.htm','解散按纲领组织的派别，注意党内纪律与国家法律的区别。'],
east:['俄罗斯历史文献电子图书馆','西伯利亚军队司令部第 181 号命令 · 1922 年 10 月 25 日',ar(200802),'有关远东共和国人民革命军进入符拉迪沃斯托克的通报。'],
ussr:['俄罗斯历史文献电子图书馆','成立苏维埃社会主义共和国联盟条约 · 1922 年 12 月 30 日',ar(138379),'联盟权限与共和国地位的法律文本。'],
equality:['列宁致加米涅夫 · 1922 年 9 月 26 日','关于成立苏联',len('1922/sep/26'),'以平等加入新联盟代替归入俄罗斯联邦的措辞。'],
national:['俄罗斯历史文献电子图书馆','列宁《关于民族或“自治化”问题》',ar(342296),'1922 年 12 月 30—31 日。以格鲁吉亚冲突检视中央机关。'],
zh:['中国社会科学网','民族事务治理现代化要坚持走中国化道路','https://www.cssn.cn/mzx/xksy_llzc/202208/t20220803_5447652.shtml','参见俄国革命和民族国家问题的历史回顾。'],
body:['斯坦福哲学百科','梅洛－庞蒂 · 身体图式与运动意向性','https://plato.stanford.edu/entries/merleau-ponty/','从身体能做什么进入知觉问题。'],
hegel:['斯坦福哲学百科','黑格尔的辩证法 · 规定的否定','https://plato.stanford.edu/archives/sum2024/entries/hegel-dialectics/','概念自身的限定如何带出新规定。'],
lacan:['斯坦福哲学百科','雅克·拉康 · 象征秩序与大他者','https://plato.stanford.edu/entries/lacan/','辨别具体他人与言说所预设的权威位置。'],
zizek:['斯拉沃热·齐泽克','用拉康读黑格尔 · Hegel with Lacan','https://www.lacan.com/zizlacan2.htm','有关重复、偶然性和回溯的论述。它是本卷提问的工具，不能用来证明史实。']
}
}
window.REFS.newRussia=['斯大林 · 1922 年 12 月 30 日','关于苏维埃社会主义共和国联盟的成立 · 俄文','https://www.marxists.org/russkij/stalin/t5/formation_sssr.htm','留意报告中“新俄罗斯”与未来世界共和国的并置。']
Object.assign(window.REFS, {
rules:['俄国社会民主工党第二次代表大会 · 1903','党章 · 英译本','https://www.marxists.org/history/international/social-democracy/rsdlp/1903/rules.htm','与列宁提交的草案第一条对照。'],
draftRules:['列宁 · 1903','俄国社会民主工党章程草案','https://www.marxists.org/archive/lenin/works/1903/2ndcong/7.htm','第一条涉及本人参加党组织的资格要求。'],
lih:['Lars T. Lih · Historical Materialism 丛书','重新发现列宁 · 将《怎么办？》放回语境','https://www.historicalmaterialism.org/book-series/lenin-rediscovered/','书目和论点提要。利赫强调德国社会民主党的组织范例与俄国地下活动的制度条件。'],
logic:['列宁 · 1914','黑格尔《逻辑学》一书摘要 · 编者说明与分卷文本','https://www.marxists.org/archive/lenin/works/1914/cons-logic/index.htm','笔记年代可考，政治后果仍须论证。'],
collapse:['列宁 · 1915','第二国际的破产 · 第二节','https://www.marxists.org/archive/lenin/works/1915/csi/ii.htm','革命形势的条件与阶级行动能力的区分。'],
repeat:['斯拉沃热·齐泽克 · Verso Books','列宁，回忆与重复 · Lenin: Remembering and Repeating','https://www.versobooks.com/en-gb/blogs/news/3470-lenin-remembering-and-repeating','齐泽克把 1914 年的断裂同列宁重读黑格尔放在一起。应与战前组织史交叉检验。'],
stone:['David R. Stone · Slavica Publishers','俄国内战研究导论 · 第 8 页','https://slavica.indiana.edu/content/RGWR/INTRO439.pdf#page=8','把铁路、兵工生产和旧行政网络纳入胜负解释。'],
tambov:['1914-1918-online','农民起义与坦波夫运动','https://encyclopedia.1914-1918-online.net/wp-content/uploads/2023/01/ams/958661/pdf/1914-1918-Online-peasant_uprisingstambovshchina-2014-10-08.pdf','与坦波夫地方纪年和镇压文件对照，安东诺夫的出生年份见人物条。'],
warsaw:['柏林自由大学 · 1914-1918-online','革命 · 波苏战争与欧洲革命','https://encyclopedia.1914-1918-online.net/wp-content/uploads/2023/01/ams/959234/pdf/1914-1918-Online-revolutions-2014-10-08.pdf','追踪跨国革命的军事边界。']
})
