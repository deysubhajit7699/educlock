package com.subhajitdey.educlock;

import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Downloads a new EduClock APK and hands it to Android's installer. Android
 * always asks the user to confirm, and refuses any APK that is not signed
 * with the same key as the installed app.
 */
@CapacitorPlugin(name = "ApkUpdater")
public class ApkUpdaterPlugin extends Plugin {

    @PluginMethod
    public void downloadAndInstall(PluginCall call) {
        String url = call.getString("url");
        if (url == null || !url.startsWith("https://github.com/")) {
            call.reject("Updates are only downloaded from GitHub");
            return;
        }

        // The first time, the user has to allow EduClock to install apps.
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !getContext().getPackageManager().canRequestPackageInstalls()) {
            Intent allow = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getContext().getPackageName()));
            getActivity().startActivity(allow);
            call.resolve(new JSObject().put("status", "needs-permission"));
            return;
        }

        new Thread(() -> {
            try {
                install(download(url));
                call.resolve(new JSObject().put("status", "installing"));
            } catch (Exception e) {
                call.reject("Download failed: " + e.getMessage(), e);
            }
        })
            .start();
    }

    private File download(String url) throws IOException {
        File dir = new File(getContext().getCacheDir(), "updates");
        if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("No space for the update");
        File apk = new File(dir, "EduClock-update.apk");

        HttpURLConnection http = (HttpURLConnection) new URL(url).openConnection();
        http.setConnectTimeout(20000);
        http.setReadTimeout(30000);
        try {
            if (http.getResponseCode() != 200) throw new IOException("HTTP " + http.getResponseCode());
            long total = http.getContentLengthLong();
            long done = 0;
            int shown = -1;
            byte[] buffer = new byte[64 * 1024];
            try (InputStream in = http.getInputStream(); OutputStream out = new FileOutputStream(apk)) {
                for (int n; (n = in.read(buffer)) != -1;) {
                    out.write(buffer, 0, n);
                    done += n;
                    int percent = total > 0 ? (int) ((done * 100) / total) : 0;
                    if (percent != shown) {
                        shown = percent;
                        notifyListeners("progress", new JSObject().put("percent", percent));
                    }
                }
            }
            if (total > 0 && done != total) throw new IOException("Incomplete download");
        } finally {
            http.disconnect();
        }
        return apk;
    }

    private void install(File apk) {
        Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", apk);
        Intent intent = new Intent(Intent.ACTION_VIEW)
            .setDataAndType(uri, "application/vnd.android.package-archive")
            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(intent);
    }
}
