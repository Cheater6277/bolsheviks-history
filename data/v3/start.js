// 第三卷保留同一套检索、收藏、对读与阅读器。先取得跨卷引用，再切换本卷数据。
window.VOL1_DOCS=window.DOCS
for(const name of ['CHAPTERS','PEOPLE','EVENTS','ESSAYS','PHOTOS','REFS','DOCS','PAIRS']){
 window[name]=window['VOL3_'+name]
}
