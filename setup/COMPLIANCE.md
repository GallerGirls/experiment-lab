# Experiment Lab: privacy and data guide for reviewers

This guide is for a COPPA Safe Harbor reviewer (for example PRIVO or kidSAFE) or a lawyer. It explains what the site collects, from whom, where it's stored, who can see it, how long it's kept, and how families control it. The public privacy notice is at https://lab.gallergirls.com/#/privacy.

## What the site is

- **Operator:** The Galler Girls, authors of the Big Questions, Bright Futures children's science books. Contact support@gallergirls.com.
- **Purpose:** Kids download the five experiments from the books, try them, and a grown-up sends feedback so the experiments can be improved.
- **Audience:** The content is for children (roughly ages 8 to 14), so the site is treated as child-directed. Only adults hold accounts.
- **No ads, analytics, tracking cookies, or third-party scripts** that collect data. Fonts load from a public CDN (jsDelivr) without cookies.

## Who provides information

| Who | Account? | What they provide |
|---|---|---|
| Anyone | No | Nothing to download instructions. |
| Anyone, including children | No | Optional written feedback: a STEM name, experiment, how it went, optional age range. No real name, email, or contact info is requested. |
| Parent, guardian, teacher, or club leader | Yes (email + password, email verified) | Their own name, email, role, school or club name (teachers), consent |
| Children | Never hold accounts | Only the no-account written feedback above. Children can't upload photos or videos. |

## Data map

| Data | Collected from | Why | Where stored | Who can see it | Kept for |
|---|---|---|---|---|---|
| Adult name, email, password hash, role, school or club name | Adult at sign-up | Login, contact, context for feedback | Firebase Authentication and Firestore (`users`) | The adult; admins | Until the adult deletes the account |
| Consent record (checkbox, consent version, timestamp) | Adult at sign-up | Proof of permission | Firestore `users` | The adult; admins | Until the account is deleted |
| Child nickname and age range | Adult | Know which ages each experiment works for | Firestore `users/{uid}/kids` | The adult; admins | Until removed or account deleted |
| Feedback (ratings and written answers) | Adult | Improve the experiments and books | Firestore `submissions` | The adult; admins | Up to 2 years, then deleted |
| No-account written feedback (STEM name, experiment, worked, rating, answers, optional age range) | Anyone, often a child | Improve the experiments and books | Firestore `publicFeedback` | Admins only | Up to 2 years, then deleted |
| Photos and videos without faces (optional) | Adult uploads | See how the experiments went | Cloud Storage `uploads/{uid}/{feedbackId}/nf-*` (US-WEST1) | The adult; admins; public only if marked OK to share and added to the gallery | Up to 2 years, or sooner if deleted or consent is withdrawn |
| Star photos and videos with faces (optional, consent on file only) | Adult uploads | Show kids doing the experiments | Cloud Storage `uploads/{uid}/{feedbackId}/star-*` | The adult; admins; public only if marked OK to share and added to the gallery | Up to 2 years, or sooner if deleted or consent is withdrawn |
| Parent consent record (typed name, places, version, signed, checked, and withdrawn times) | Adult | Proof of permission for photos and videos | Firestore `consents/{uid}` | The adult; admins | Until the account is deleted |
| Hand-signed parent consent form(s) (photo or PDF, one per child for teachers) | Adult upload or email | Verifiable parental consent before star photos and videos (faces) are accepted | Cloud Storage `uploads/{uid}/consent/consent-form-*` or the support inbox | The adult; admins. Never public | Until the account is deleted |
| "OK to share" choice per feedback | Adult | Parent decides which uploads may be shared | Firestore `submissions` | The adult; admins | With the feedback |
| Public gallery entry (file path, experiment, age range) | Admin | Show kids doing the experiments | Firestore `gallery` (public read) | Everyone | Until consent is withdrawn, the upload is deleted, or 2 years pass |

## Consent flow

