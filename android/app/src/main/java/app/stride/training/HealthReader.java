package app.stride.training;
import android.health.connect.*;
import android.health.connect.datatypes.AggregationType;
import android.health.connect.datatypes.StepsRecord;
import android.health.connect.datatypes.ExerciseSessionRecord;
import android.health.connect.datatypes.SleepSessionRecord;
import android.os.OutcomeReceiver;
import java.time.*;
import org.json.JSONObject;

@android.annotation.TargetApi(34)
final class HealthReader {
 static final String[] READ={"android.permission.health.READ_STEPS","android.permission.health.READ_SLEEP","android.permission.health.READ_EXERCISE"};
 static void read(MainActivity activity){
  HealthConnectManager mgr=activity.getSystemService(HealthConnectManager.class);
  if(mgr==null){activity.problem("health","Health Connect is unavailable.");return;}
  JSONObject result=new JSONObject();
  Instant now=Instant.now(),midnight=LocalDate.now().atStartOfDay(ZoneId.systemDefault()).toInstant();
  int[] left={3};
  Runnable done=()->{if(--left[0]==0)activity.reply("health",result);};
  query(activity,mgr,midnight,now,StepsRecord.STEPS_COUNT_TOTAL,"steps",0,result,done);
  query(activity,mgr,now.minus(Duration.ofHours(24)),now,SleepSessionRecord.SLEEP_DURATION_TOTAL,"sleep",1,result,done);
  query(activity,mgr,midnight,now,ExerciseSessionRecord.EXERCISE_DURATION_TOTAL,"minutes",2,result,done);
 }
 private static void query(MainActivity a,HealthConnectManager mgr,Instant start,Instant end,AggregationType<Long> metric,String name,int index,JSONObject out,Runnable done){
  if(a.checkSelfPermission(READ[index])!=android.content.pm.PackageManager.PERMISSION_GRANTED){done.run();return;}
  try{
   TimeInstantRangeFilter range=new TimeInstantRangeFilter.Builder().setStartTime(start).setEndTime(end).build();
   AggregateRecordsRequest<Long> request=new AggregateRecordsRequest.Builder<Long>(range).addAggregationType(metric).build();
   mgr.aggregate(request,a.getMainExecutor(),new OutcomeReceiver<AggregateRecordsResponse<Long>,HealthConnectException>(){
    public void onResult(AggregateRecordsResponse<Long> data){
     try{Long v=data.get(metric);if(v!=null)out.put(name,index==2?v/60000:v);}catch(Exception ignored){}finally{done.run();}
    }
    public void onError(HealthConnectException e){done.run();}
   });
  }catch(RuntimeException e){done.run();}
 }
}
