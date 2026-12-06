# Launching the Experiment Lab with Firebase

Here is how the pieces fit together. **Firebase** holds the grown-up accounts, the feedback, and the private photos and videos. **Resend** sends the sign-up and password emails from support@gallergirls.com. **GitHub Pages** shows the website itself for free from the GallerGirls/experiment-lab repo, and any push to `main` updates the live site. **GoDaddy** points lab.gallergirls.com at GitHub Pages.

You'll make a brand-new Firebase project just for this site. Your other project, **kindness-crew-2439b**, is never opened or changed, and it stays on the free Spark plan.

**What's in this repo**
- The top level (`index.html`, `config.js`, `css`, `js`, `sheets`) is the website GitHub Pages serves.
- `CNAME` tells GitHub Pages to serve the site at lab.gallergirls.com.
- `setup/firestore.rules` and `setup/storage.rules` are the security rules pasted into Firebase.
- `setup/source` holds the experiment text and the PDF maker for future updates.
- `.gitignore` keeps passwords, keys, and secret files out of GitHub.

---

## Step 1. Create the new Firebase project

1. Go to **console.firebase.google.com** and sign in with your usual Google account.
2. Click **Create a project** (or **Add project**). Do not click kindness-crew-2439b.
3. Name it `galler-girls-lab` and click **Continue**.
4. Turn **Google Analytics off** (you don't need it) and click **Create project**. Wait about a minute, then click **Continue**.

## Step 2. Switch only this project to Blaze, with a $5 budget alert

Blaze is required for photo and video uploads. You pay only for what you use beyond the free amounts, and this site should stay inside them. New storage in the US-CENTRAL1, US-EAST1, or US-WEST1 regions includes 5 GB free each month.

1. Make sure the project name at the top left says **galler-girls-lab**.
2. Click **Upgrade** next to "Spark plan" at the bottom left, then choose **Blaze**.
3. Pick or create a Cloud Billing account and enter your card. You type this yourself.
4. When it offers **Set a budget alert**, type `5` and finish. That emails you if this project's bill reaches $5.
5. If you didn't see that option, set the alert manually.
   1. Go to **console.cloud.google.com/billing** and open your billing account.
   2. Click **Budgets & alerts**, then **Create budget**.
   3. Name it `Experiment Lab`. Under **Projects**, select only **galler-girls-lab**. Click **Next**.
   4. Choose **Specified amount** and enter `5`. Click **Next**.
   5. Keep alerts at 50%, 90%, and 100% of **Actual** spend, and check **Email alerts to billing admins and users**. Click **Finish**.

A budget alert warns you. It doesn't stop charges by itself. If you ever get an alert, tell Claude before changing anything.

## Step 3. Turn on email sign-in

1. Left menu, open **Build**, then **Authentication**, and click **Get started**.
2. Click **Email/Password**, switch on the first toggle only, and click **Save**.

## Step 4. Create the database and paste its rules

1. Left menu, open **Build**, then **Firestore Database**, and click **Create database**.
2. Location: **nam5 (United States)**. Click **Next**.
3. Choose **Start in production mode** and click **Create**.
4. Open the **Rules** tab. Delete everything there, paste all of `setup/firestore.rules`, and click **Publish**.

## Step 5. Create photo and video storage and paste its rules

1. Left menu, open **Build**, then **Storage**, and click **Get started**.
2. Location: choose **US-WEST1** (or US-CENTRAL1 or US-EAST1, which also include the free 5 GB). Don't pick another region.
3. Choose **Start in production mode** and click **Create**.
4. Open the **Rules** tab. Delete everything, paste all of `setup/storage.rules`, and click **Publish**.
5. If it asks to let Storage read Firestore so it can check who's an admin, click **Grant**.

## Step 6. Connect the website to Firebase

1. Click the gear next to **Project Overview**, then **Project settings**.
2. Under **Your apps**, click the **</>** (Web) button. Name it `Experiment Lab`. Leave Firebase Hosting unchecked. Click **Register app**.
3. You'll see a `firebaseConfig` block. Copy the six values into the matching spots in `config.js`. These values are meant to be public, because every Firebase website shows them. The security rules are what protect the data.
4. In `config.js`, change `CONTACT_EMAIL` to the email parents should write to.
5. Save the file.

## Step 7. Turn on GitHub Pages

1. On github.com, open **GallerGirls/experiment-lab**, then **Settings**, then **Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**, **Branch** to `main`, and folder to `/ (root)`. Click **Save**.
3. Under **Custom domain**, it should already show `lab.gallergirls.com` because of the `CNAME` file.

## Step 8. Point lab.gallergirls.com at GitHub Pages

1. In GoDaddy, go to **My Products**, then **DNS** for gallergirls.com, and click **Add New Record**.
   - Type **CNAME**, Name `lab`, Value `gallergirls.github.io`, TTL **1 hour**. Save.
2. Back in GitHub Pages settings, wait for the DNS check to pass, then check **Enforce HTTPS**. This can take up to an hour.
3. In Firebase, open **Authentication**, then **Settings**, then **Authorized domains**. Click **Add domain** and add `lab.gallergirls.com`.

## Step 9. Make yourself the admin

1. Visit **https://lab.gallergirls.com**, click **Join free**, and sign up. Click the link in the verification email (check spam), then press **I've verified** on My account.
2. In Firebase, open **Authentication**, then **Users**, and copy your **User UID**.
3. Open **Firestore Database**, then **Data**, and click **Start collection**.
   - Collection ID `admins`, then **Next**.
   - Document ID: paste your User UID.
   - Add a field named `name`, type **string**, value of your first name. Click **Save**.
4. Reload the site. An **Admin** link appears at the top.

**For a second admin.** In **Authentication**, then **Users**, click **Add user** and enter their email and a password they choose. Then add another document in `admins` with their User UID. They log in with that and goes straight to Admin.

## Step 10. Test before you share

- [ ] Sign up as a test parent using a second email, and confirm the verification email arrives
- [ ] Add a kid and send feedback with one photo and one short video
- [ ] Try a video over 30 seconds and make sure it's blocked
- [ ] On your admin login, see the feedback and play the video
- [ ] On the test parent, press **Delete my account and everything in it**, then confirm it disappeared from Admin
- [ ] Download a PDF while logged out

## Costs and upkeep

- **Expected cost is $0 a month.** About 100 full 50 MB videos fit in the free 5 GB. Past that, Firebase charges about $0.10 per extra GB each month. Your $5 alert will warn you long before costs matter.
- **Nothing pauses.** The project stays awake whether or not anyone visits.
- **Nothing else that costs money gets added** without asking you first.
- **Updating instructions.** After your test runs, Claude can update the text and PDFs. Then the changes get pushed to `main`, and GitHub Pages updates the live site in a minute or two.

## Keeping secrets out of GitHub

Everything in this repo is safe to keep in GitHub, including `config.js`, because Firebase web settings aren't secret. Never add your Google password, a Firebase **service account** file (a .json file whose name includes "adminsdk"), or anything labeled "private key." The `.gitignore` file blocks the common ones automatically.

## How it's set up now (December 2026)

- **Live site:** https://lab.gallergirls.com, served by GitHub Pages from `main` in GallerGirls/experiment-lab, with HTTPS enforced. GoDaddy has a CNAME `lab` pointing to `gallergirls.github.io`.
- **Firebase project:** ID `galler-girls-lab`, display name Galler Girls Lab, on Blaze with a $5 budget alert. The Google Cloud $300 free trial ends around March 5, 2027. Near then, open console.cloud.google.com/billing and click **Activate** if it appears, so uploads keep working.
- **Storage:** bucket `galler-girls-lab.firebasestorage.app` in US-WEST1, the no-cost location.
- **Emails:** Firebase Authentication, then Templates, then SMTP settings send through Resend. Host `smtp.resend.com`, port 587, STARTTLS, username `resend`, password is a Resend API key with sending access to gallergirls.com only. Sender `support@gallergirls.com`. The Firebase template editor is blocked for this project. The name in the email subject (Galler Girls Lab) is the project's public-facing name, which is set inside the Google sign-in provider settings. Google sign-in was turned on only to set that name and then turned back off, which keeps the name. Leave Google sign-in disabled, because the site's sign-up and permission checkbox depend on email sign-up.
- **Resend domain records in GoDaddy:** TXT `resend._domainkey`, CNAME `send` and CNAME `rsend`. Receiving is off in Resend, so support@ mail still goes to Microsoft 365.
- **GoDaddy SMTP Authentication** for support@ is turned off. It isn't needed.
- **Admins:** listed in Firestore under `admins`, one document per admin, with the person's Authentication User UID as the document ID.

### Adding another admin

1. Firebase, **Authentication**, **Users**, then **Add user**. Enter their email and a password they choose.
2. Copy their new **User UID**.
3. Firestore, **Data**, open `admins`, then **Add document**. Paste their UID as the Document ID and add a `name` field with their first name.
4. They log in at lab.gallergirls.com and clicks **Admin**.
