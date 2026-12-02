# Changelog

Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- The standalone password generator page can be installed as an app, too, and it starts without a connection: a small service worker keeps the page's own files. The page itself still can't connect anywhere.

## [1.3.3] - 2026-12-01

### Added
- KeePassNC can be installed as an app: Chrome, Edge and co. offer "Install" in the address bar, Safari has "Add to Dock" and "Add to Home Screen". It then opens in its own window without browser bars. This works for the Nextcloud app and for the standalone page (needs HTTPS), and nothing about how your data is handled changes.

## [1.3.2] - 2026-12-01

### Changed
- The focus frame around the master password field is gold now, with a hairline gap and a soft halo, instead of navy on a navy shadow that looked grey on the cream background.
- The seconds in the TOTP timer ring are centred by their digits, without tracking or line slack.

### Fixed
- Saving in Firefox on Windows wrote a file that neither KeePassNC nor KeePassXC could open ("damaged or incomplete", "No root group"). That Firefox puts a Windows line break after the XML declaration, and the fix for CR LF in field values from 1.2.0 turned it into something XML doesn't allow there. Values with CR LF still keep their CR; the line break after the declaration is left alone. Files saved that way by 1.2.0 to 1.3.1 open again, and the next save writes them properly.

## [1.3.1] - 2026-11-24

### Added
- Text attachments (UTF-8, up to 1 MiB) can be edited in place: the pencil next to the preview opens a small editor, and saving keeps the old file as a version in the entry's history. BOM and line endings stay as they were (a file that mixes them gets the most common one). The history view now lists the attachments of an old version, and an edited file shows up as a change there.

### Changed
- The master password field on the sign-in page stays inside the form again. On wide windows it is a bit taller and rounder, but no longer reaches over the card's edges, where it looked like a layout error.
- "Lock when the tab has been in the background for more than 60 s" is on by default now. A tab you aren't looking at locks itself after a minute, instead of waiting for the full auto-lock time. If you saved your settings before, your choice stays as it was; the switch is in the settings under security.

### Fixed
- On the web page's sign-in, the tab "Nextcloud / WebDAV" no longer wraps onto two lines next to "Local file". The tabs size to their text now, and on a phone the small icons make room.

## [1.3.0] - 2026-11-21
The hard cases, sorted: flaky connections, two tabs on one file, merges, a full server or a file that vanished, what you type in the editor while it locks, plus KeePass 2's own TOTP and the CSV a German Excel saves. Most of this came from @sbuchweitz, who sent 24 careful pull requests in a row and wrote down every oddity he ran into on the way. Thanks a lot, that was a real pleasure to review!

