# Ding Play privacy and listing preparation

> Historical evidence below describes earlier releases. For the general Reminder release, use the updated listing drafts below and [ticket 06](../../general-reminders/issues/06-align-publication-materials.md). Earlier screenshots and the previously saved Play declarations require reassessment; the currently hosted privacy policy still describes the earlier product until deployed.

Reviewed 29 November 2026 against repository commit `58853ab`. This is preparation, not a final policy, declaration, or approval. The actual Play release, SDKs, hosting practices and public policy must be rechecked before submission. Public support and privacy contact confirmed by Emiliano: emierredevelopment@gmail.com.

### Play release evidence — 2 December 2026

The internal Play release adds Google Play automatic protection: the delivered APK uses `com.pairip.application.Application`, an unexported licence activity and `com.android.vending.CHECK_LICENSE`. Google says its [installer check](https://support.google.com/googleplay/android-developer/answer/15621622?hl=en-GB) generally works without a data connection but may need one periodically after prolonged offline use. Google also describes optional telemetry for anti-tamper protection in its [automatic protection guidance](https://support.google.com/googleplay/android-developer/answer/10183279?hl=en-GB); the active Console configuration and whether that telemetry applies to this app need verification. Reassess the published policy, offline description and Data safety answers against this Play-injected code, current SDK behaviour and hosting evidence before closed testing. No conclusion that the Play build is network-silent follows from the source-only review. See the [security review](security-review.md) for artifact and dependency checks.

### Console settings inspected — 2 December 2026

In Ding’s Play Console, Protected with Play showed one of one automatic-protection services active and zero of seven Play Integrity API services active. Automatic protection settings showed **Installer check: on**; the page presented no anti-tamper or “Share app telemetry with Google” control. No settings were changed. The missing control does not establish a telemetry setting or prove no data is transmitted. Confirm whether Google’s anti-tamper telemetry description applies to this configuration before making a definitive Data safety statement; continue the release SDK, hosting and pre-submission checks.

### Play declarations and installer-check review — 2 December 2026

Play Console's Health apps form was saved with **Medication and treatment management** selected. Its regional-requirements step stated that no additional regional information is currently required. The privacy-policy form was saved with `https://ding-reminders.surge.sh/privacy`. Both changes were saved in Publishing overview, ready to send for review; neither was sent for review. Data safety remains incomplete.

[Google's automatic-protection guidance](https://support.google.com/googleplay/android-developer/answer/10183279?hl=en) describes installer checks and anti-tamper protection as separate features; it discusses optional telemetry under anti-tamper. Ding's Console displayed only installer check as its active automatic-protection service and no telemetry switch. **Inference:** the specific anti-tamper telemetry description is not evidence that anti-tamper is active for Ding. It is not an attestation of zero network transmission by the installer check, Play services or other libraries. [Google's installer-check guidance](https://support.google.com/googleplay/android-developer/answer/15621622?hl=en-GB) says it generally works offline but may require a connection after a prolonged period without Play Store connectivity. Keep that distinction when describing offline behaviour.

[Surge's published policy](https://surge.sh/privacy) allows logs to contain information available in HTTPS requests and gives purpose-based, variable retention. Treat URL query strings as potentially exposed to the host without claiming they are definitely logged or promising a deletion period. The live policy already warns of host and intermediary exposure. Recheck the actual release and hosted Setup-link behaviour before finalising Data safety. No support contact was made.

### Play-installed policy access — 2 December 2026

On a Pixel 9a running Android 17, Play-installed Ding version 4 (1.0.3) showed the health disclaimer and its Privacy policy button opened the live policy in Brave. The rendered page showed the Ding policy and support address; an HTTPS fetch matched `web/privacy.html`. No Reminder data or settings were changed. This establishes access on this device on this date, not the policy’s completeness or the mandatory final check immediately before closed-test submission. The Play-injected code, dependency and Setup-link hosting disclosures remain to be reconciled.

### Play-installed synthetic-data observation — 2 December 2026

Emiliano confirmed that the Ding installation was disposable and had no reminders. On his Pixel 9a (Android 17), Play-installed `com.dingreminders` version 4 (1.0.3) was restarted, and an explicitly targeted synthetic Medicine Setup link was opened and saved. This exercised a limited launch and setup path; it was not ordinary verified-link resolution. Android netstats was polled before and after; its output did not provide usable app-specific byte totals for the period, so the attempt does **not** establish what data was or was not transmitted. There was no attribution of Play services or host traffic, no payload inspection, and no comprehensive SDK attestation. No production data was used. After testing, `pm clear com.dingreminders` cleared the explicitly disposable Ding data and reset its settings; a check found no active Ding RTC or elapsed wakeup alarms. The installed app and other apps were left in place.

The user requested this review proceed without contacting support. Surge’s published policy permits logs to contain information available in HTTPS requests and does not confirm that query strings are excluded; the public policy warns about this possible exposure rather than promising specific logging or retention. Google describes optional telemetry under the separately documented anti-tamper feature, while Ding’s Console showed the installer check as its only active automatic protection feature; this narrows the concern but does not establish the absence of all installer-check or SDK data collection. The Data safety form must not be submitted with an unsupported no-collection claim. Review updated release dependencies and obtain sufficient data-handling evidence by non-support means before choosing a final answer. Recheck policy and form against the actual closed-test release immediately before submission.

### Bounded assessment and proposed Play answers — 2 December 2026

Scope: the version 4 (1.0.3) Play-installed artifact and release graph recorded in [security review](security-review.md), app-owned data paths, the actual Play Console protection settings, and the current public Setup host and policy. The network-accounting attempt was inconclusive; this is a source/artifact and published-guidance assessment, not proof that every SDK path is silent. The 1 December graph selected Okio 3.6.0; earlier 2.9.0 references below are historical.

**Proposed answer to the first Data safety question:** **No**, based on the observed app-owned paths and the interpretation below, subject to rechecking the release and unresolved Play/SDK behaviour before submission. This is a reasoned proposed answer, not a verified declaration that nothing is ever transmitted. If the release, SDK, Google-protection configuration or evidence shows an in-scope transmission, change the answer to **Yes** and disclose the affected types and purposes; do not rely on this assessment unchanged.

- Local names, instructions, schedules and outcomes stay in app-private storage in the reviewed app code. Play defines data processed only on-device as outside its collection definition.
- The sender initiates `Share.share` and selects another app; the proposed Setup URL contains name, optional instructions and schedule. Applying Play's user-initiated transfer exception to this expected share is an **interpretation** of [Google's Data safety guidance](https://support.google.com/googleplay/android-developer/answer/10787469); it is not a claim that the recipient or sharing app receives nothing.
- An external browser opening a Setup link can send the URL and IP to Surge. The browser-hosted fallback is not an in-app WebView; the policy discloses this host exposure. Treat query strings as potentially logged and avoid promising a fixed deletion period. Whether Play considers this specific browser-to-host flow attributable to the app's Data safety form remains an interpretive limitation; if it is in scope, select **Yes**, assess health info and other user-generated content as potentially collected for app functionality, optional when users choose link sharing, and assess IP-derived data as applicable. Do not claim precise types or retention without evidence.
- Play Console showed installer check on and only one automatic-protection service active. Google describes telemetry under its separate anti-tamper feature, which was not shown for Ding. The installer check may need a connection after prolonged Play Store offline use. No SDK telemetry transfer was identified, but the attempted phone counters were inconclusive. Reassess on new SDK or Play configuration evidence.
- No Ding user accounts are implemented: propose **No** to account creation if the form asks. Encryption-in-transit and deletion answers are conditional on which data types the form requires for the final collection/sharing answer; do not infer global encryption or deletion of third-party copies. No independent security-review badge is claimed.
- Health: **Medication and treatment management**; already saved in Play Console, along with the policy URL, both awaiting submission for review. Support: `emierredevelopment@gmail.com`.

The published bilingual policy describes local data, sharing, potential Surge exposure, support email and deletion limitations without claiming no collection. It was reachable over HTTPS and matched `web/privacy.html`; on 2 December the Play-installed app opened it and showed the health disclaimer on a Pixel 9a. Recheck before closed-test submission and if the build, host, distribution configuration or policy changes. The Data safety form was subsequently saved as a draft, as recorded below; it has not been submitted or approved.

### Data safety draft saved — 2 December 2026

With Emiliano's instruction to answer the proposed question, selected **No** for “Does your app collect or share any of the required user data types?” and saved it as a draft. Play's preview states “No data collection declared” and “No data shared with third parties”; these are Play form statements under its definitions and exceptions, not a claim that the chosen sharing app, recipient or host never receives Setup-link information. Play indicated the target-audience and content declaration must be completed before the Data safety questionnaire can be submitted. The draft was not submitted for review. The bounded assessment above remains subject to its stated SDK, installer-check and browser-host interpretation limitations; reassess if new evidence or release changes affect the answer. Health and policy URL remain separately saved pending review.

### Play Console audience and Data safety — 2 December 2026

Emiliano chose adults as the intended audience without an optional block on minors. Play Console's target-audience form was saved with **18 and over** selected and the optional restriction on users determined to be minors unchecked. Its prerequisite ads declaration was saved as **no ads**, and the sign-in details declaration as **no restricted app access**. After this, the Data safety form's previously prepared **No** answer was saved as a completed declaration; the preview said no data collection declared and no data shared with third parties. These changes are saved in Publishing overview, not sent for review or approved. The underlying sharing/host interpretations and network-observation limits in the bounded assessment remain applicable; recheck them if the release changes.

## Evidence and limitations

- `android/app/src/main/java/com/myreminders/MedicineRepository.kt` stores names, instructions, schedule and occurrence/outcome records in app-private SQLite. Preferences include language, sound and access settings. Deleting an item marks it deleted; clearing history sets a flag. Neither is evidence of immediate physical deletion. Uninstall or clearing app storage removes local app data; there is no supported restore. Manifest sets `allowBackup=false`. Android's sandbox is the primary access boundary; there is no application-level encryption evidenced in the earlier review.
- `src/MedicineSetup.tsx` uses Android's share sheet to share a Setup link. `src/setupLink.ts` encodes the proposed name, type, instructions and schedule in the URL. Anyone receiving or observing the URL can read it; a recipient must review before saving. The selected sharing app and recipient have their own practices. A browser opening the URL can send the query string to `ding-reminders.surge.sh`, potentially exposing it to the hosting provider and intermediary services. `web/setup.html` sets `no-referrer`; that does not prevent the initial request from reaching the host. [Surge’s privacy policy](https://surge.sh/privacy) says request logs can include information available in HTTPS requests, such as IP address, endpoints and user agent, and describes variable retention and limited abuse-related third-party sharing. It does not establish whether this deployment logs query strings. Confirm actual logging, retention and subprocessors with the provider; do not claim the host never sees or retains URLs. The existing fallback downloads an APK, not a Play installation; ticket 06 owns this change.
- The source manifest grants INTERNET. Source search and the prior `docs/security/private-family-review.md` did not identify app-owned network calls or analytics; this does not establish absence of transmission by bundled libraries, Android, Google Play, or services. Direct JS dependencies are React, React Native, safe-area-context, SVG and lucide; this is not a resolved Android runtime dependency or SDK data-handling audit. The offline `releaseRuntimeClasspath` report succeeded on 29 November: it includes React Android 0.88.1, Hermes 260318099.0.5, Fresco 3.7.0 and OkHttp 4.9.2 alongside AndroidX and other dependencies. This inventory alone does not establish their runtime data handling. No release runtime traffic capture or release bundle inspection has been performed. Do not submit a definitive no-collection/no-sharing answer based on this evidence.
- Notifications may show names and instructions under device notification settings; the Alarm screen uses generic locked-screen content. Android and selected external apps process information needed for their functions. Support emails are received and retained through the email provider; Emiliano chose to keep support emails while needed to handle support, then delete them.

## Follow-up data review — 29 November 2026

The source revision was `1d3b5b5c4d9021a0cd59c98e46033de5653f0ff0`. The complete offline [resolved release runtime graph](release-runtime-dependencies.txt) was saved from `:app:dependencies --configuration releaseRuntimeClasspath`. It includes React Android 0.88.1, Hermes 260318099.0.5, Fresco 3.7.0 and OkHttp 4.9.2, plus AndroidX, Kotlin and other transitive libraries; the graph did not identify a Firebase or named analytics SDK. The app's own TypeScript/Kotlin search found no network call other than opening the public policy in an external browser and constructing Setup URLs. The React Native SVG dependency does contain an optional remote-URI fetch facility (`node_modules/react-native-svg/src/utils/fetchData.ts`); no `SvgUri` or `SvgCssUri` use was found in the app source, and the app's one React Native image reference uses a bundled asset. A network-capable library's presence is not evidence that it sends data automatically, and this limited review does not prove that every SDK path is silent. No release runtime traffic observation or comprehensive library data-safety attestation has been performed.

A fresh `:app:processReleaseMainManifest` with the signing validation task explicitly excluded succeeded for source inspection only; its SHA-256 is `a6d3aff977df98a0c9f4a9895af23794179a23adf0ea75b82de1531f7379c52c`. It declares INTERNET, sets `allowBackup=false` and `usesCleartextTraffic=false`, and contains AndroidX startup metadata. This is a generated manifest, **not** the manifest of an actual signed or Play-delivered bundle. The ordinary build was attempted first and stopped at `validateReleaseSigning` because release credentials were not supplied. Do not treat the inspection-only command as a release build or bypass the release signing checks to distribute an artifact.

[Surge's policy](https://surge.sh/privacy) describes logging information available in HTTPS requests and retaining some logs for abuse mitigation; it does not resolve whether query strings are stored for this particular deployment. Because Setup URLs can contain medicine details, the published policy appropriately warns that the address can reach Surge and intermediaries. Do not infer deletion timing or claim the URL cannot be logged. No request was sent to Surge on the owner's behalf.

### Disposable-key release build check — 29 November 2026

At source commit `15e47ccd7a67bd4e260c5eb12a0dbf0bd6418658`, `:app:assembleRelease --offline` succeeded with JDK 17, Android SDK 37 and a newly generated **disposable test key**, not Emiliano's release key or Play App Signing. The resulting test APK (SHA-256 `3271409cf131a7c1f6cdc26a19a3013cadbd86aa7eb8c0caf077e311fdc416c8`) verified with the disposable certificate (`CN=Disposable test only`) and reported application ID `com.dingreminders`, version code 3 and version name 1.0.2. On the disposable Android 16 `pill_reminder_test` emulator it launched and displayed the proposed name and instructions from an explicitly targeted synthetic Medicine Setup link. This was not a verified App Link resolution test, a network-data audit, an actual alarm delivery test, or a Play installation. The emulator-wide capture could not reliably attribute traffic to this app; no conclusion about network collection is drawn. The test key, capture and test-signed APK were removed after the check.

Revisit ticket 03 as the later work supplies evidence: ticket 04 for the actual release security/dependency assessment, ticket 05 for the Play-delivered build, and ticket 06 for the final Setup-link hosting, association and fallback. Reconcile disclosures with those results and recheck the policy immediately before closed-test submission (ticket 07). Those dependencies do not imply that all preliminary work in 03 was blocked.

### Working answers for the Play Console

These are evidence-based candidates, **not a final submission**. Google defines [collection and sharing](https://support.google.com/googleplay/android-developer/answer/10787469) in terms of off-device transmission and transfers to third parties, including SDKs. Its user-initiated-action exception can exempt an expected transfer from the *sharing* disclosure; it does not by itself prove that all other collection or hosting activity is exempt.

| Question | Working answer and reason | Before submission |
| --- | --- | --- |
| Health feature | Select **Medication and Treatment Management** for Medicine scheduling and reminders. Ding does not calculate doses or diagnose; the listing and in-app disclaimer state its intended scope. | Recheck all actual Console choices and the distributed release. |
| App accounts | No account creation is implemented in app-owned code. | Reconfirm actual release and current form. |
| Local health information | Names, schedules, optional instructions and outcomes are processed in app-private SQLite. Under Google's definition, strictly on-device processing alone is not collection. | Confirm release SDKs do not transmit these or other data. |
| Setup link via share sheet | The user chooses to send a link containing proposed Reminder/Medicine details to another app. Google's user-initiated sharing exception is a plausible fit when the transfer is reasonably expected. The destination and recipient may retain it. | Validate exception against the actual UI, all active tracks and current form; independently assess whether data is collected. Do not use the exception as proof that third parties never receive data. |
| Link opened in browser | Browser requests can disclose the URL and IP to Surge/intermediaries; Surge may log request information. A Medicine link may contain health information and user-generated text. | Assess whether this browser-hosted path must be included in the app's form, confirm actual host practices and retention, and declare applicable data types/purposes if it is in scope. |
| Encryption and deletion | The app's HTTPS URL protects the connection to the host, but a share destination may use another transport; local records are removed by clearing app data or uninstalling, and deleted/cleared rows can remain internally. | Answer transit encryption and deletion only for the data actually declared, based on every applicable transfer; do not claim a deletion capability over recipient or hosting-provider copies without evidence. |
| Ads | No advertising dependency or ad UI was identified in this limited review. | Reconfirm release artifact and SDK practices before answering. |

As an indicative UK reference, the [MHRA's explanation](https://www.gov.uk/government/publications/freedom-of-information-responses-from-the-mhra-week-commencing-4-october-2021/freedom-of-information-request-on-computer-controlled-methadone-dispensing-systems-foi-211043) distinguishes a basic medication reminder from software with therapeutic calculation or specific medical purposes. This supports the intended Ding description but is not a determination for Ding or for Argentina; check current rules and intended claims in both launch markets before relying on the non-device disclaimer.

## Published privacy policy and earlier draft

The bilingual policy is published at https://ding-reminders.surge.sh/privacy. On 29 November 2026 its HTTPS response matched `web/privacy.html`. The existing APK ETag matched SHA-256 `23e0f0613e264c4a9effc6533e61b6d4c83fca0c41f33f2512f871ab9043f561`, and the App Links association matched its pre-deployment source. A release-specific data audit and pre-submission review remain required. The previous working draft follows; the published page is authoritative.

# Ding privacy policy

Ding is a Reminder and Medicine scheduling app provided by Emiliano Errecalde. Privacy questions: emierredevelopment@gmail.com.

Ding lets you enter reminder names, medicine instructions, schedules and responses to reminders. Medicine information can reveal health information. The app uses these details to schedule alerts and show your history, and stores them in app-private storage on your device. Language and sound preferences are also stored locally. Android notifications may display reminder names or instructions according to your device settings; other people with access to your device may see them.

You can choose to share a Setup link using another app. The link contains the proposed reminder or medicine details, including any instructions and schedule, in readable form. Anyone with the link can read and forward it. When a link opens in a browser, its address can be sent to the website host and intermediaries; the sharing app, recipient and website host handle information under their own practices. Avoid putting information in a link that you do not want to share. The recipient reviews a setup before saving it.

Ding uses Android's app sandbox to restrict normal access to its stored data. The app does not provide its own data encryption or a restore service. Device access, a compromised device, or another app you choose to share with can expose information. Android backup for the app is disabled. Uninstalling Ding or clearing its app storage removes its locally stored data; there is no supported recovery. Deleting a reminder or clearing history in the app can hide records without immediately erasing all underlying data. Copies already shared, browser or host records, and messages you send to support are controlled separately.

If you contact support, your email and any information you include are used to respond. Support messages are kept while needed to handle the enquiry, then deleted. Email is processed by Gmail. [COMPLETE DISCLOSURES FOR RELEASE SDKs AND HOSTING AFTER AUDIT.] This policy may be updated as Ding changes.

## Play listing drafts

App name in both locales: **Ding**. Support email: emierredevelopment@gmail.com.

### English (UK)

Short: Everyday reminders with alerts, optional details and sharing.

Full:

Ding helps you organise reminders for a task, an event or a medicine on your Android phone.

- Create one-off or repeating reminders with optional Details.
- Choose notification or Alarm alerts and record a response when a reminder is due.
- Review your history and share a Setup link so someone can review a proposed reminder before saving it. Anyone with the link can read its contents, including Details.

Ding is not a medical device and does not diagnose, treat, cure or prevent any medical condition. Consult a healthcare professional for medical advice, diagnosis or treatment. A recorded response does not establish whether medicine was taken.

### Español (Latinoamérica)

Short: Recordatorios con alertas, detalles opcionales y enlaces para compartir.

Full:

Ding te ayuda a organizar recordatorios para una tarea, un evento o un medicamento en tu teléfono Android.

- Crea recordatorios únicos o recurrentes con detalles opcionales.
- Elige alertas mediante notificación o alarma y registra una respuesta cuando llegue la hora.
- Consulta el historial y comparte un enlace de configuración para que otra persona revise un recordatorio antes de guardarlo. Cualquier persona con el enlace puede leer su contenido, incluidos los detalles.

Ding no es un dispositivo médico y no diagnostica, trata, cura ni previene ninguna enfermedad. Consulta a un profesional de la salud para recibir asesoramiento médico, un diagnóstico o tratamiento. Una respuesta registrada no demuestra que se haya tomado un medicamento.

## Historical proposed Play declarations — reassess for the general Reminder release

- Health apps: **Medication and Treatment Management** fits reminders and schedules. Select other categories only if the actual release supports them. Determine whether the app is regulated as a medical device in the target markets; the non-device disclaimer above is conditional on that assessment. Google's health policy requires a professional-consultation reminder and a policy accessible in-app and publicly; verify the former inside the app as well as the listing.
- Data safety: local-only processing is not collection under Google's definition, but the share sheet sends information to a user-selected app and browser links may contact the host. Assess Google's user-initiated sharing exception and all SDK transfers against the actual release and hosting evidence; don't assert a final yes/no yet. Determine applicable data types, purposes, optionality, transit security, deletion answers and any exception with the actual Console form. Health information may be included in Setup links.
- In Play Console, set support email, enter the final public policy URL, complete Health apps and Data safety, and upload localized listing assets. Confirm account and app-specific prompts. No Console submission has been made.

## Listing assets

The 1024 × 500 RGB feature graphics in `assets/en/` and `assets/es/` were regenerated on 3 December 2026 from `assets/graphic.html`, using general-reminder wording and the existing Play icon. The `create-general.png` and `review-general.png` files in each language are 1080 × 1920 screenshots of the self-contained debug build on a Pixel 9a running Android 17, captured on 3 December with unsaved synthetic Reminders. They were cropped from the phone's 1080 × 2424 screen to remove status and navigation bars and meet the 9:16 listing aspect ratio; no app content was fabricated. On 3 December both sets of graphics, screenshots and listing text were saved as a Play Console draft, not sent for review or published. Recheck them against the final release before submission. The older JPEG screenshots in those directories depict the obsolete Medicine type and must not be used for the general Reminder release. The existing Play icon is 512 × 512 RGBA.

## Remaining release gates

1. Confirm hosting/provider logs and retention, and actual release runtime SDK data practices. Inspect release manifest and bundle and capture representative release network traffic where necessary. Reconcile all disclosures with evidence.
2. Recheck the published policy and in-app link immediately before closed-test submission, against the actual release and hosting evidence. The link was visible and launched Chrome on the debug emulator; Chrome first-run setup prevented verification of the final browser page on that emulator. Desktop HTTPS fetched the published page without authentication; geographic reach has not been independently tested.
3. Recheck the localized graphics and screenshots saved in the Console draft against the actual release before submission. Verify the existing 512 × 512 Play icon against current requirements.
4. Finalise the health disclaimer and Console declarations. Record the release version, review date, public URL and actual verification results on ticket 03. The account and Play signing exist, but account eligibility following the rejection, the final release artifact and its signing verification remain unresolved.

Sources: [Google Play user data policy](https://support.google.com/googleplay/android-developer/answer/10144311), [Data safety definitions](https://support.google.com/googleplay/android-developer/answer/10787469), [Health content and services](https://support.google.com/googleplay/android-developer/answer/16679511), [Health apps declaration](https://support.google.com/googleplay/android-developer/answer/14738291), [Store listing fields](https://support.google.com/googleplay/android-developer/answer/9859152), [Preview assets](https://support.google.com/googleplay/android-developer/answer/9866151).
