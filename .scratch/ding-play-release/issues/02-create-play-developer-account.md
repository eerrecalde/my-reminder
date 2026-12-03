# 02: Create the Play developer account

**What to build:** Emiliano has a verified personal Google Play developer account that can be used to register Ding.

**Blocked by:** None (can start immediately).

**Status:** resolved

- [x] Verify current personal-account registration, fees, identity and device-verification requirements from Google.
- [x] Prepare and guide the account owner through required account creation and verification, without collecting credentials or bypassing owner-controlled steps.
- [x] Record account readiness and any remaining Play Console restrictions or requirements without recording secrets.

## Comments

### 29 November 2026 — requirements checked; account readiness unconfirmed

- [Google's registration guide](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en) requires an active Google Account, an owner aged 18 or over, acceptance of the developer agreement, and a one-time US$25 registration fee. Google may request a valid government ID and credit card in the owner's legal name; it says the fee is not refundable if the information is invalid.
- [Personal account information](https://support.google.com/googleplay/android-developer/answer/13628312?hl=en) includes a developer name, legal name and address from the linked Google payments profile, contact email and phone, a public developer email, and trader status where required, including the UK. Google displays the legal name, country and developer email; additional details can be public depending on region or monetisation. Contact details must be verified. The owner should review what Google will display before submitting.
- [Identity verification](https://support.google.com/googleplay/android-developer/answer/10841920?hl=en) must be completed before submitting apps for consideration. Google may request identity documents; submitted documents must match the payments profile. Follow the account's actual verification task and keep documents, codes and credentials out of the ticket.
- [Device verification](https://support.google.com/googleplay/android-developer/answer/14316361?hl=en) requires a non-rooted physical Android mobile device running Android 10 or later. From Play Console Home, open the device verification task, scan its QR code, sign in to the Play Console mobile app as the account owner, select the developer account and follow Verify. Google says the task disappears when complete.
- [New personal accounts](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) must run a closed test with at least 12 testers opted in continuously for 14 days before applying for production access. App setup and Google's approval remain separate requirements; ticket 07 covers the closed test.

Do not record credentials, verification codes, identity documents, payment details or account identifiers here.

### Owner update — identity verification pending

Emiliano reports that he completed registration and that Google is verifying his identity. Identity approval and the account's readiness to submit apps are not yet confirmed. Device verification and any remaining Console restrictions have not been independently confirmed. Recheck the Console after Google finishes its review before completing this ticket.

### 1 December 2026 — account verified

Emiliano reports that his account is verified and Play Console shows no remaining verification tasks or restrictions. This is owner-reported account readiness; device verification was not independently inspected. Registering Ding and confirming the application ID's availability remain part of ticket 05. The closed-test and production-access requirements remain in tickets 07 and 08.
