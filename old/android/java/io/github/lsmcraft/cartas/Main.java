package io.github.lsmcraft.cartas;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.*;
import android.widget.FrameLayout;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/** El juego de /old en una ventana propia. Abre la última versión publicada; sin internet, la última que bajó o la que trae dentro. */
public class Main extends Activity {
  static final String URL = "https://lsmcraft.github.io/cartas/old/";
  // El botón atrás hace lo mismo que el botón de salir de cada pantalla. Devuelve 0 en el menú: ahí sí se sale
  static final String ATRAS = "(()=>{for(const[s,b]of[['#zoom.on','#zoom'],['#chat.open','#cb'],['#end.on','#back'],['#menu.sala','#sc'],['#menu.wait','#cx'],['#x.on','#x']])"
    + "if(document.querySelector(s)){document.querySelector(b).click();return 1}return 0})()";
  static Main actual;
  Vista web;
  boolean delante;

  /** Lo que la página puede pedirle a la app: window.Cartas */
  class Puente {
    @JavascriptInterface public void cola(boolean si) { runOnUiThread(() -> { if (!si) Cola.para(Main.this); else { permiso(); Cola.empieza(Main.this); } }); }
    @JavascriptInterface public void avisa(String t, boolean fin) { runOnUiThread(() -> Cola.avisa(Main.this, t, fin)); }
  }

  void permiso() {
    if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != 0) requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 1);
  }

  @Override public void onRequestPermissionsResult(int n, String[] p, int[] r) { Cola.fijate(this); } // recién concedido: ya se puede enseñar

  void cancela() { web.evaluateJavascript("document.querySelector(document.querySelector('#menu.sala')?'#sc':'#cx').click()", null); }

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    actual = this;
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    FrameLayout marco = new FrameLayout(this);
    web = new Vista(this);
    web.setBackgroundColor(getColor(R.color.fondo));
    marco.addView(web);
    setContentView(marco);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setTextZoom(100);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false); // que siga buscando sin estar a la vista
    web.addJavascriptInterface(new Puente(), "Cartas");
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    web.setWebChromeClient(new WebChromeClient());
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        if (!r.isForMainFrame() || !r.getUrl().toString().startsWith(URL)) return null;
        try { return new WebResourceResponse("text/html", "utf-8", juego()); } catch (IOException e) { return null; }
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        if (r.getUrl().toString().startsWith(URL)) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception e) { }
        return true;
      }
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; } // sin memoria: se vuelve a abrir
    });
    // El teclado sube la mesa solo lo justo para ver lo que se escribe, sin encogerla
    marco.setOnApplyWindowInsetsListener((v, i) -> {
      int t = Build.VERSION.SDK_INT >= 30 ? i.getInsets(WindowInsets.Type.ime()).bottom : i.getSystemWindowInsetBottom();
      if (t < marco.getHeight() / 6) web.setTranslationY(0);
      else web.evaluateJavascript("(document.activeElement||document.body)?.getBoundingClientRect().bottom/innerHeight", x -> {
        try { web.setTranslationY(-Math.max(0, Math.min(t, Float.parseFloat(x) * web.getHeight() + 24 - (web.getHeight() - t)))); } catch (NumberFormatException e) { }
      });
      return i;
    });
    if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
    if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::atras);
    web.loadUrl(URL);
  }

  InputStream juego() throws IOException {
    File f = new File(getFilesDir(), "juego.html");
    SharedPreferences p = getSharedPreferences("juego", 0);
    long app;
    try { app = getPackageManager().getPackageInfo(getPackageName(), 0).lastUpdateTime; } catch (Exception e) { app = 0; }
    if (p.getLong("app", 0) != app) { f.delete(); p.edit().clear().putLong("app", app).commit(); } // app nueva: vale más la copia que trae
    HttpURLConnection c = null;
    try {
      c = (HttpURLConnection) new URL(URL).openConnection();
      c.setConnectTimeout(4000);
      c.setReadTimeout(6000);
      c.setUseCaches(false);
      if (f.exists() && p.contains("etag")) c.setRequestProperty("If-None-Match", p.getString("etag", ""));
      if (c.getResponseCode() == 200 && c.getURL().toString().equals(URL)) {
        byte[] h = todo(c.getInputStream());
        String fin = new String(h, Math.max(0, h.length - 40), Math.min(40, h.length), StandardCharsets.UTF_8);
        if (h.length > 1000000 && fin.contains("</html>")) { // entera
          File n = new File(getFilesDir(), "nuevo.html");
          try (FileOutputStream o = new FileOutputStream(n)) { o.write(h); }
          if (n.renameTo(f)) p.edit().putString("etag", c.getHeaderField("ETag")).commit();
          return new ByteArrayInputStream(h);
        }
      }
    } catch (IOException e) { // sin internet
    } finally { if (c != null) c.disconnect(); }
    return f.exists() ? new FileInputStream(f) : getAssets().open("index.html");
  }

  static byte[] todo(InputStream i) throws IOException {
    ByteArrayOutputStream o = new ByteArrayOutputStream(4 << 20);
    byte[] b = new byte[65536];
    for (int n; (n = i.read(b)) > 0; ) o.write(b, 0, n);
    return o.toByteArray();
  }

  void atras() { web.evaluateJavascript(ATRAS, r -> { if (!"1".equals(r)) moveTaskToBack(true); }); }

  @Override public void onBackPressed() { atras(); }

  @Override public void onWindowFocusChanged(boolean si) {
    super.onWindowFocusChanged(si);
    if (si) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
      | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }

  @Override protected void onStart() { super.onStart(); delante = true; Cola.vuelve(this); }

  @Override protected void onStop() { delante = false; super.onStop(); }

  @Override protected void onDestroy() {
    if (actual == this) { actual = null; Cola.para(this); }
    if (web != null) web.destroy();
    super.onDestroy();
  }
}
