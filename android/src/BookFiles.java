package cn.history.bolsheviks;

import android.content.res.AssetFileDescriptor;
import android.content.res.AssetManager;
import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import java.io.ByteArrayInputStream;
import java.io.FilterInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

final class BookFiles {
    static final String HOST = "appassets.androidplatform.net";
    static final String ROOT = "https://" + HOST + "/";
    private static final Pattern RANGE = Pattern.compile("bytes=(\\d*)-(\\d*)", Pattern.CASE_INSENSITIVE);
    private final AssetManager assets;

    BookFiles(AssetManager assets) { this.assets = assets; }

    static boolean internal(Uri u) {
        return "https".equals(u.getScheme()) && HOST.equals(u.getAuthority());
    }

    static String path(Uri uri) {
        if (!internal(uri)) return null;
        String p = uri.getPath();
        if (p == null || p.isEmpty() || p.equals("/")) return "shelf.html";
        if (!p.startsWith("/") || p.contains("\\") || p.indexOf(0) >= 0) return null;
        for (String s : p.substring(1).split("/", -1))
            if (s.equals(".") || s.equals("..") || s.isEmpty()) return null;
        return p.substring(1);
    }

    static String mime(String file) {
        switch (file.substring(file.lastIndexOf('.')+1).toLowerCase(Locale.ROOT)) {
            case "html": return "text/html";
            case "js": return "application/javascript";
            case "json": return "application/json";
            case "css": return "text/css";
            case "txt": return "text/plain";
            case "svg": return "image/svg+xml";
            case "webp": return "image/webp";
            case "jpg": case "jpeg": return "image/jpeg";
            case "png": return "image/png";
            case "gif": return "image/gif";
            case "woff2": return "font/woff2";
            case "mp3": return "audio/mpeg";
            case "mid": return "audio/midi";
            default: return "application/octet-stream";
        }
    }

    static WebResourceResponse error(int status,String reason, Map<String,String> headers) {
        return new WebResourceResponse("text/plain","UTF-8",status,reason,headers,new ByteArrayInputStream(new byte[0]));
    }

    WebResourceResponse load(WebResourceRequest request) {
        String file = path(request.getUrl());
        Map<String,String> headers = new HashMap<>();
        if (file==null) return error(403,"Forbidden",headers);
        boolean head = "HEAD".equals(request.getMethod());
        if (!head && !"GET".equals(request.getMethod())) return error(405,"Method Not Allowed",headers);
        String type = mime(file);
        headers.put("Cache-Control","no-store");
        headers.put("X-Content-Type-Options","nosniff");
        try {
            if (type.startsWith("audio/")) {
                String range = null;
                for (Map.Entry<String,String> h : request.getRequestHeaders().entrySet())
                    if ("Range".equalsIgnoreCase(h.getKey())) range = h.getValue();
                return sound(file,type,range,head,headers);
            }
            boolean text = type.startsWith("text/") || type.startsWith("application/j") || type.equals("image/svg+xml");
            InputStream input = head ? new ByteArrayInputStream(new byte[0]) :
                assets.open("book/"+file,AssetManager.ACCESS_STREAMING);
            return new WebResourceResponse(type,text ? "UTF-8" : null,200,"OK",headers,input);
        } catch (IOException e) {
            return error(404,"Not Found",headers);
        }
    }

    // Audio entries are stored uncompressed. Never read beyond the current entry of the APK.
    private WebResourceResponse sound(String file,String mime,String range,boolean head,
            Map<String,String> headers) throws IOException {
        AssetFileDescriptor afd = assets.openFd("book/"+file);
        boolean transferred = false;
        try {
            long size = afd.getLength(), start=0, last=size-1;
            headers.put("Accept-Ranges","bytes");
            if(range != null){
                Matcher m=RANGE.matcher(range.trim());
                try {
                    if (!m.matches()) throw new NumberFormatException();
                    if (m.group(1).isEmpty()) start = Math.max(0, size-Long.parseLong(m.group(2)));
                    else {
                        start=Long.parseLong(m.group(1));
                        if (!m.group(2).isEmpty()) last=Math.min(last,Long.parseLong(m.group(2)));
                    }
                    if(start>last) throw new NumberFormatException();
                } catch(NumberFormatException bad){
                    headers.put("Content-Range","bytes */"+size);
                    return error(416,"Range Not Satisfiable",headers);
                }
                headers.put("Content-Range","bytes "+start+"-"+last+"/"+size);
            }
            long count=last-start+1;
            headers.put("Content-Length",Long.toString(count));
            InputStream data = new ByteArrayInputStream(new byte[0]);
            if(!head){
                InputStream in=afd.createInputStream();
                while (start>0) {
                    long n=in.skip(start);
                    if(n<=0) throw new IOException("seek");
                    start-=n;
                }
                data=new Slice(in,count);
                transferred=true;
            }
            return new WebResourceResponse(mime,null,range==null?200:206,range==null?"OK":"Partial Content",headers,data);
        } finally {
            if(!transferred) afd.close();
        }
    }

    private static final class Slice extends FilterInputStream {
        private long remaining;
        Slice(InputStream in,long size){super(in);remaining=size;}
        public int available() throws IOException {return (int)Math.min(in.available(),remaining);}
        public int read() throws IOException {
            if (remaining==0) return -1;
            int n=in.read();
            if (n>=0) remaining--;
            return n;
        }
        public int read(byte[] b,int off,int len) throws IOException {
            if (len==0) return 0;
            if (remaining==0) return -1;
            int n=in.read(b,off,(int)Math.min(len,remaining));
            if(n>0)remaining-=n;
            return n;
        }
        public long skip(long n) throws IOException {
            long skipped=in.skip(Math.min(n,remaining));
            if(skipped>0) remaining-=skipped;
            return skipped;
        }
    }
}