### Added
- CSV import understands German column names from a hand-made list too: Titel, Benutzername, Kennwort, Webseite, Bemerkung, Ordner, Schlagwörter and friends, in any case.
- Bitwarden JSON import: SSH keys come along, the private key as a key file attachment (ready for KeePassXC's SSH agent), public key and fingerprint as fields. The import also says when an entry loses something on the way, such as a passkey.
- When the database vanished from the server (moved or deleted somewhere else), the banner offers "Put the file back": it saves the open database at its old place again and never overwrites a file that turned up there in the meantime.

### Fixed
- With the offline copy on, a file that was moved or deleted on the server while your changes were still waiting to go up no longer just says "File not found". The offline copy opens instead, with a notice that the file is gone, so you can put it back where it was or save a copy. Nothing is sent to the server until you click.
- Files where an older merge left the same entry or group in two places no longer get stuck on every save. A notice offers "Tidy up": one copy stays (where it was moved last, with what was changed last), the other copy's state goes into the entry's history, and you're told what got folded. Nothing changes before you click.
- Notes and fields with Windows line breaks (CR LF, as pykeepass or Windows scripts write them) keep them when KeePassNC saves. Before, the first save quietly turned them into plain LF in every entry of the file.
- The standalone password generator page now clears what you copied from the clipboard again after 20 seconds, just like the app does.
- Unlocking with a remembered key file no longer waits forever when the server's answer to the key file secret never comes. After 30 seconds it gives up and says the server can't be reached.
- Databases with a raw key file of exactly 32 bytes: after another device's changes came in, a merge, the unlock screen's check or a new master password, the next save could encrypt the file with a key nobody can derive, so it no longer opened. If that happened to one of yours, the `.bak` copy next to it or an earlier Nextcloud file version still opens.
- A damaged or cut-off database (an upload that never finished, say) says so, and where a good copy usually waits: the `.bak` next to it or Nextcloud's file versions. Before, a cut-off KDBX 4 file slipped past the integrity check and showed up as a wrong password, and other damage greeted you with kdbxweb's raw "Error FileCorrupt: invalid hash block".
- Databases that still use the old Argon2 version 1.0 say so, with a hint how KeePassXC updates them, instead of claiming your password is wrong.
- "Exclude from password health" now sticks in KeePassXC too: it only understands a lowercase `true`, and KeePassNC wrote `True`. Entries marked that way before are switched over the next time they're edited.
- Cleaning up backup copies only ever deletes files. A *folder* that happened to be named like a backup (`Passwords.kdbx.20260101-120000.bak/`) was deleted along with everything in it.
- Password generator: with "at least one of each group", the strength shown is now the exact entropy of what it draws. Short passwords were rated too high: four characters from four groups are about 20 bits, not 24.
- The EFF word list has 7772 words (the four with a hyphen are left out), not 7776 as the tooltip said. The bits were already right.
- Search: regular expressions keep their backslashes, so `*title:\d+` really looks for digits instead of the letter d.
- Search: a regular expression that doesn't work matches nothing (it used to match every entry with that field empty), and the list says so.
- Search: custom fields with digits or underscores in the name work, like `_PIN2:1234` or `_KP2A_URL_1:example`, and names with spaces or colons go in quotes: `_"Security Question":blue`.
- Search: wildcards like `a*a*b` no longer freeze the page for minutes on an entry with huge notes.
- An entry deleted for good on one device and changed later on another no longer vanishes when the two versions meet (a save conflict or "Merge database"): the later change wins, and the group it sits in stays too. Whatever nobody touched since the deletion still goes.
- Merging two versions no longer throws out custom icons that nothing happens to use right now, so your icon collection survives a save conflict.
- An entry or group moved on another device (KeePassXC included) no longer turns up twice after a save conflict or "Merge database", in its old group and in the new one, which also made every merge after that fail. It now sits only in the group it was last moved to, on whichever device. And two groups moved into each other on two devices no longer vanish together.
- Moved an entry into a brand-new group while another device edited it? The merge no longer skips that edit.
- A file that holds an entry twice now says so when a save runs into a conflict, instead of claiming the server has a different database.
- Deleting a group that holds the recycle bin (KeePass 2 lets you pick any group for it) no longer makes the group, its entries and the bin vanish on the next save. The bin moves up to the top level and keeps everything, the group goes into it.
- Files without a recycle bin setting: deleting really moves to the bin now, as the message says, and Undo brings it back. Before, it was gone for good. Saving such a file now writes the setting down as "on"; before, KeePassXC read what KeePassNC saved as "off".
- Dragging something that's already in the recycle bin onto the bin leaves it alone instead of deleting it for good without asking.
- Phones: two quick swipes to the right (entry to list, list to groups) no longer snap the groups shut again, and the Back key after that no longer leaves the app. Mostly in Safari, where the first swipe's own history step arrived late and was taken for a press of Back.
- Editing an entry in the recycle bin keeps it there instead of quietly moving it to the top group. Pick another group in the editor to move it out.
- Deleting, moving or editing something while KeePassNC fetches another device's changes (it does that when you come back to the tab) no longer gets undone a moment later: the fetch steps aside, and the next save merges both.
- A move or delete dialog, an Undo or a drag that was still open when those changes arrived now acts on the fresh copy. It used to slip in a second entry with the same ID, after which every merge with another device failed; if the entry was deleted over there, you now get a short note instead.
- Merging another copy and importing a CSV wait for a running sync instead of racing it, so nothing they add goes missing.
- CSV import reads semicolon and tab separated files too, like the ones a German Excel saves, in UTF-8 or Excel's Windows encoding. They used to come in as a pile of empty entries, and umlauts as �.
- A CSV file whose columns KeePassNC doesn't know now gets a clear message instead of turning into empty entries.
- A stray quote in the middle of a CSV field (`pass"word`) no longer swallows the rows after it into one field.
- Changing the master password or key file while the connection hiccups: when the server got the new file but its answer got lost, KeePassNC now checks with the server before it says "not changed", instead of leaving you with a password the file no longer opens with.
- A password change that only made it into the offline copy survives a reload. If the file on the server changed meanwhile, KeePassNC asks once for the previous password to merge both, instead of blaming another device and quietly undoing your change.
- A save whose answer got lost on the way back is recognized on the next sync, so it no longer gets merged with itself and leaves a conflict backup behind.
- Copied passwords really leave the clipboard again. Browsers don't let a page clear it while you're pasting in another tab (Firefox and Safari not even a few seconds after your last click), so the password used to stay put while the status line promised otherwise. Now the status line says it's still there, and your next click or key press in the tab clears it. Whatever you copied elsewhere in the meantime stays, wherever the browser lets KeePassNC tell.
- Same database open in two tabs with the offline copy on: changes made in both while the server was away are all kept now, even if one tab is closed before the server comes back. Before, the tab that saved last quietly pushed the other tab's changes out of the offline copy.
- Opened a database offline and saved later? The backup copy made before that first upload now holds what was on the server, not your local copy.
- A save the server never answers (a proxy swallowing it, a half-dead connection) gives up after a minute and goes the offline way, instead of holding up every later save until a reload. Big files on slow lines get extra time.
- Closing the tab while a save is still on its way asks first, unless the offline copy already holds your changes.
- A full server (HTTP 507), a locked file or a vanished one now gets a banner that says so, with "Save a copy", so your changes always have a way out. A full server used to count as "saved offline", with a quiet retry every 30 seconds forever.
- What you type in the entry editor survives locking. Locking by hand with unapplied changes asks first; the auto-lock takes the unlock screen instead and gives you the editor back afterwards. A merge, Undo or a language switch keeps the open editor too, and if the entry was deleted on another device meanwhile, "Apply" brings your version back as a new entry.
- Leaving the editor with unapplied changes (another entry, "New", a search hit, `Esc`) asks first, and closing the tab warns.
- "Apply" keeps field names exactly as they are: `" PIN "` no longer overwrites `PIN`, and fields like `"Title "` no longer vanish. A name you type that's already taken gets a message instead.
- A quick double click on "Apply" with an attachment no longer makes the entry twice, an expiry without a date no longer stops "Apply", and notes with Windows line breaks no longer get a new history version on every "Apply".
- Entries with KeePass 2's own TOTP (the `TimeOtp-*` fields) wore the TOTP badge but never showed a code. Now they do: in the entry, behind the quick button and in the CSV export. Same for the KeeOtp plugin's format and a bare secret in the `otp` field.
- TOTP settings that can't make a code (a broken secret, an unknown algorithm) say so in the entry instead of showing "------" forever, and the quick button tells you rather than copying nothing.
- A TOTP algorithm spelled `SHA-256`, `HMAC-SHA-256` or `HmacSHA256` works now, not just `SHA256`.
- The CSV export of an old-style TOTP without settings (`TOTP Seed` alone) left the period empty, and KeePassXC took that as one second after the import. Back to 30 seconds.
- Bitwarden's Steam Guard codes (`steam://…`) arrive from the import as proper five-character Steam codes.

### Changed
- Changing an entry's TOTP in KeePassNC now replaces the older TOTP fields too (`TOTP Seed`, KeePass 2's `TimeOtp-*`), so KeePassXC and KeePass 2 stop making codes from the old secret. The editor shows a TOTP from those fields as well, so you can see, change or remove it.
- Locking now overwrites the key file and the password hashes of the open database with zeros, right after the last save is through, and the key derivation tidies up its scratch copies too. JavaScript can't promise a spotless memory, but less lingers there now.
- Nextcloud page: the Content Security Policy also says `form-action 'none'`, like the standalone page, so not even an injected form could send anything anywhere.
- Standalone pages: the shipped `.htaccess` files also send `Strict-Transport-Security`, so once a browser has been there it never tries plain `http://` again.
- Strength meter: a password from the "Simple" generator is recognised by its shape and shows the same exact strength everywhere (editor, entry view, health report) instead of a much too high guess. Other passwords show a "≈" before the bits, since they are only estimated.
- Strength meter in the entry editor: a password linked to another entry is rated like the password it points to, not like the `{REF:…}` text.
- Password generator: a click on the password copies it in the entry editor too, like in the vault view and on the standalone page.
- Icons are drawn with a crisp 1.5px line (2px for the large ones), so circles and curves no longer look jagged or soft.
- Locking the database also clears a password you just copied from the clipboard.

