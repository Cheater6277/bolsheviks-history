package cn.history.bolsheviks;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.ActivityNotFoundException;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.InputStream;
import java.io.OutputStream;

public final class BookActivity extends Activity {
    private static final int PICK=41, SAVE=42;
    private WebView web;
    private ValueCallback<Uri[]> picked;
    private String exportPath;
    private boolean backPending;
    private static final String SHELF=BookFiles.ROOT+"shelf.html";

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout frame=new FrameLayout(this);
        frame.setBackgroundColor(Color.rgb(27,25,23));
        if(Build.VERSION.SDK_INT>=30){
            getWindow().setDecorFitsSystemWindows(false);
            frame.setOnApplyWindowInsetsListener((v,w)->{
                Insets i=w.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                v.setPadding(i.left,i.top,i.right,i.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(frame);
        web=new WebView(this);
        frame.addView(web,new FrameLayout.LayoutParams(-1,-1));
        WebSettings s=web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setSupportMultipleWindows(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setSupportZoom(true);
        s.setBuiltInZoomControls(true);
        s.setDisplayZoomControls(false);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        s.setGeolocationEnabled(false);
        s.setDefaultTextEncodingName("utf-8");
        web.setOverScrollMode(View.OVER_SCROLL_IF_CONTENT_SCROLLS);
        if(Build.VERSION.SDK_INT>=33) registerBack();
        final BookFiles files=new BookFiles(getAssets());
        web.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
                return files.load(r);
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest request){
                Uri uri=request.getUrl();
                if(BookFiles.internal(uri)) return false;
                if(request.isForMainFrame()){
                    if ("booksave".equals(uri.getScheme()) && "audio".equals(uri.getHost()) && uri.getEncodedPath()!=null && uri.getEncodedPath().startsWith("/assets/")) {
                        export(Uri.parse(BookFiles.ROOT+uri.getEncodedPath().substring(1)),uri.getQueryParameter("name"));
                    } else if ("https".equals(uri.getScheme())||"http".equals(uri.getScheme())) {
                        new AlertDialog.Builder(BookActivity.this).setTitle("打开站外资料")
                            .setMessage("此链接需要联网，将用浏览器打开。\n"+uri.getHost())
                            .setNegativeButton("留在书中",null)
                            .setPositiveButton("打开",(d,i)->{
                                try { startActivity(new Intent(Intent.ACTION_VIEW,uri).addCategory(Intent.CATEGORY_BROWSABLE)); }
                                catch(ActivityNotFoundException ignored){notifyUser("没有找到浏览器");}
                            }).show();
                    }
                }
                return true;
            }
            @Override public void onPageFinished(WebView v,String url){
                if(SHELF.equals(url)) v.clearHistory();
            }
            @Override public void onReceivedError(WebView v,WebResourceRequest r,WebResourceError e){
                if(r.isForMainFrame() && !SHELF.equals(r.getUrl().toString())){
                    notifyUser("这一页没有打开，已返回书架");
                    v.post(()->v.loadUrl(SHELF));
                }
            }
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams params){
                if(picked!=null)picked.onReceiveValue(null);
                picked=cb;
                try{
                    startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE).setType("audio/*"),PICK);
                } catch(ActivityNotFoundException ignored){
                    picked=null;cb.onReceiveValue(null);notifyUser("没有可用的文件选择器");
                }
                return true;
            }
        });
        web.setDownloadListener((url,ua,cd,mt,size)->export(Uri.parse(url),null));
        if(state!=null) exportPath=state.getString("export");
        if(state==null||web.restoreState(state)==null) web.loadUrl(SHELF);
    }

    @android.annotation.TargetApi(33)
    private void registerBack(){
        getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
            android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT,this::back);
    }

    @Override public void onBackPressed(){back();}
    private void back(){
        if(web==null||backPending)return;
        backPending=true;
        web.evaluateJavascript("Boolean(window.readerBack && window.readerBack())",result->{
            backPending=false;
            if(web==null||"true".equals(result))return;
            if(web.canGoBack())web.goBack();
            else if(!SHELF.equals(web.getUrl()))web.loadUrl(SHELF);
            else moveTaskToBack(true);
        });
    }
    private void notifyUser(String s) {
        Toast.makeText(this,s,Toast.LENGTH_SHORT).show();
    }

    private void export(Uri uri,String suggested){
        String path=BookFiles.path(uri);
        if(path==null||!path.startsWith("assets/")||!BookFiles.mime(path).startsWith("audio/")){
            notifyUser("只可导出随书音频，本地导入的录音请使用原文件");return;
        }
        if(exportPath!=null)return;
        String name=uri.getLastPathSegment();
        if(suggested!=null && suggested.length()<160 && suggested.indexOf('/')<0 &&
            suggested.indexOf('\\')<0 && BookFiles.mime(path).equals(BookFiles.mime(suggested))) name=suggested;
        exportPath=path;
        try{startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE).setType(BookFiles.mime(path)).putExtra(Intent.EXTRA_TITLE,name),SAVE);}
        catch(ActivityNotFoundException ignored){exportPath=null;notifyUser("没有可用的文件选择器");}
    }

    @Override protected void onActivityResult(int code,int result,Intent data){
        super.onActivityResult(code,result,data);
        Uri uri=result==RESULT_OK && data!=null?data.getData():null;
        if(uri!=null && !"content".equals(uri.getScheme()))uri=null;
        if(code==PICK && picked!=null){
            picked.onReceiveValue(uri==null?null:new Uri[]{uri}); picked=null;
        }
        if(code==SAVE && exportPath!=null){
            final String src=exportPath;exportPath=null;
            if(uri==null)return;
            final Uri target=uri;
            new Thread(()->{
                try(InputStream in=getAssets().open("book/"+src);
                    OutputStream out=getContentResolver().openOutputStream(target,"wt")){
                    if(out==null)throw new java.io.IOException();
                    byte[] buf=new byte[32768];
                    int n;
                    while((n=in.read(buf))!=-1)out.write(buf,0,n);
                }catch(Exception e){runOnUiThread(()->notifyUser("无法保存音频"));return;}
                runOnUiThread(()->notifyUser("已保存音频"));
            }).start();
        }
    }
    @Override protected void onSaveInstanceState(Bundle state){
        super.onSaveInstanceState(state);
        state.putString("export",exportPath);
        if(web!=null)web.saveState(state);
    }
    @Override protected void onPause(){
        if(web!=null){
            web.evaluateJavascript("if(window.historyMusic)historyMusic.pauseForVoice();document.querySelectorAll('audio,video').forEach(function(a){a.pause()})",null);
            web.onPause();
        }
        super.onPause();
    }
    @Override protected void onResume(){
        super.onResume();if(web!=null)web.onResume();
    }
    @Override protected void onDestroy(){
        if(picked!=null){picked.onReceiveValue(null);picked=null;}
        if(web!=null){((FrameLayout)web.getParent()).removeView(web);web.destroy();web=null;}
        super.onDestroy();
    }
}
