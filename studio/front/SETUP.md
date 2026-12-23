# Gravetide accounts: what is set up and how to look after it

Everything needed is switched on in your Firebase project, **gravetide**. The game finds it through `account_config.js`. Nothing links Firebase to GitHub: GitHub serves the game, and the game talks to Firebase.

## What is on
- **Sign-in:** Google, and email with password. Firebase holds the passwords; neither you nor the game can see them.
- **Allowed address:** `matthewrobertson90.github.io`. If the game moves to another address, add it in Security, Authentication, Settings, Authorized domains, or Google sign-in will stop working there.
- **Email enumeration protection:** a failed sign-in or password reset does not reveal whether an email has an account.
- **Database:** Cloud Firestore in Melbourne (`australia-southeast2`). The place cannot be changed later.
- **Rules:** each player can reach only their own salvors. The master copy is `firestore.rules`. If it changes, paste all of it into Databases & Storage, Firestore, Rules, and press Publish.

## Check it once, about five minutes
1. Open the game on GitHub Pages, sign in with Google, and make a salvor. Do this on your phone as well.
2. Open it on another device with the same account. The salvor should be there.
3. Make a second account with an email and password. It should start empty.

## Worth doing
- **Stay on the free Spark plan.** With no card attached there can be no bill. The free limit is 20,000 saves and 50,000 reads a day. If a day fills up, players keep their progress in their browser and it is sent later.
- **Limit the key to your site.** In the Google Cloud console choose the gravetide project, then APIs & Services, Credentials, and open the browser key. Under the website restriction add `matthewrobertson90.github.io/*` and `gravetide.firebaseapp.com/*`; the second is needed for the Google window. Sign in again straight afterwards, and remove the restriction if that fails. The key being visible in the game is normal; the rules protect the data.
- **Ask for longer passwords.** In Security, Authentication, Settings, Password policy, set at least 8 characters, which is what the game asks for.

## Now and then
- **Who has signed up:** Security, Authentication, Users. You can switch off or delete a sign-in there. That does not delete the person's salvors; for that, also delete the document with the same ID under `users`, including its `salvors`.
- **How busy it is:** Databases & Storage, Firestore, Usage.
- **To switch accounts off:** set `ACCOUNT_CONFIG = null` in `account_config.js`. Everyone then plays as a guest, and nothing online is deleted.

## Privacy note for the sign-in screen
We keep your name, your email address and your saved salvors with Google Firebase, only so you can play on any device. You can delete your account and everything in it at any time from the Account screen.
