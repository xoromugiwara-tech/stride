package app.stride.training;
import androidx.credentials.*;
import androidx.credentials.exceptions.GetCredentialException;
import com.google.android.libraries.identity.googleid.*;
import android.os.Handler;
import android.os.Looper;
import org.json.JSONObject;

final class AccountLogin {
 static void start(MainActivity a){
  String client=a.getString(R.string.stride_client);
  if(client.isEmpty())return;
  GetSignInWithGoogleOption option=new GetSignInWithGoogleOption.Builder(client).build();
  GetCredentialRequest request=new GetCredentialRequest.Builder().addCredentialOption(option).build();
  CredentialManager.create(a).getCredentialAsync(a,request,null,r->new Handler(Looper.getMainLooper()).post(r),
    new CredentialManagerCallback<GetCredentialResponse,GetCredentialException>(){
     @Override public void onResult(GetCredentialResponse response){
      try{
       String jwt=GoogleIdTokenCredential.createFrom(response.getCredential().getData()).getIdToken();
       a.view.evaluateJavascript("googleResult("+JSONObject.quote(jwt)+")",null);
      }catch(Exception e){onError(null);}
     }
     @Override public void onError(GetCredentialException e){a.view.evaluateJavascript("googleResult(null)",null);}
    });
 }
}
