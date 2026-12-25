package app.stride.training;
import android.app.*;
import android.content.*;
import java.util.Calendar;

public class Reminder extends BroadcastReceiver {
 static final String ACTION="app.stride.training.REMIND";
 static void next(Context c){
  AlarmManager mgr=c.getSystemService(AlarmManager.class);
  PendingIntent pi=PendingIntent.getBroadcast(c,1,new Intent(c,Reminder.class).setAction(ACTION),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
  mgr.cancel(pi);
  SharedPreferences prefs=c.getSharedPreferences("schedule",0);
  String time=prefs.getString("time",""),days=prefs.getString("days","");
  if(time.isEmpty())return;
  Calendar date=Calendar.getInstance();
  date.set(Calendar.HOUR_OF_DAY,Integer.parseInt(time.substring(0,2)));
  date.set(Calendar.MINUTE,Integer.parseInt(time.substring(3)));
  date.set(Calendar.SECOND,0);date.set(Calendar.MILLISECOND,0);
  for(int n=0;n<8;n++){
   if(date.getTimeInMillis()>System.currentTimeMillis()&&days.contains(String.valueOf(date.get(Calendar.DAY_OF_WEEK)-1))){
    mgr.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,date.getTimeInMillis(),pi);break;
   }
   date.add(Calendar.DAY_OF_MONTH,1);
  }
 }
 @Override public void onReceive(Context c,Intent intent){
  if(ACTION.equals(intent.getAction())&&!c.getSharedPreferences("schedule",0).getString("days","").isEmpty()){
   NotificationManager nm=c.getSystemService(NotificationManager.class);
   nm.createNotificationChannel(new NotificationChannel("training","Training days",NotificationManager.IMPORTANCE_DEFAULT));
   PendingIntent launch=PendingIntent.getActivity(c,0,new Intent(c,MainActivity.class),PendingIntent.FLAG_IMMUTABLE);
   if(android.os.Build.VERSION.SDK_INT<33||c.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)==android.content.pm.PackageManager.PERMISSION_GRANTED)
    nm.notify(21,new Notification.Builder(c,"training").setSmallIcon(R.drawable.mark).setContentTitle("Stride").setContentText("Your training session is ready.").setContentIntent(launch).setAutoCancel(true).build());
  }
  next(c);
 }
}
