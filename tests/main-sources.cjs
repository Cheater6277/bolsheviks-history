// 在任意目录执行 node <项目路径>/tests/main-sources.cjs。仅读取页面数据，写出审计报告。
const fs = require('node:fs')
const path = require('node:path')
const { pages, loadVolume, chapterLabel } = require('./build-index.cjs')
process.chdir(path.resolve(__dirname, '..'))

// c40f847 的实测值，依次为有直接引注的章号、总章数、覆盖节数、总节数、卷内去重网址数。
const baseline = [
  [[6, 7], 8, 5, 47, 2],
  [[11, 13, 15, 16], 8, 11, 39, 12],
  [[17, 18, 19, 20, 21, 22, 23, 24, 25, 26], 10, 33, 40, 46],
  [[31], 10, 2, 52, 3],
  [[37, 38, 41, 42], 7, 11, 42, 9],
  [[44], 7, 5, 42, 11],
  [[51, 52, 57, 58], 8, 9, 60, 11]
]
const sites = ['istmat.org', 'sorgesu.com']
const titles = new Map()
function siteOf(url) {
  if (!/^https?:\/\//i.test(url)) return
  const host = new URL(url).hostname
  return sites.find(site => host === site || host.endsWith('.' + site))
}

function auditVolume(page, index) {
  const { CHAPTERS, REFS } = loadVolume(page)
  return CHAPTERS.map(c => {
    const sources = new Map()
    const covered = new Set()
    c.sections.forEach((section, i) => {
      // 与 app.js、data/v5/after-reader.js 一致，仅解引用正文挂出的注。
      const refs = index < 4
        ? section[3].split(/\s+/).filter(Boolean).map(id => REFS[id]?.slice(1, 3))
        : [i ? '' : c.lead, ...section.body].flatMap(p =>
            Array.from(p.matchAll(/\[(\d+)\]/g), match => c.sources[Number(match[1]) - 1]))
      for (const ref of refs) {
        if (!ref || !ref[1]) throw Error(`第 ${c.id} 章第 ${i + 1} 节缺少出处`)
        const [title, url] = ref
        if (!siteOf(url)) continue
        if (!titles.has(url)) titles.set(url, title)
        if (!sources.has(url)) sources.set(url, new Set())
        sources.get(url).add(i + 1)
        covered.add(i + 1)
      }
    })
    return { id: c.id, title: c.title, count: c.sections.length, hits: covered.size, sources }
  })
}

function stats(chapters) {
  const links = [...new Set(chapters.flatMap(c => [...c.sources.keys()]))]
  return {
    ids: chapters.filter(c => c.hits).map(c => c.id),
    sections: chapters.reduce((sum, c) => sum + c.count, 0),
    covered: chapters.reduce((sum, c) => sum + c.hits, 0),
    links,
    counts: sites.map(site => links.filter(u => siteOf(u) === site).length)
  }
}
const volumes = pages.map(auditVolume)
const chapters = volumes.flat()
const total = stats(chapters)
const before = baseline.flatMap(([ids]) => ids)
const names = ['一', '二', '三', '四', '五', '六', '七', '八']
function list(ids) {
  const numbered = ids.filter(id => id !== 58)
  const chapterList = numbered.length ? '第 ' + numbered.join('、') + ' 章' : ''
  return [chapterList, ids.includes(58) && chapterLabel(58)].filter(Boolean).join('、') || '无'
}
const marked = condition => list(chapters.filter(condition).map(c => c.id))
const lines = [
  '# 八卷主线的两站引注核查',
  '',
  `八卷共 ${chapters.length} 章，${total.ids.length} 章的正文直接引用过 IstMat 或 Sorgesu 资料，涉及 ${total.covered}/${total.sections} 节。全书合计 ${total.links.length} 个不同网址，其中 IstMat ${total.counts[0]} 个，Sorgesu ${total.counts[1]} 个。`,
  '',
  '## 逐卷对照',
  '',
  '箭头左侧为 `c40f847`，右侧为当前工作区。旧版第七卷第 58 章已重写为第八卷末的全书终章，沿用原编号。第八卷第 59 至 66 章已完成第二轮重编。末两栏单列当前各站网址数，跨卷重引只在全书合计时去重。',
  '',
  '| 卷 | 有引注的章 / 总章 | 有引注的节 / 总节 | 不同网址 | IstMat | Sorgesu |',
  '|---|---:|---:|---:|---:|---:|'
]
volumes.forEach((volume, i) => {
  const [ids, n, covered, count, links] = baseline[i] || [[], "—", 0, "—", 0]
  const now = stats(volume)
  lines.push(`| ${names[i]} | ${ids.length}/${n} → ${now.ids.length}/${volume.length} | ${covered}/${count} → ${now.covered}/${now.sections} | ${links} → ${now.links.length} | ${now.counts.join(' | ')} |`)
})
lines.push(
  `| 合计 | 26/58 → ${total.ids.length}/${chapters.length} | 76/322 → ${total.covered}/${total.sections} | 92 → ${total.links.length} | ${total.counts.join(' | ')} |`,
  '',
  '| 复查范围 | 章节 |',
  '|---|---|',
  `| 基线未见两站引注，当前已有 | ${list(total.ids.filter(id => !before.includes(id)))} |`,
  `| 基线有两站引注，当前未见 | ${list(before.filter(id => !total.ids.includes(id)))} |`,
  `| 目前未直接引用任一站 | ${marked(c => !c.hits)} |`,
  `| 目前仅有一节引用任一站 | ${marked(c => c.hits === 1)} |`,
  '',
  '## 第八卷第二轮重编',
  '',
  '[第八卷逐章校记](volume-eight.md)列明第59至66章的两库核读、口述、法律和《档案长篇》原节。另列的第58章为全书终章。',
  '',
  '## 第七卷第二轮重编',
  '',
  '[第七卷逐章校记](volume-seven.md)列出七章的两库核读入口、基层口述和档案长篇的对照位置。区分计划与兑现、申诉与调查、亲历与事后追述。',
  '',
  '## 第六卷第二轮重编',
  '',
  '[第六卷逐章校记](volume-six.md)记载两库对读、当事人的陈述与文件分歧。第 50 章以卷末专论连接第七卷，城市家庭耐用品与国民收入分表阅读。',
  '',
  '## 第五卷第二轮重编',
  '',
  '[第五卷逐章校记](volume-five.md)列出七章的材料取舍、版本差异和长篇对读。复员法、配给统计、农民申诉与干部的办理记录分开核实。两库同源转录不重复计作证言。',
  '',
  '## 第四卷第二轮重编',
  '',
  '[第四卷逐章校记](volume-four.md)列出十章的作战记录、外交档案、家书与当事人回忆。军令、战果上报和人员实际到场分别考证。索尔格文献库与 IstMat 同底本内容只作一次证据使用。',
  '',
  '## 第三卷第二轮重编',
  '',
  '[第三卷逐章校记](volume-three.md)列出十章的工厂、乡村、审讯与申诉材料。选自《档案长篇》的段落在正文中附有返回原节的链接。两库收录同一底本时，不重复计作证词。',
  '',
  '## 第二卷第二轮重编',
  '',
  '[第二卷逐章校记](volume-two.md)列出八章用到的工厂和乡村记录、版本问题与档案对读。两个文献库收的是同一件材料时，按一个证据处理。',
  '',
  '## 第一卷第二轮重编',
  '',
  '第一卷八章已沿工厂、村庄和军队的组织经历逐章改写。各章核过的史料、同源转载、存疑问题和《档案长篇》对应段落见[逐章校记](volume-one.md)。',
  '',
  '## 独立卷上线时补订的正文',
  '',
  '这一轮在七卷中补订了 16 章。各章的直达链接及文献编号见下表。',
  '',
  '- **第一卷，第 5、6、7 章。** 把领粮卡的规定与士兵家属的遭遇并读，追查征粮队、农民与地方党组织之间的冲突。',
  '- **第二卷，第 11 章。** 印花厂罢工者争的是工资，阿尔泰农户为换几件衬衫的布要卖掉一头牛。两个地方对工业品价格的体验不同。',
  '- **第三卷，第 23、24 章。** 对读全会发言和随后党刊上的季亚琴科案，辨明申诉未获答复与后来恢复资格的先后。',
  '- **第四卷，第 29、33、34、35 章。** 新增学徒征集、游击队日记、战俘给养三节，另补特别移民的行动限制和本人留下的异议。',
  '- **第五卷，第 38 章。** 读共和国选举期间的宪法追问，把降价首日兑现粮票的困难与后来发生的旱情分开。',
  '- **第六卷，第 44、46、47 章。** 追问平反者拿到的证明如何换成工作和住所，区分庄户销售收入与家庭现金收入，核对工会和生产会议的权限。',
  '- **第七卷，第 51、52 章。** 补入企业奖金、生产会议和物价的材料，分清厂内决定的效力与市场上买得到的东西。',
  '',
  '## 核查口径',
  '',
  '第一至四卷按每节的参考资料编号读取网址。第五至八卷按导语和正文中的数字脚注查找出处，导语归入第一节。仅统计 istmat.org、sorgesu.com 及其子域名。按完整网址去重，同一本书的不同 PDF 页码、不同镜像地址会分别计数。',
  '',
  '本表不统计全局书目、另附文献、人物介绍、延伸阅读或档案长篇互链。少引或未引两站的章节可优先抽查，仍可能引用其他档案或间接利用两站。挂注只能表明该节列出了出处，不能证明整章依据该材料，更不能替代逐份核验原文、译文与论断。',
  '',
  '## 逐章出处',
  '',
  '点击档案节点编号、资料编号或书名可打开原链接。括号里的数字是本章引用该网址的节次。'
)
const escapeCell = text => text.replace(/[\r\n]+/g, ' ').replace(/[|\[\]]/g, '\\$&')
const keys = new Map(total.links.map((url, i) => [url, 'src-' + (i + 1)]))
function link(url, sections) {
  const { pathname, searchParams } = new URL(url)
  const label = pathname.match(/^\/node\/(\d+)\/?$/)?.[1] || searchParams.get('id') || titles.get(url)
  return `[${escapeCell(label)}][${keys.get(url)}]（${[...sections].join('、')}）`
}
volumes.forEach((volume, i) => {
  lines.push('', `### 第${names[i]}卷`, '', '| 章 | 章题 | 节覆盖 | IstMat | Sorgesu |', '|---:|---|---:|---|---|')
  for (const c of volume) {
    const cells = sites.map(site => [...c.sources].filter(([u]) => siteOf(u) === site)
      .map(([url, sections]) => link(url, sections)).join(' · ') || '—')
    lines.push(`| ${c.id === 58 ? chapterLabel(c.id) : c.id} | [${escapeCell(c.title)}](https://cheater6277.github.io/bolsheviks-history/${pages[i]}#chapter/${c.id}) | ${c.hits}/${c.count} | ${cells.join(' | ')} |`)
  }
})
lines.push(
  '',
  '## 基线前的改稿记录',
  '',
  '以下为固定的历史比对结果。自档案长篇启动前的 `c8be913` 至 `c40f847`，七卷的 58 章中有 55 章的 CHAPTERS 数据未变。两章局部更正，一章扩写。章节数据之外的参考书目、配图和程序改动不在此项比较内。',
  '',
  '- 第 15 章，`24a590e`。依据 IstMat 29226，修订了对六月五日司法人民委员部通令的叙述，将“阻拦农民自由买卖”改为“禁止在集市上向农民售粮”。',
  '- 第 23 章，`4811223`。依据 IstMat 43102，分清 1934 年 12 月 1 日署名、分别于 4 日和 5 日刊出的两份文件，订正庭前送达的是起诉书。',
  '- 第 58 章，`8410b6f`、`46340e0` 等。改写导语、正文和文献，正文各节的汉字数从 13,805 增至 16,316。基线全书 92 个网址中，IstMat 占 89 个，Sorgesu 的 3 个均在本章。',
  '',
  '此前第一至四卷在 `730788f` 已有大改，第五至八卷分别在 `3d3d71f`、`404d5ab`、`4660031` 建立。上述比较仅限指定区间。',
  '',
  '在项目根目录运行 `node tests/main-sources.cjs` 可重新生成本表。脚本离线读取工作区的八卷数据，基线无需签出旧版本。',
  ''
)
for (const [url, key] of keys) {
  const title = titles.get(url).replace(/[\r\n]+/g, ' ').replace(/"/g, '＂')
  lines.push(`[${key}]: <${url}> "${title}"`)
}
fs.writeFileSync('notes/main-sources.md', lines.join('\n') + '\n')
console.log(`notes/main-sources.md  ${total.ids.length}/${chapters.length} 章，${total.covered}/${total.sections} 节，${total.links.length} 个网址`)