## [1.2.0] - 2026-11-11
A TOTP quick button in the list, plus a round of standalone-page polish.

### Added
- Entries with a one-time code get a fourth quick button in the list (next to the globe, user and key): it copies the current TOTP code.

### Changed
- Standalone page: the note on the unlock screen only says that the server sees just the encrypted file. The offline copy promise is dropped there, since it only holds with a Nextcloud or WebDAV connection.
- The three dots of the "More" buttons (entry, folders, tags) are bold enough to be seen.
- Standalone page: the tagline breaks after "in the browser -".
- Generator page: on tall screens the generator sits around the middle of the page instead of at the very top.
- Password generator: the "Simple" field is as tall as the "Password" one, so the layout no longer jumps when switching tabs.
- Generator page: English and German only, English by default; the title uses the shield without a tile, like the unlock view in Nextcloud.
- Standalone page: the shield sits without a tile next to the name, on the login and in the top bar of an open database.
- Standalone page: the tagline says "in the browser" instead of "in Nextcloud", and a new line points to the app in the Nextcloud App Store.

## [1.1.0] - 2026-11-08
A calmer phone layout, and the Back key and swipes walk the panes.

### Changed
- Delete moved into the "⋯" menu of an entry (with its Undo toast), so the red button no longer sits next to Edit.
- Copy buttons show a check mark for a moment once the value is on the clipboard.
- On a phone, Edit is a round button in the corner, like "+" in the list, and the status line only floats in for a few seconds instead of using a strip at the bottom. The password strength shows the word and the bars, the bits stay in the tooltip.
- The created/modified line is plain text now, without the dashed box.
- On the wide unlock screen, the cursor in the master password field blinks right on the left edge of the card behind it.
- On a phone, the Back key (or the system's back gesture) goes from an entry to the list and from the groups to the list, instead of leaving the app. A swipe to the right does the same, and from the list it opens the groups; a swipe to the left closes them.

## [1.0.4] - 2026-11-03
A clear message instead of a cryptic error on plain HTTP, and two small icon touch-ups.
### Fixed
- Over plain HTTP the browser hides its encryption, and opening or creating a database failed with "randomBytes is not a function". KeePassNC now says it needs HTTPS (or localhost) instead (#208).

### Changed
- Row hover buttons read "Copy username" / "Copy password" like "Open URL", and the globe icon gets wider meridians (#203).
- The key icon gets a smaller ring and a tidier bit (#204).

## [1.0.3] - 2026-10-28
Longer auto-lock steps for people who keep the vault open all day.
### Added
- Auto-lock can wait 2, 8 or 12 hours, for people who keep the vault open all day (#200).

### Changed
- The auto-lock list is shorter: 1, 2, 10, 20 and 60 minutes, then 2, 8 and 12 hours. The default is 10 minutes. A saved 5, 15 or 30 minutes moves to the next shorter step.
- The App Store lists "Matthias Steinbrecher / Studio Cuda" as the author, in place of "KeePassNC".

### Fixed
- The message for a save the server refuses over the file's version tag no longer says the changes are "kept locally" when no offline copy exists. They stay in the tab, as the banner says.

## [1.0.2] - 2026-10-27
Saving behind a proxy or compression that rewrites the file's `ETag` (issue #193).

### Fixed
- If the server keeps refusing a save because of the file's version tag (ETag) although nobody else changed the file, the app now says so, in place of blaming another device, and stops after the first try. It no longer leaves three `conflict-….bak` copies per save. Usually a proxy or compression in front of Nextcloud is the cause.
- Saving no longer fails with "changed continuously by another device" when a proxy or web server with compression rewrites the file's `ETag` (`-gzip`, `-br`, `W/`). The extra bits are cut off, so the server's check can match again (issue #193).

## [1.0.1] - 2026-10-26
Small follow-ups from the check of the 1.0.0 fixes.

### Fixed
- If the save that was still running when the unlock screen came up finishes after all, and nothing else is unsaved, the unlock screen turns into the normal lock. It no longer claims the changes live only in memory, and nothing stays decrypted longer than needed.
- Two quick `Ctrl+S` presses without changes of your own can no longer let the entry editor open while a pull may still swap the database. An auto-save queued behind a save that failed to merge no longer leaves a second `conflict-….bak`.

## [1.0.0] - 2026-10-26
First stable release. Before it, the code went through reviews by two separate AI models and a check of the fixes by a third; `SECURITY.md` has the short version.

### Added
- A third hover button in the entry list: open the entry's URL in a new tab.
- An optional "Make it safe for Excel & co." switch in the CSV export. Cells starting with `=`, `+`, `-` or `@` get a leading `'`, so a spreadsheet doesn't run them as formulas. Off by default, because it changes those values.
### Changed
- Auto-lock with changes that couldn't be saved (a local file, or no connection to the server) no longer leaves the entries on screen. An unlock screen takes over and says the changes live only in memory; the master password (and key file) brings you back and offers to save. Locking by hand still asks first. `SECURITY.md` explains the trade-off.
### Fixed
- A database you may only read (a share without "Edit", or a server answering 403 on save) is now really read-only: a banner stays, changes are refused before they touch anything, and "Save a copy" downloads what you changed anyway.
- `Ctrl+S` with nothing to save no longer downloads a 9-byte "Saved" file for a local database. After a sync pulled changes from another device, the list and the open entry follow the new data, and the editor no longer opens while a pull may swap the database under it (that could lose your input or move an entry out of its group). `Ctrl+S` with an open entry editor asks to apply or cancel the entry first, so a merge can no longer overwrite what you were typing.
- A save that can't be merged (the file at that path became another database, or an entry exists twice) says so in plain words, keeps your changes, offers "Save a copy", and stops adding a `conflict-….bak` on every retry.
- WebDAV servers without an `ETag` (or hiding it via CORS): a write now compares with the version read last, so another device's change is merged and kept as `conflict-….bak` instead of being overwritten, and a clean database isn't re-downloaded on every sync. A small window remains.
- Conflict backups made within the same second no longer clash on their name (`-2`, `-3`); the settings now say which file names count as backups.
- Opening a file with an unusually heavy key derivation (Argon2 over 1 GiB, 1000 iterations or 8 threads, or AES-KDF over 100 million rounds) asks first instead of freezing the tab. AES-KDF with more than a billion rounds is refused outright.
- The clipboard timer leaves alone what you copied in the meantime, where the browser lets the page read the clipboard.
- Locking forgets the passwords the strength rating had cached in the page.
- Auto-lock while a save is still running (a slow server) waits for it, for ten seconds at most. If it fails or hangs, the unlock screen keeps your changes instead of dropping to the login and losing them; a manual lock asks first.
- Remembering a key file in two tabs at once on a fresh Nextcloud account no longer invalidates one of the records.

## [0.18.1] - 2026-10-25
### Changed
- The big master password field on wide windows shows its blinking caret again: it sits at the left edge, and what you type starts there. Only the placeholder stays centred.

### Fixed
- In the file and folder browser, the keyboard focus stays where it is when the fresh listing replaces the one shown from the cache. Before, the focus could drop to the page behind it, and Enter did nothing until you tabbed back in.

## [0.18.0] - 2026-10-23
### Added
- Tags are manageable now. Right-click a tag in the sidebar (or open the "⋯" menu in the list header while you look at it, which also works on a phone) to rename or remove it. Renaming to a name that exists already merges the two. Removing takes the tag off every entry, the entries stay, and Undo puts it back. Drag entries onto a tag to add it, ticked ones come along. Every entry a tag change touches gets a history entry, like any other edit.
- Import from Nextcloud Passwords, Passman and Bitwarden JSON files. For Passwords take "Backup or export" → "Database backup": folders, tags and extra fields come along, and Passman's files as attachments. Passwords' German CSV and Passman's CSV work too.
- Imports can carry extra fields, the summary names the format, and an export protected with a password is turned away with a hint.
- Several entries at once. Ctrl/Cmd+click selects an entry, Shift+click selects everything in between, `Ctrl+A` selects the whole list, or press the new select button next to the sort menu (handy on a phone) and just tap. A bar replaces the list header and moves, tags (add or remove) or deletes the lot, in the recycle bin it restores them. Deleting offers Undo like for a single entry. Drag one selected entry onto a group and the others come along. `Esc` or "Done" ends it. Tag changes leave a history entry on every entry they touch, like any other edit. After a CSV import, sorting 300 entries into groups is no longer a one-by-one job.
- The entry editor says so when another entry has the same password: "Also used in: Amazon, eBay", right under the strength bar. It names two entries at most ("… (+198)" for a password that sits in hundreds) and never takes more than two lines. It follows the health report's rules (references and entries left out of the report don't count) and goes away when you tick "Leave out of password health". Quiet text, no pop-up.
### Changed
- An import that carries a bare TOTP secret (Passman, Bitwarden) completes it to an `otpauth://` URL with name and issuer, exactly like the entry editor does, so authenticator apps and KeePassXC show a proper label.
- The App Store summary says what the app is: "Secure password manager for KeePass databases, right inside Nextcloud". A thin divider separates it from the description.
### Fixed
- Accessibility pass, measured with axe-core on the main views (light, dark, phone). The page has a main landmark and a heading now; the entry list, the command palette and a few fields (expiry date, number of words, key derivation iterations, file pickers, attachment input) have proper names; the save button keeps its name on a phone, where only the icon shows. The mouse-only copy buttons in a list row are hidden from screen readers (the entry view and `Ctrl+B` / `Ctrl+C` do the same). The green "in sync" pill, the red "expired" badge and the grey "No file chosen" got a touch darker to reach a 4.5:1 contrast. The browser tests now run axe-core over these views, so it stays that way.

## [0.17.1] - 2026-10-23
### Fixed
- "No file chosen" in the file pickers is grey in every dialog (it was blue outside the sign-in screen) and as big as the button beside it.
- The empty master password field on the sign-in screen hides its caret, so it no longer sits in the middle of the centred placeholder.

## [0.17.0] - 2026-10-22
### Added
- The name of an extra field in the entry editor suggests the names already used in your database, like the tags do (KeePassXC 2.8 has the same).
- CSV import understands Proton Pass: the vault becomes the group, and the `email` column fills in the user name when there is none.
### Changed
- The dialog "Master password and key file" drops the heading above the password fields, the field names say it already. The note about backup copies says they open with the previous credentials (password and key file), not just the password.
- Quieter sign-in screen, the same in Nextcloud and on the standalone page: the "decrypted in your browser only" note is a tooltip on the Open button, the version shares a line with "Create one", the file and password fields lose their headings (the placeholder says it, screen readers still get the name), and the fold-out is called "More options".
- On wide windows the master password field is big, centred and reaches a little over the edges of the card, as far as there is room. Narrow windows and phones keep the normal field.
- A remembered key file is a quiet line "Key file "…" remembered" with "Forget" (long names are cut, "Forget" stays); the "use" checkbox is gone, it is always used unless you pick another file by hand.
- The "Local file" tab and the key file under "More options" look like the Nextcloud tab: a field with the file name and a button instead of the browser's own file picker or a dashed box.
- Every file picker (sign-in, CSV import, merge, change master password / key file, new database) uses that look now, and you can drop a file onto it.
- Generator dialog (opened from the tool bar, not from the editor): a click on the password copies it, like on the generator page.
- Attachments are added and removed in the entry editor now, together with the other changes, and only land in the entry (and its history) when you press Apply. The entry view just shows them, with preview and download. The editor has a drop area: drag files onto it or click it to choose them. New entries can take attachments right away.

### Fixed
- CSV import no longer lets a file point at your other entries: a `{REF:…}` in an imported title, user name, password, URL or notes is imported as plain text (and the import summary says how many entries had one). Otherwise a CSV from elsewhere could slip another entry's password into an entry's login. KeePassXC 2.8 closed the same hole for its browser extension.

## [0.16.3] - 2026-10-21
### Fixed
- Databases that were saved by KeePassDX (Android) could fail to open with "too large number": some apps write a huge "never" value as an expiry date. Those dates are read now (as the latest date KeePass can show) instead of aborting the whole file.

## [0.16.2] - 2026-10-21
### Changed
- The search field looks like an input now: light background and a visible border instead of the dark grey fill, so it invites typing.
- Database → Settings: "Master password and key file", "Merge with another copy" and "CSV import / export" now lead back to Database → Settings when you cancel or close them, instead of dropping you into the vault view. The CSV dialog got the Cancel button it was missing, and the note about backup copies in "Master password and key file" is shorter and plainer.

## [0.16.1] - 2026-10-21
### Changed
- Picking a database from your Nextcloud ("Browse") shows the last known contents of a folder straight away and refreshes them once the server has answered, instead of an empty "Loading …". The session token for the first request is fetched as soon as the open-vault screen appears, which saves one round trip on slow connections. Folder and file names are kept in the browser tab only (session storage), nothing else.

### Fixed
- On phones, the Database and Settings dialogs no longer run past the right edge of the screen. The Database dialog got more compact tabs and tiles, and the issue chips sit under the entry name. The status line at the bottom wraps to two lines instead of cutting the message off. The password strength ("Good · 98 bit") in the entry view stays on one line, and on very narrow screens (up to 340 px) only the word is shown (the bits stay in the tooltip).

## [0.16.0] - 2026-10-21
### Added
- Chinese (zh-CN) as a third language. The app follows the browser or the Nextcloud language, and the language list offers 中文 next to Deutsch and English.
### Changed
- The dice icon (password generator) has fuller pips, so they no longer look so thin next to the other toolbar icons.
- The key icon (copy password on hover in the entry list) now sits centred in its button, and the hover icons are a touch larger.
- The URL field no longer hands out other entries' secrets: `{REF:P@…}` and references to protected fields stay as they are when the URL is shown, opened (click, Ctrl+Shift+U) or copied. Otherwise an imported or merged entry with a URL like `https://evil.example/?p={REF:P@T:}` would hand you a link with another entry's password in it. The entry's own `{PASSWORD}` and protected fields still go in when you open or copy the URL (old-school `?pass=…` logins keep working), but the shown URL and the link keep the placeholder, so the password isn't on screen. Everything else (`{USERNAME}`, `{S:Host}`, `{REF:U@…}` …) resolves as before, and so does the password field.
- "Key file & offline options" on the open-vault screen now always starts folded, even with the offline copy switched on. One click away, a lot less card.

### Fixed
- Unfolding those options inside Nextcloud no longer nudges the frame and the shield watermark sideways: the open-vault card now scrolls inside its panel instead of the whole page growing a scrollbar.
- On a Nextcloud in a sub-folder, the app page could stay completely empty: some instances hand out every app path with the webroot twice (`/nc/nc/apps/...`), so not a single file loaded. KeePassNC now cleans up the doubled path and shows a hint that names the setting to fix in `config.php`. The icons in the app menu are covered too. The "Open with KeePassNC" entry in Files is out of our hands there: Nextcloud loads that script itself, so the instance has to be fixed in `config.php`.
- A few texts were stuck in one language: the "Open with KeePassNC" action in Files is now English in an English Nextcloud, TOTP errors on an entry follow the interface language, the no-JavaScript notice is bilingual, and the path placeholders on the open-vault screen no longer show German folder names in English.
- The "Open with KeePassNC" action and the "+ New" entry in Files speak Chinese in a Chinese Nextcloud now, too.
- Locking (by hand or after inactivity) now closes every open dialog too. Before, a dialog such as the large password view, an entry's history or an attachment preview stayed on top of the sign-in screen, plaintext included, and the TOTP code kept ticking in the background.

## [0.15.0] - 2026-10-20
### Added
- A page for the password generator alone (`web-generator/`), for hosting it on its own, e.g. as pass.example.org: passphrases, passwords and Simple, no sign-in, and a CSP that allows no network connections at all. It speaks German or English by browser language, with a small switch at the bottom. See `docs/HOSTING.md`.
### Changed
- The generator's "Regenerate" button moved down next to the strength bars, so the preview gets the full width.
- The generator's small hint lines (word list source, bits per block) became tooltips on "Words", "Word list" and "Blocks"; the dotted underline shows where. The word list credits are in the README.
- The standalone page opens a local file by default, so you can try it without a server; the switch to Nextcloud/WebDAV is the same one as before and is remembered. Inside Nextcloud nothing changes.
- The "click a .kdbx file in Files" tip on the open-vault screen is a tooltip on the file label and field now, instead of a line of its own.

## [0.14.1] - 2026-10-20
### Changed
- The password generator sits still now: the preview keeps a fixed height (five lines for passphrases, two for Simple, and for passwords exactly as tall as the passphrase dialog), so dragging a slider or switching tabs no longer makes the window hop. Shorter values sit centred in it.
- Passphrase options got tidier: the word list moves up next to the separator, and the capitalisation menu becomes a "First letter upper case" checkbox like in Simple. Upper case and one-word-upper are gone; a saved choice of either falls back to lower case.
- Password health fills its second row: "No issues" counts the entries that are fine, "Older than a year" the passwords that haven't changed in over a year (going by the entry history). Age is just a nudge and doesn't lower the score.
- A touch more polish on the shield mark: softly rounded tips and corners, the same everywhere.
### Fixed
- The buttons under Database → Settings wrap into a tidy grid instead of running off the edge with a scrollbar.

## [0.14.0] - 2026-10-19
### Added
- The search also matches the group path, so typing a folder name finds what's inside it (as in KeePass 2.60).
### Fixed
- On phones the last entry in the list scrolls clear of the + button instead of hiding behind it.

### Changed
- A mark of its own: the shield now carries a keyhole instead of a check mark. It's a little wider with softer shoulders, and the keyhole is a circle on a shaft whose end repeats the point of the shield. It's the same drawing everywhere: the app icon in Nextcloud, the sign-in page, the big watermark (the standalone page gets it behind its dark panel too), the header of the standalone page. New: a favicon and a home-screen icon, so the browser tab and your phone's home screen show it too.
- In Nextcloud the app now sits in a rounded panel in front of your instance colour, the way the native apps do (8px margin, 16px corners, edge to edge below 1024px). A calmer sign-in page (in Nextcloud's high-contrast themes the decoration steps aside, and "‹ Files" is a quiet line above the title). Inside Nextcloud it's now just the card under the header, no big blue panel next to it. A file you opened from Files shows up as a small card with its name and folder instead of a read-only path field. The key file and the offline copy tuck away under "Key file & offline options" until you need them (they open by themselves once you pick a key file). The eye for the master password sits inside the field, and "Delete local data" moved from the page footer into the settings. A touch more warmth, too: a small shield next to the title, a soft, neutral spotlight behind the card, a huge, barely-there shield in the corner, a thin accent edge, and one quiet line saying it's decrypted in your browser only. Opening has a little moment now: a sweep on the button while it decrypts, the lock springs open, and the vault fades in (skipped if your system asks for less motion). The field label gets small capitals, the card breathes a bit more, and it glows slightly while you type.

## [0.13.0] - 2026-10-19
### Added
- Create a brand-new database. In Files it's **+ New** → **KeePass database**, on the sign-in page it's "Create one" under the form. One screen, no wizard: a name (no `.kdbx` to type), a folder (where you came from in Files, or next to your last database, with a little folder browser to pick another or make a new one), the master password (with the generator, if you like) and an optional key file, either one you have or a fresh `.keyx` that counts once you've downloaded it and picked it again. The encryption needs no decisions: KDBX 4 with AES-256 and Argon2id at 64 MiB, tuned to about a second on your device, so KeePassXC, KeePass 2 and the mobile apps open it straight away. Fiddle with it later under Database → Security if you want. If the name's already taken in that folder you hear about it while typing, an existing file is never overwritten, and the new database opens right away. Works for a local file too, which then simply gets downloaded.
- No more typing paths on the sign-in page: **Browse** next to the path field opens the same little folder browser as for a new database, this time with your `.kdbx` files to pick. It starts where the path in the field points to. When you come from Files the file is already set, so the button stays away.
- Placeholders, the way KeePass and KeePassXC know them: `{USERNAME}`, `{PASSWORD}`, `{TITLE}`, `{URL}`, `{NOTES}`, `{S:Any field}` and the URL parts `{URL:HOST}`, `{URL:RMVSCM}` (no scheme), `{URL:PORT}`, `{URL:PATH}` and friends. A URL like `https://{S:Host}/login` now opens the real address, and a username of `{S:Login}` shows and copies what's in that field. They mix with `{REF:…}` references and nest, just like in KeePassXC. The editor keeps showing the placeholder itself, so saving keeps it.
- Peek at attachments: pictures (PNG, JPEG, GIF, WebP, BMP, ICO, SVG) and text files (notes, keys, certificates, configs …) get an eye button that shows them right there, no download needed. SVGs are shown as pictures only, so nothing in them runs.
- Entry colours, the ones KeePass and KeePassXC call background colour. Pick one of six in the editor (or keep whatever colour another app set) and the entry gets a coloured stripe in the list.
- TOTP from a QR code: in the editor, "From QR code" reads a screenshot of the setup page and fills in the `otpauth://` address. The picture never leaves the browser; [jsQR](https://github.com/cozmo/jsQR) does the reading in a worker of its own, so the app itself stays as light as before.
- Merge with another copy, like KeePassXC's "Merge from database". The Nextcloud desktop and phone apps like to leave a "(conflicted copy …)" next to your file when two devices disagree; the "Database" dialog (Settings tab, or the command palette) now lists the other `.kdbx` files in the same folder, or takes one from your device. Per entry the newer version wins and the older one goes into its history, deletions come along too, and you get a short "2 new, 1 changed" summary. Encryption and master password stay yours; if the copy uses different credentials, you're asked for them. A file that's a different database altogether is turned away politely.
- CSV import and export, in the "Database" dialog (Settings tab) and the command palette. The import reads what KeePassXC, KeePass 2, Bitwarden, 1Password, LastPass, Chrome, Edge and Firefox export, shows what it found and which columns it leaves out, and puts everything into a new group of its own ("Import bitwarden"), folders included, so it's easy to sort or throw away again. TOTP secrets come along. The export writes the same columns as KeePassXC, with placeholders and field references resolved and the recycle bin left out, and only after you've confirmed that a plain-text file full of passwords is something to handle with care.
- Change the master password and the key file, right from the "Database" dialog (Settings tab). You confirm with the current password, can keep, swap, create or drop the key file, and the change is saved straight away. A freshly created key file (`.keyx`, the same format KeePassXC writes) only counts once you've downloaded it and picked it again to show it's really saved, so nobody locks themselves out by accident. A remembered key file on this device follows along. If another device saved in the meantime, both get merged as usual. Backup copies next to the file still open with the old credentials; a checkbox deletes them afterwards if the old ones got out.
- Twofish. KeePassXC lets you encrypt a database with Twofish instead of AES or ChaCha20, and until now such a file greeted you with a cryptic error here. It now opens, saves and stays Twofish, KDBX 3.1 and 4 alike. The database settings keep offering it for such files, but don't suggest it for others: it's secure, just slower in the browser, and KeePass 2 needs a plugin for it. AES-KDF works the same way. A file that uses something we really can't read (say, a KeePass 2 plugin cipher) now gets the plain "not a valid or supported KDBX file" message instead of a raw error.
- "Leave out of password health" in the entry editor. KeePassNC already respected the flag when KeePass 2 or KeePassXC had set it, you just couldn't set it here. Handy for that four-digit PIN that's weak on purpose. It's written in both dialects, `QualityCheck` for KeePass 2 (KDBX 4.1) and `KnownBad` for KeePassXC, and the "Weak passwords" filter skips such entries too.

### Changed
- The standalone page (the one without the Nextcloud app) now asks for your Nextcloud's address, like `cloud.example.org`, instead of a WebDAV URL. Enter your user name and an app password, then browse for the file or pick a name and folder for a new one, the same way as inside Nextcloud. Other WebDAV servers still work through "Enter your own WebDAV address". If you've used the page before, nothing to do: your saved address fills in the new fields, and remembered key files and offline copies stay right where they were. If the page lives on another domain and the server doesn't allow that (CORS), you now get told so instead of a bare "server unreachable".
- The App Store description and the README now mention new databases, merging, CSV, placeholders and friends.
- Small wording polish: the German texts speak to you with "du" everywhere (one error message still said "Ihre"), a few messages read a bit smoother in both languages, and the English texts use the same quotes and apostrophes throughout.
- A wrong master password now also mentions the other usual suspect: a KeePassXC database that needs a hardware key like a YubiKey. Browsers can't talk to it, so such files don't open here.

### Fixed
- Databases protected by a key file alone, without a master password, open now: leave the password empty and pick the key file. Just like KeePassXC, an empty field first tries "no password" and then "empty password", which are two different keys. Before, the login insisted on a password and such files simply didn't open. A key file can only be remembered together with a master password, since that's what encrypts the record.
- Changed the master password or key file on another device while KeePassNC was open here? It now asks for the new ones and carries on: your unsaved changes get merged and saved with them. Before, it told you to sign in again, and with unsynced offline changes that sign-in failed with the new password. If that happens at sign-in, the login now explains the way through: sign in with the old credentials, then enter the new ones.

## [0.12.0] - 2026-10-18
### Added
- Duplicating an entry now asks whether to link username and password to the original. A linked copy simply points there (`{REF:…}`, the same thing KeePassXC's "Clone" does), so a new password on the original shows up in every copy. Great for one account behind several URLs. Your choice is remembered for next time.

### Fixed
- Opening a file from Nextcloud failed with "The server is unreachable" on every Nextcloud with pretty URLs, the ones without `index.php` in the address (the default on YunoHost and in many Docker setups). The app asked a host literally called `csrftoken` for its session token instead of your server. Thanks to everyone in #50 who patiently dug through their browser's developer tools with us.
- Entries whose username, password or URL point to another entry (`{REF:P@I:…}`) now show and copy the real thing: the detail view, the list, the copy buttons and Ctrl+B / Ctrl+C / Ctrl+Shift+U all use what the reference points to instead of handing you `{REF:…}` to paste into a login form. The editor still shows the reference itself, so saving keeps it a reference.
- Long passphrases in the password generator no longer get chopped mid-word at the end of a line. A word that doesn't fit simply moves to the next line, like words do.
- Entry history now remembers an entry's custom data and its "exclude from reports" flag, too. Before, each saved state lost them, so KeePassXC showed old versions without their browser integration settings, and synced changes to that data could get dropped when merging. (KeePassXC fixed the very same thing for its own history in 2.8.)
- A password that just points to another entry's password (`{REF:P@I:…}`) is now judged by what it points to. Password health, the "Weak passwords" filter and the strength meter used to either skip it or rate the reference text itself, which looks a lot sturdier than "Summer2020". It doesn't count as reuse, though: that's the whole point of a reference.
- The password health in the "Database" dialog could read 0 % for a database that was far from hopeless. It subtracted entries with findings from the number of different passwords, so a few weak passwords shared by many entries pushed it right to the floor. It's now the average score of your entries, where an entry without findings counts as 100.
- The privacy note under the health list sits a bit lower now, with its second sentence on a line of its own.
- When the server answers an open request with an error (say, 503 because a storage behind the folder is having a moment), the login screen now shows that status instead of claiming the server is unreachable. Fetching the session token or the key file secret now leaves a note in the browser console when it fails, too, just like WebDAV requests already do.

## [0.11.0] - 2026-10-18
### Changed
- The sidebar puts your groups first now. "Expiring", "Weak passwords", TOTP and passkeys moved below them, under a new "Filters" heading.
- "Reports" is now called "Database": everything about the open file lives there, from password health and statistics to the database settings, which got their own "Settings" tab. Things that only concern the app on this device stay in the regular settings.
- The settings show which KeePassNC version you're running. Their gear icon got redrawn, too: six even teeth instead of a slightly wonky cog.

### Fixed
- Behind a reverse proxy that doesn't tell Nextcloud about HTTPS, opening a file from Files could fail with "The server is unreachable" while the server was sitting right there. The app built its WebDAV address from what PHP saw (`http://…`), and the browser blocked that on an `https://` page before it ever left. It now simply uses the page's own address. And if the server really is out of reach, the browser console now says why.
- The "Tools" block at the bottom of the sidebar is meant for narrow windows only, where the buttons in the top right go missing. A CSS mix-up showed it on wide screens too, right next to the very same buttons.
- Picking a menu item really quickly (say, on a busy laptop) could leave a stray listener behind, after which every later menu closed itself the moment you clicked one of its items. Menus now tidy up after themselves even when you're faster than they are.

## [0.10.0] - 2026-10-18
### Changed
- The header now looks like the one in Nextcloud 35 instead of its older sibling from 34: it's a bit slimmer (44 px), uses Nextcloud's font and the very same 9-dot icon. The app menu got pale round icons in your instance color that grow a little when you point at them, one shared highlight behind the 9-dot button and the app name, no arrow, and it opens when you hover there for a moment. Below the apps sits Nextcloud 35's new row of quick actions, like "Text document" from Office. Actions that need Nextcloud's own JavaScript stay out, since that doesn't run on this page.
- The password generator got simpler and clearer. Passphrases come first and now speak German too, passwords sort their symbols into two easy groups instead of six, and "Pronounceable" became "Simple": made for typing on a TV remote, and still honest about its strength.

## [0.9.1] - 2026-10-17
### Changed
- The App Store description and the README now mention icons and the database settings.

## [0.9.0] - 2026-10-17
### Added
- Icons for entries and groups: pick one of KeePass's 69 standard icons (redrawn in the app's own line style) or add your own picture. PNG, JPEG, GIF, WebP, BMP, ICO and SVG all work; they get shrunk (or, for SVG, drawn) to 128 px and saved as PNG, so KeePass, KeePassXC and the mobile apps show them too. The same picture twice is recognized, unused ones can be removed, and a group can hand its icon down to its subgroups and entries, just like in KeePassXC. Nothing is fetched from the web, not even favicons.
- Entries with a standard icon now show it in the list instead of the first letter. Entries with the default key icon keep their colorful letter.

### Changed
- More URLs are clickable: a URL field holding just `example.com` opens `https://example.com`, and extra fields with a web address are links too (bare hostnames only in fields with "URL" in the name, say `KP2A_URL_1`). `Ctrl+Shift+U` follows the same rules. Things like `cmd://` or `{REF:…}` stay plain text, and protected fields stay hidden.
- Unlocking no longer freezes the page: Argon2 does its heavy lifting in a background worker, so the page keeps reacting while your database unlocks. The worker is shut down right after, taking its (possibly gigabyte-sized) scratch memory with it. If the worker can't start, the page does the math itself like before.
- Database settings, part one: in Reports → Database, "Edit settings" lets you change the name, description and default username (pre-filled for new entries), switch the recycle bin on or off and set history limits per entry. Tighter history limits trim existing entries right away, after asking how many versions go. With the recycle bin off, deleting says "Delete permanently" and asks first, instead of promising a recycle bin that isn't there.
- Database settings, part two: the same dialog now has a Security section for encryption (AES-256 or ChaCha20), key derivation (Argon2id, Argon2d) with memory, iterations and parallelism, and the step from KDBX 3.1 up to KDBX 4. Only browser-friendly values are on offer, up to 1 GiB, and a traffic light tells you what phones will make of them. "≈ 1 s on this device" suggests iterations but never less work than you already have. Before anything is applied, the new values get a test run on this device, and you are asked first if they would make guessing your master password cheaper, need lots of memory, or make unlocking slow.

### Fixed
- The database info showed 0 iterations for KDBX 3.1 files with AES-KDF. It now shows the real number of rounds.
- Saving after someone else changed the file no longer undoes their encryption settings. If KeePassXC (or another device) beefed up the key derivation or switched the cipher in the meantime, KeePassNC used to merge the entries but quietly write its own older settings back. Now the side that actually changed them wins.
- A database without any tags no longer greets you with a lonely "null" in the sidebar above the recycle bin.

## [0.8.1] - 2026-10-17
### Changed
- The Nextcloud header looks even more like the real thing: the 9-dot button and the app name light up on their own when you hover them, and the app menu has Nextcloud's four columns of round, colored app icons with a little arrow pointing at the button.
- The account menu on the right followed suit: your picture gets Nextcloud's thin ring and bold outline on hover, and the menu shows your name with "View profile" on top, then the entries with their usual icons.

### Fixed
- An app without an icon in the app menu shows its first letter instead of an empty circle.

## [0.8.0] - 2026-10-17
### Added
- KeePassNC now dresses like your Nextcloud. It takes the instance color (or your own, if you picked one), follows your light, dark or high-contrast choice from the accessibility settings, and keeps the familiar header with the 9-dot app menu and your account menu. Garish colors get toned down until text on them is readable again, and the plain Nextcloud blue leaves our night blue and gold alone. New setting "Same as Nextcloud" is the default for the color scheme; "Use the Nextcloud accent color" can be switched off. The header has no search, notifications or contacts menu, on purpose: those need Nextcloud's JavaScript, and that stays off this page.
- A "Pronounceable" mode in the password generator: syllables like `Gosher9faggud3pizguz&dadkor` that you can read out over the phone or type on a TV remote without losing your mind. Letters that get mixed up when spelled out (c/k, v/f/w, j/y, q, x) stay out, and so do braces, slashes and `|` between the groups. Out of the box it starts with a capital and mixes in a digit and a symbol, so the usual "one of each" password rules are happy. Every syllable is drawn uniformly, so the bit count is exact, not wishful.

### Changed
- The App Store description is sorted into short sections with bullet points instead of one long paragraph, in English and German.
- The App Store listing links to the docs, and the app declares itself compatible up to Nextcloud 37 (newest tested version plus two) instead of "forever".
- The search field just says "Search" now, without the cheat sheet of filter examples. The filters (`url:`, `is:weak`, `-tag:` …) still work, the README has the full list.

### Fixed
- The generator's strength meter now shows the exact entropy of what it generated. It used to guess from the characters and rated a six-word passphrase at well over 150 bits instead of the honest 77. The editor keeps the exact value as long as you don't touch the generated password.
- KDBX 4.1 files with custom icons or plugin data: their "last modified" stamps are now saved in the binary format the spec asks for, not as plain text that KeePass 2 chokes on with "Invalid Base-64 string". KeePassXC never minded, so you may not have noticed.

## [0.7.1] - 2026-10-17
### Fixed
- Custom fields with several lines (KeePass 2 and KeePassXC allow that) now show their line breaks instead of one long sausage, and editing such a field no longer flattens it into a single line on save. Protected fields stay hidden in the editor until you click the eye.

## [0.7.0] - 2026-10-13
### Changed
- New colors. Night blue and gold instead of the indigo-purple gradients: warm linen greys and night-blue buttons in light mode, a night-blue dark mode with gold buttons, a sage logo tile. Contrast checked for text and buttons in both.

## [0.6.0] - 2026-10-12
### Added
- Steam Guard codes. Entries with `encoder=steam` (KeePassXC) or the old `30;S` setting now show the 5-character Steam code instead of six digits that Steam won't take.
- Shared files: a database someone shared with you read-only is marked as such when you open it, and saving says why it can't, instead of "status 403".
- "Remove passkey" on the passkey card. The previous state stays in the entry's history, so it can come back.

### Fixed
- Saving a file in a shared folder where you may edit but not create files no longer fails on the backup copy. It saves and tells you there's no backup this time.
- Duplicating an entry no longer copies its passkey. Two entries with the same key confused the browser extension.
- A duplicated entry was called "… - Kopie" in English too.

### Changed
- If a database asks for more memory than the device or browser can give (Argon2, mostly a phone problem), the login form now says so in plain words and what to do about it, instead of showing a raw `RangeError`.

## [0.5.2] - 2026-10-11
### Changed
- App Store texts rewritten in English (and kept in German). Same app, better small print.
- License field is now a proper SPDX identifier (`AGPL-3.0-or-later`), which the App Store wants from Nextcloud 31 on.

## [0.5.0] - 2026-10-11
### Added
- Server-side secret for the remembered key file. Fetching it needs a session and a CSRF token.
- `frame-ancestors 'none'`: the app page can't be embedded in someone else's frame.

## [0.4.0] - 2026-10-11
### Added
- New interface: three panes, mobile layout, light and dark, English and German.
- KeePassXC-style search, command palette, group management, attachments, history, password generator, health report.
- Optional key file memory, cleanup of old backup copies on the server.

## [0.3.0]
### Added
- Offline copy, service worker, automatic save and sync.

## [0.2.0]
### Added
- First Nextcloud app: open `.kdbx` files from Files with your Nextcloud session.
