package io.github.lsmcraft.cartas;

import android.content.Context;
import android.view.View;
import android.webkit.WebView;

/** Chromium congela del todo una página que lleva 5 minutos oculta, y la búsqueda moría. Mientras haya algo que mantener vivo, no se entera de que lo está. */
class Vista extends WebView {
  private boolean aguanta;
  private int real = View.VISIBLE;

  Vista(Context c) { super(c); }

  void aguanta(boolean si) { if (aguanta != si) { aguanta = si; super.onWindowVisibilityChanged(si ? View.VISIBLE : real); } }

  @Override protected void onWindowVisibilityChanged(int v) { real = v; super.onWindowVisibilityChanged(aguanta ? View.VISIBLE : v); }
}
