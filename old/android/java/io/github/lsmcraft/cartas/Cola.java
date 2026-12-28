package io.github.lsmcraft.cartas;

import android.app.*;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.*;

/** Mantiene viva la búsqueda de partida con la app en segundo plano, y avisa cuando aparece alguien. */
public class Cola extends Service {
  static final int BUSCA = 1, AVISO = 2;
  static final long LIMITE = 3600000; // buscar gasta batería: a la hora se deja
  static boolean busca; // buscando; false con el servicio en marcha: ya hay partida y falta que vuelva el jugador
  static Cola viva;
  final Handler reloj = new Handler(Looper.getMainLooper());
  PowerManager.WakeLock despierto;

  static NotificationManager nm(Context c) { return c.getSystemService(NotificationManager.class); }

  static void empieza(Main m) {
    busca = true;
    m.web.aguanta(true);
    NotificationChannel a = new NotificationChannel("cola", "Buscando partida", NotificationManager.IMPORTANCE_LOW), b = new NotificationChannel("partida", "Partida encontrada", NotificationManager.IMPORTANCE_HIGH);
    a.setShowBadge(false);
    b.enableVibration(true);
    b.setVibrationPattern(new long[]{0, 250, 120, 250});
    nm(m).createNotificationChannel(a);
    nm(m).createNotificationChannel(b);
    try { m.startService(new Intent(m, Cola.class)); } catch (IllegalStateException e) { } // solo se puede con la app delante
  }

  static void para(Context c) {
    busca = false;
    if (Main.actual != null && Main.actual.web != null) Main.actual.web.aguanta(false);
    nm(c).cancel(AVISO);
    c.stopService(new Intent(c, Cola.class));
  }

  /** fin: ya hay partida. El servicio sigue hasta que el jugador vuelva, para no perder la conexión. */
  static void avisa(Main m, String t, boolean fin) {
    if (fin) busca = false;
    if (m.delante) { if (fin) para(m); return; }
    nm(m).notify(AVISO, new Notification.Builder(m, "partida").setSmallIcon(R.drawable.aviso).setColor(0xff1fa3dc).setContentTitle(t).setCategory(Notification.CATEGORY_CALL)
      .setContentIntent(abre(m)).setAutoCancel(true).build());
    fijate(m);
  }

  static void fijate(Context c) { if (viva != null) nm(c).notify(BUSCA, viva.fija()); }

  static void vuelve(Main m) { // el jugador vuelve a la app
    nm(m).cancel(AVISO);
    if (!busca) para(m);
  }

  static PendingIntent abre(Context c) {
    return PendingIntent.getActivity(c, 0, new Intent(c, Main.class).setAction(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE);
  }

  Notification fija() {
    Notification.Builder b = new Notification.Builder(this, "cola").setSmallIcon(R.drawable.aviso).setColor(0xff1fa3dc).setContentTitle(busca ? "Buscando partida…" : "En partida").setContentIntent(abre(this)).setOngoing(true);
    if (Build.VERSION.SDK_INT >= 31) b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
    if (busca) b.addAction(new Notification.Action.Builder(null, "Cancelar", PendingIntent.getService(this, 1, new Intent(this, Cola.class).setAction("cancela"), PendingIntent.FLAG_IMMUTABLE)).build());
    return b.build();
  }

  @Override public int onStartCommand(Intent i, int f, int id) {
    if (i != null && "cancela".equals(i.getAction())) { cancela(); return START_NOT_STICKY; }
    viva = this;
    if (Build.VERSION.SDK_INT >= 29) startForeground(BUSCA, fija(), ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC); else startForeground(BUSCA, fija());
    if (despierto == null) { despierto = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "cartas:cola"); despierto.setReferenceCounted(false); }
    despierto.acquire(LIMITE + 60000);
    reloj.removeCallbacksAndMessages(null);
    reloj.postDelayed(() -> { Main m = Main.actual; boolean b = busca; cancela(); if (b && m != null) avisa(m, "No apareció nadie", false); }, LIMITE);
    return START_NOT_STICKY;
  }

  void cancela() { if (Main.actual != null && busca) Main.actual.cancela(); para(this); }

  @Override public void onTaskRemoved(Intent i) { para(this); }

  @Override public void onDestroy() {
    viva = null;
    reloj.removeCallbacksAndMessages(null);
    if (despierto != null) despierto.release();
    super.onDestroy();
  }

  @Override public IBinder onBind(Intent i) { return null; }
}
