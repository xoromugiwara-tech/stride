package app.stride.training;
import android.app.*;
import org.json.JSONObject;
import org.json.JSONArray;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.label.ImageLabeling;
import com.google.mlkit.vision.label.defaults.ImageLabelerOptions;
import android.os.*;
import android.content.*;
import android.webkit.*;
import android.net.Uri;
import android.view.*;
import android.widget.Toast;
import androidx.webkit.WebViewAssetLoader;
import java.io.*;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
 WebView view;
 ValueCallback<Uri[]> picker;
 String pending;
 final String origin="https://appassets.androidplatform.net/assets/";
 private boolean ready;
 private void openShortcut(){
  if(!ready || getIntent()==null)return;
  String action=getIntent().getAction();
  if("app.stride.training.diary".equals(action))view.evaluateJavascript("diary.handle('today')",null);
  else if("app.stride.training.check".equals(action))view.evaluateJavascript("pulse.handle('check')",null);
  else if("app.stride.training.today".equals(action))view.evaluateJavascript("go('Today')",null);
  else return;
  getIntent().setAction(null);
 }
 @Override protected void onNewIntent(Intent i){super.onNewIntent(i);setIntent(i);openShortcut();}
 @Override public void onCreate(Bundle state){
  super.onCreate(state);
  view=new WebView(this);
  setContentView(view);
  if(Build.VERSION.SDK_INT>=35)view.setOnApplyWindowInsetsListener((v,i)->{
   android.graphics.Insets pad=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
   v.setPadding(pad.left,pad.top,pad.right,pad.bottom);return i;
  });
  WebSettings s=view.getSettings();
  s.setDomStorageEnabled(true);s.setJavaScriptEnabled(true);
  s.setAllowFileAccess(false);s.setAllowContentAccess(false);
  WebViewAssetLoader loader=new WebViewAssetLoader.Builder().addPathHandler("/assets/",new WebViewAssetLoader.AssetsPathHandler(this)).build();
  view.setWebViewClient(new WebViewClient(){
   @Override public void onPageFinished(WebView v,String url){if(url.equals(origin+"index.html")){ready=true;openShortcut();}}
   @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
    Uri u=r.getUrl();
    if(u.toString().startsWith(origin))return loader.shouldInterceptRequest(u);
    if(!r.isForMainFrame()&&"https".equals(u.getScheme())&&("spbucgmsauangbugible.supabase.co".equals(u.getHost())||"world.openfoodfacts.org".equals(u.getHost())||"api.nal.usda.gov".equals(u.getHost())))return null;
    return new WebResourceResponse("text/plain","utf-8",new ByteArrayInputStream(new byte[0]));
   }
   @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
    Uri u=r.getUrl();
    if(u.toString().equals(origin+"index.html"))return false;
    if(r.isForMainFrame()&&"https".equals(u.getScheme())&&r.hasGesture()){
     try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(ActivityNotFoundException ignored){}
    }
    return true;
   }
  });
  view.setWebChromeClient(new WebChromeClient(){
   @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> c,FileChooserParams p){
    if(picker!=null)picker.onReceiveValue(null);
    picker=c;startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"),8);return true;
   }
  });
  view.addJavascriptInterface(new Native(),"StrideAndroid");
  view.loadUrl(origin+"index.html");
 }
 void reply(String type,JSONObject data){
  runOnUiThread(()->{if(!isDestroyed()&&ready)view.evaluateJavascript("mobile.receive("+JSONObject.quote(type)+","+data.toString()+")",null);});
 }
 void problem(String type,String text){
  try{reply(type,new JSONObject().put("error",text));}catch(Exception ignored){}
 }
 @Override public void onRequestPermissionsResult(int code,String[] names,int[] granted){
  super.onRequestPermissionsResult(code,names,granted);
  if(code==41&&Build.VERSION.SDK_INT>=34)HealthReader.read(this);
 }
 void labelPhoto(Uri uri){
  if(uri==null){problem("image","Photo selection cancelled.");return;}
  new Thread(()->{
   try{
    InputImage image=InputImage.fromFilePath(this,uri);
    com.google.mlkit.vision.label.ImageLabeler labeler=ImageLabeling.getClient(new ImageLabelerOptions.Builder().setConfidenceThreshold(.55f).build());
    labeler.process(image).addOnSuccessListener(labels->{
     JSONArray names=new JSONArray();
     for(com.google.mlkit.vision.label.ImageLabel label:labels){
      String name=label.getText();
      if(!name.matches("(?i)food|dish|cuisine|tableware|ingredient|meal|produce|plate|bowl|table")&&names.length()<6)names.put(name);
     }
     try{reply("image",new JSONObject().put("labels",names));}catch(Exception ignored){}
    }).addOnFailureListener(e->problem("image","Cannot identify this photo.")).addOnCompleteListener(t->labeler.close());
   }catch(Exception e){problem("image","Unable to read this photo.");}
  }).start();
 }
 class Native{
  @JavascriptInterface public boolean googleEnabled(){return getString(R.string.stride_client).endsWith(".apps.googleusercontent.com");}
  @JavascriptInterface public void google(){if(!googleEnabled())return;runOnUiThread(()->AccountLogin.start(MainActivity.this));}
  @JavascriptInterface public void readHealth(){
   runOnUiThread(()->{
    if(Build.VERSION.SDK_INT<34){problem("health","Requires Android 14 or later.");return;}
    try{requestPermissions(HealthReader.READ,41);}catch(Exception e){problem("health","Health Connect is unavailable.");}
   });
  }
  @JavascriptInterface public void foodPhoto(){
   runOnUiThread(()->{
    try{startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*"),42);}
    catch(Exception e){problem("image","No photo picker available.");}
   });
  }
  @JavascriptInterface public void schedule(String time,String days){
   if(!time.matches("([01][0-9]|2[0-3]):[0-5][0-9]")||!days.matches("[0-6](,[0-6]){0,6}"))return;
   runOnUiThread(()->{
    getSharedPreferences("schedule",0).edit().putString("time",time).putString("days",days).apply();
    if(Build.VERSION.SDK_INT>=33&&checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)!=android.content.pm.PackageManager.PERMISSION_GRANTED)
     requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},3);
    Reminder.next(MainActivity.this);
   });
  }
  @JavascriptInterface public void cancel(){getSharedPreferences("schedule",0).edit().clear().apply();Reminder.next(MainActivity.this);}
  @JavascriptInterface public void exportFile(String name,String data){
   if(!name.matches("[A-Za-z0-9_-]+[.](json|csv)")||data.length()>16000000)return;
   runOnUiThread(()->{pending=data;startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(name.endsWith(".json")?"application/json":"text/csv").putExtra(Intent.EXTRA_TITLE,name),9);});
  }
 }
 @Override protected void onActivityResult(int code,int result,Intent data){
  super.onActivityResult(code,result,data);
  Uri uri=result==RESULT_OK&&data!=null?data.getData():null;
  if(code==42){labelPhoto(uri);return;}
  if(code==8&&picker!=null){picker.onReceiveValue(uri==null?null:new Uri[]{uri});picker=null;}
  if(code==9&&pending!=null){
   String body=pending;pending=null;
   if(uri!=null)new Thread(()->{try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){
    out.write(body.getBytes(StandardCharsets.UTF_8));
   }catch(Exception e){runOnUiThread(()->Toast.makeText(this,"Export failed",Toast.LENGTH_LONG).show());}}).start();
  }
 }
 @Override public void onBackPressed(){
  view.evaluateJavascript("typeof panels !== 'undefined' && panels.back()",v->{if(!"true".equals(v))moveTaskToBack(true);});
 }
 @Override protected void onDestroy(){view.destroy();super.onDestroy();}
}