0. **No-account written feedback.** Anyone can send written feedback without an account. The form asks for no real names. Instead the child picks a STEM name built only from fixed science word lists and a number (for example "Curious Comet 27"), enforced by the database rules, so it can't be a real name or contact information. It is remembered only in the browser's local storage on that device and is used only to see when feedback comes from the same child. No device identifiers or tracking are used. The form also reminds kids not to type their name, school, email, phone number, or where they live. The site blanks out email addresses and phone numbers before saving, and the database rules refuse text containing an email address or 7 or more digits in a row. Admins delete anything personal that slips through, and this feedback is never published as written. The intent is to collect no personal information from children, so no parental consent is needed for this path. Spam is limited with Firebase App Check (reCAPTCHA v3).
1. **Notice before sign-up.** The sign-up page summarizes what's collected, how it's used, and how long it's kept, and links to the full privacy notice.
2. **Adult-only accounts.** The adult checks "I'm the parent, guardian or teacher, and I give permission for my kids to use this site." The consent version and time are saved.
3. **Email verification.** Adding kids or sending feedback is blocked by the security rules until the adult verifies their email.
4. **Written first, then a photo choice.** Every feedback starts with written answers. Then the adult picks one:
   - **No thanks:** written feedback only.
   - **Photos or videos without faces:** any verified adult. The upload area says no faces, names, school logos, or anything showing where they live. Files are stored with an `nf-` prefix. The adult chooses whether they're OK to share. Admins check for faces before sharing and delete any that show one.
   - **Star in it (faces):** only after a parent consent form is on file. To set it up, the adult agrees to the consent terms online, types their full name, and uploads a hand-signed parent consent form (`sheets/parent-consent-form.pdf`) as a photo or scan. Teachers upload one form per child, signed by each child's parent or guardian. This follows the FTC's listed method of a signed consent form returned by electronic scan. Files are stored with a `star-` prefix.
5. **Admin check.** An admin opens the signed form, confirms it's hand-signed, the name matches, and the children match the account's nicknames, then clicks "I checked the signed form." Until then, the Firestore and Storage rules refuse every star upload from that account.
6. **Sharing choice.** On each feedback with photos or videos, the adult chooses whether they're OK to share. Only uploads marked OK to share can be added to the public gallery or used on social media and in talks. Star uploads also need consent on file. Both are enforced by the rules.
7. **Upload rules.** No names, school logos, or anything showing where the family lives.
8. **Withdrawal.** "Take back starring permission" on My account marks the consent withdrawn, removes the account's gallery entries, and deletes every photo and video from the account immediately. Social media posts are taken down within 30 days.

**Open questions for the reviewer:** whether the no-account written feedback path (designed to collect no personal information) is acceptable as built; whether the sign-up consent plus email verification is sufficient for written feedback (which holds a child's nickname and age range), and whether the hand-signed form checked by an admin is sufficient for photos and videos, or whether a verification provider is recommended.

## Parent rights

- **Review:** My account shows every nickname, piece of feedback, photo, video, sharing choice, and the consent status.
- **Delete:** delete single feedback, a kid's nickname, or the whole account ("Delete my account and everything in it") at any time. Email requests are honored within 30 days.
- **Refuse further collection:** nothing is collected unless the adult sends it. Photos are always optional.

## Security

- HTTPS enforced on lab.gallergirls.com (GitHub Pages).
- Firestore and Storage security rules (`setup/firestore.rules`, `setup/storage.rules`) restrict every family's data to that family and admins, validate every field, cap file sizes and types, and require email verification for adding kids, feedback, and uploads.
- Admins are listed in a Firestore `admins` collection that can only be changed in the Firebase console. Keep the admin list small.
- The Firebase web settings in `config.js` are public by design. No passwords, service account files, or private keys are stored in the repository. `.gitignore` blocks common secret files.
- Email is sent through Resend with an API key limited to sending for gallergirls.com. The key is stored only in Firebase's SMTP settings.
- Firebase project billing has a $5 budget alert.

## Data retention

The privacy notice promises deletion after 2 years. The Admin page shows how many items are older than that and has a "Delete them now" button. Check it at least every few months. The retention period is set by `RETENTION_YEARS` in `config.js`.

## Still to do

- Add a mailing address and phone number for the operator to `CONTACT_ADDRESS` and `CONTACT_PHONE` in `config.js`. The privacy notice shows them when filled in.
- Have the privacy notice and parent consent form reviewed by the Safe Harbor program or a lawyer before any photo goes public.
- Decide whether to add a verification provider (for example PRIVO or Kids Web Services) based on the reviewer's advice.
