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
| Anyone | No | Nothing. Instruction PDFs download without an account. |
| Parent, guardian, teacher, or club leader | Yes (email + password, email verified) | Their own name, email, role, school or club name (teachers), consent |
| Children | Never | Nothing directly. A child never types into the site. |

## Data map

| Data | Collected from | Why | Where stored | Who can see it | Kept for |
|---|---|---|---|---|---|
| Adult name, email, password hash, role, school or club name | Adult at sign-up | Login, contact, context for feedback | Firebase Authentication and Firestore (`users`) | The adult; admins | Until the adult deletes the account |
| Consent record (checkbox, consent version, timestamp) | Adult at sign-up | Proof of permission | Firestore `users` | The adult; admins | Until the account is deleted |
| Child nickname and age range | Adult | Know which ages each experiment works for | Firestore `users/{uid}/kids` | The adult; admins | Until removed or account deleted |
| Feedback (ratings and written answers) | Adult | Improve the experiments and books | Firestore `submissions` | The adult; admins | Up to 2 years, then deleted |
| Photos and videos (optional) | Adult uploads | See how the experiments went | Cloud Storage `uploads/{uid}/...` (US-WEST1) | The adult; admins; public only if added to the gallery | Up to 2 years, or sooner if deleted or the release is withdrawn |
| Photo release (typed name, places, version, timestamp) | Adult | Record of permission to share | Firestore `submissions` | The adult; admins | With the feedback |
| Hand-signed release form (photo or PDF) | Adult upload or email | Verifiable parental consent before any public sharing | Cloud Storage `uploads/{uid}/{id}/release-form-*` or the support inbox | The adult; admins. Never public | With the feedback |
| Public gallery entry (file path, experiment, age range) | Admin, after checking the signed form | Show kids doing the experiments | Firestore `gallery` (public read) | Everyone | Until the release is withdrawn or 2 years pass |

## Consent flow

1. **Notice before sign-up.** The sign-up page summarizes what's collected, how it's used, and how long it's kept, and links to the full privacy notice.
2. **Adult-only accounts.** The adult checks "I'm the parent, guardian or teacher, and I give permission for my kids to use this site." The consent version and time are saved.
3. **Email verification.** Adding kids or sending feedback is blocked by the security rules until the adult verifies their email.
4. **Photos without faces by default.** The upload area says no names, school logos, or anything showing where they live, and no faces without a release. Admins delete any photo showing a face without a checked release.
5. **Optional photo release.** To share a child's face, the adult (a) agrees to the release online and types their full name, and (b) sends a hand-signed release form (`sheets/photo-release-form.pdf`) as a photo or scan, by upload or email. This follows the FTC's listed method of a signed consent form returned by electronic scan.
6. **Admin check.** An admin opens the signed form, confirms it's signed and matches, and clicks "I checked the signed form." The database rules refuse to add anything to the public gallery until that check is recorded.
7. **Withdrawal.** "Take back photo permission" on My account removes gallery entries and deletes the photos and videos immediately. Social media posts are taken down within 30 days.

**Open question for the reviewer:** whether the sign-up consent plus email verification is sufficient for the non-public feedback, or whether a stronger verifiable parental consent method (for example a verification provider) is needed for all accounts.

## Parent rights

- **Review:** My account shows every nickname, piece of feedback, photo, video, and release status.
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
- Have the privacy notice and release reviewed by the Safe Harbor program or a lawyer before any photo goes public.
- Decide whether to add a verification provider (for example PRIVO or Kids Web Services) based on the reviewer's advice.
