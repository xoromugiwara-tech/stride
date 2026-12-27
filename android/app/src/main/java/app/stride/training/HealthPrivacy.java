package app.stride.training;
import android.app.Activity;
import android.os.Bundle;
import android.widget.TextView;
public class HealthPrivacy extends Activity {
 @Override protected void onCreate(Bundle state){
  super.onCreate(state);TextView t=new TextView(this);t.setPadding(48,100,48,48);t.setTextSize(18);
  t.setText("Stride · Health Connect\n\nStride reads steps and exercise time for today and sleep for the past 24 hours only when you request it. No records are written to Health Connect.\n\nRaw results are discarded when you leave the screen. If you choose to copy sleep into a check-in, the saved value is included in optional account backups.\n\nRevoke permissions in Health Connect. You can erase local data or delete your account from Progress → Privacy.");
  setContentView(t);
 }
}
