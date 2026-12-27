package app.stride.training;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

public final class StrideWidget extends AppWidgetProvider {
 @Override public void onUpdate(Context c, AppWidgetManager manager, int[] ids) {
  for(int id:ids){
   RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.stride_widget);
   int[] buttons={R.id.stride_today,R.id.stride_diary,R.id.stride_check};
   String[] routes={"today","diary","check"};
   for(int i=0;i<buttons.length;i++){
    Intent launch=new Intent(c,MainActivity.class).setAction("app.stride.training."+routes[i])
      .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
    v.setOnClickPendingIntent(buttons[i],PendingIntent.getActivity(c,i,launch,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE));
   }
   manager.updateAppWidget(id,v);
  }
 }
}
