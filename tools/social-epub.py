"""从网站正文构建可分别导入阅读器的 EPUB 3 文字版。"""
from datetime import datetime, timezone
from html import escape
from io import BytesIO
from pathlib import Path
import json
import re
import subprocess
import xml.etree.ElementTree as ET
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
script = """
global.window=global
global.SOCIAL_BOOK=[]
for(const file of ['economy','forces','rights','voices'])require('./data/social-'+file+'.js')
global.document={addEventListener(){}}
require('./data/social-reader.js')
process.stdout.write(JSON.stringify(streetBook.books))
"""
books = json.loads(subprocess.check_output(['node', '-e', script], cwd=root))
modified = datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
style = """
body{line-height:1.8;margin:5%;text-align:justify}
h1,h2,h3{line-height:1.45;text-align:left}
h1{font-size:1.6em;border-top:3px solid;padding-top:.8em}
h2{font-size:1.25em;margin-top:1.7em}
p{margin:0 0 .9em}
aside{font-size:.88em;border-top:1px solid;margin-top:2em}
li{margin-bottom:.8em;text-align:left}
a{color:inherit;text-decoration:underline}
"""

def document(title, body):
    return f'''<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="zh-CN" xml:lang="zh-CN">
<head><title>{escape(title)}</title><link href="book.css" rel="stylesheet" type="text/css"/></head>
<body>{body}</body></html>'''

def make(book, number):
    title = escape(book['title'])
    subtitle = f'人间苏联 · {number:02}　{escape(book["name"])}'
    chapters = {}
    links = []
    for index, s in enumerate(book['sections'], 1):
        heading = escape(s['title'])
        filename = f'ch{index}.xhtml'
        subsections = []
        body = f'<p>第 {index} 章　{escape(s["date"])}</p><h1>{heading}</h1>'
        for p in s['body']:
            if p.startswith('## '):
                anchor = f'part-{len(subsections)+1}'
                title_text = escape(p[3:])
                subsections.append(f'<li><a href="{filename}#{anchor}">{title_text}</a></li>')
                body += f'<h2 id="{anchor}">{title_text}</h2>'
            else:
                body += f'<p>{escape(p)}</p>'
        subnav = '<ol>'+''.join(subsections)+'</ol>' if subsections else ''
        links.append(f'<li><a href="{filename}">{index:02}　{heading}</a>{subnav}</li>')
        body += '<aside><h2>本章依据</h2><ol>'
        for ref in s['refs']:
            name, url, note = map(escape, book['sources'][ref-1])
            body += f'<li><a href="{url}">{name}</a><br/>{note}</li>'
        chapters[filename] = document(s['title'],body+'</ol><a href="nav.xhtml">本册目录</a></aside>')
    contents = document(book['title'], f'<p>{subtitle}</p><h1>{title}</h1><p>{escape(book["lead"])}</p>'
                       + '<nav epub:type="toc"><h2>本册目录</h2><ol>'+''.join(links)+'</ol></nav>')
    pages = {'nav.xhtml':contents, **chapters}
    manifest = '<item id="css" href="book.css" media-type="text/css"/>'
    spine = ''
    for i, filename in enumerate(pages):
        props = ' properties="nav"' if i == 0 else ''
        manifest += f'<item id="p{i}" href="{filename}" media-type="application/xhtml+xml"{props}/>'
        spine += f'<itemref idref="p{i}"/>'
    opf = f'''<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="id">https://cheater6277.github.io/bolsheviks-history/index.html#society/{book["id"]}</dc:identifier>
<dc:language>zh-CN</dc:language><dc:title>{subtitle} · {title}</dc:title>
<meta property="dcterms:modified">{modified}</meta></metadata>
<manifest>{manifest}</manifest><spine>{spine}</spine></package>'''
    files = {'META-INF/container.xml':'''<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
<rootfiles><rootfile full-path="book.opf" media-type="application/oebps-package+xml"/></rootfiles></container>''',
             'book.opf':opf, **pages}
    stream = BytesIO()
    with ZipFile(stream, 'w') as z:
        z.writestr('mimetype','application/epub+zip')
        z.writestr('book.css',style,ZIP_DEFLATED)
        for filename, xml in files.items():
            ET.fromstring(xml)
            z.writestr(filename,xml,ZIP_DEFLATED)
    with ZipFile(stream) as z:
        assert z.testzip() is None
    return stream.getvalue()

assert len(books) == 22
target = root/'人间苏联-22册电子书.zip'
with ZipFile(target,'w') as archive:
    for number, book in enumerate(books, 1):
        label = re.sub(r'[\\/:*?"<>|]', '-', book['name'])
        archive.writestr(f'{number:02} {label}.epub',make(book,number))
print(target,len(books))
