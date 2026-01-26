
# ⚠️ Action Required: Fix Google Login

You are getting `redirect_uri_mismatch` ("Access blocked") because your local development URL (`http://localhost:3000`) is not whitelisted in your Google Cloud or Supabase settings.

Since I cannot access your Google account, **you must perform the following steps:**

### Step 1: Go to Google Cloud Console
1.  Navigate to [https://console.cloud.google.com/apis/credentials](https://console.cloud.google.com/apis/credentials).
2.  Make sure you are in the correct project.
3.  Under **"OAuth 2.0 Client IDs"**, click on the client you created for this project (it usually starts with `11558...`).

### Step 2: Update "Authorized Javascript Origins"
1.  Look for **"Authorized Javascript origins"**.
2.  Add EXACTLY this URL: 
    ```
    http://localhost:3000
    ```
3.  (If you see `http://localhost:3001` or others, remove them or keep them, but `3000` MUST be there).

### Step 3: Update "Authorized Redirect URIs"
1.  Look for **"Authorized redirect URIs"**.
2.  If you are using Supabase Auth (Sign In page), you must add your Supabase Callback URL:
    ```
    https://<YOUR_SUPABASE_ID>.supabase.co/auth/v1/callback
    ```
    *(You can find this URL in your Supabase Dashboard -> Authentication -> Providers -> Google)*.

### Step 4: Check Supabase Dashboard
1.  Go to [https://supabase.com/dashboard](https://supabase.com/dashboard).
2.  Select your project -> **Authentication** -> **URL Configuration**.
3.  Ensure **Site URL** is set to:
    ```
    http://localhost:3000
    ```
4.  Adding `http://localhost:3000/*` to "Redirect URLs" is also recommended.

### Step 5: Save & Wait
1.  Click **SAVE** in Google Cloud Console.
2.  **Wait 5 minutes**. Google changes can take a few minutes to propagate.

---

### Alternate Workaround (Use Email Config)
If you cannot verify the Google Cloud settings right now, you can sign up using **Email & Password** on the login page. This works immediately via Supabase without Google's strict checking.

### Alternate Workaround (Manual Import)
I have updated the **Import Modal** to allow manual data pasting.
1.  Go to **Import Data**.
2.  Click **"Copied Text"**.
3.  Paste your CSV data directly there.
