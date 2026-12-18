// 保留各卷原始文献，供第四卷的跨卷阅读器调用。
window.VOL1_DOCS=window.DOCS
for(const name of ['CHAPTERS','PEOPLE','EVENTS','ESSAYS','PHOTOS','REFS','DOCS','PAIRS']){
 window[name]=window['VOL4_'+name]
}
