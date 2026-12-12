// life improvements features v1.1 - 17-11-2026
// loaded before app.js: declarations only, nothing runs at load. uses app.js globals at call time.
'use strict';

const HK_MAIN = 6, HK_TOTAL = 30;
const SCREENS = [['pos', 'Positive'], ['neg', 'Negative'], ['config', 'Config'], ['meditation', 'Meditation'],
  ['reminders', 'Reminders'], ['hotlines', 'Hotlines'], ['routine', 'Routine'], ['todos', "ToDo's"], ['settings', 'Settings'],
  ['recommended', 'Recommended'], ['share', 'Share codes'], ['habits', 'Habits'], ['ideas', 'Ideas'], ['vault', 'Passwords'], ['money', 'Payments'], ['goals', 'Goals'], ['calendar', 'Calendar'], ['friends', 'Friends']];
const HK_KINDS = [['task', 'Add / remove points'], ['go', 'Open a screen'], ['undo', 'Undo'], ['redo', 'Redo'],
  ['med', 'Start meditation'], ['volup', 'Volume +10'], ['voldown', 'Volume -10'], ['theme', 'Switch dark / light'],
  ['rall', 'Enable all reminders'], ['rnone', 'Disable all reminders']];

const DE_EXTRA = {
  "Intensity name": "Name der Intensität",
  "Intensities (name + points)": "Intensitäten (Name + Punkte)",
  "Add intensity": "Intensität hinzufügen",
  "Edit task": "Aufgabe bearbeiten",
  "Days": "Tage",
  "Every day": "Jeden Tag",
  "Weekdays": "Wochentage",
  "Weekend": "Wochenende",
  
  "Active": "Aktiv", "Cancel": "Abbrechen", "per month": "pro Monat", "one time": "einmalig", "Delete account": "Konto löschen",
  "Activated (test mode, nothing was charged)": "Aktiviert (Testmodus, nichts abgebucht)",
  "Test mode: no money is charged. A click just switches it on.": "Testmodus: es wird nichts abgebucht. Ein Klick schaltet es nur ein.",
  "Show ideas": "Ideen anzeigen", "Idea saved": "Idee gespeichert",
  "Ideas": "Ideen", "Throw in an idea…": "Wirf eine Idee rein…", "No ideas yet.": "Noch keine Ideen.",
  "All ideas": "Alle Ideen",
  "Passwords": "Passwörter", "Vault password": "Tresor-Passwort", "Repeat vault password": "Tresor-Passwort wiederholen",
  "Use at least 6 characters.": "Mindestens 6 Zeichen.", "Passwords do not match.": "Passwörter stimmen nicht überein.",
  "Wrong vault password.": "Falsches Tresor-Passwort.", "Create vault": "Tresor erstellen", "Unlock": "Entsperren", "Lock": "Sperren",
  "Choose a vault password. It encrypts everything here and is never stored. If you forget it, the entries cannot be recovered.": "Wähle ein Tresor-Passwort. Es verschlüsselt alles hier und wird nie gespeichert. Wenn du es vergisst, sind die Einträge nicht wiederherstellbar.",
  "Enter your vault password.": "Gib dein Tresor-Passwort ein.", "No entries yet.": "Noch keine Einträge.", "Add entry": "Eintrag hinzufügen", "Edit entry": "Eintrag bearbeiten",
  "App name": "App-Name", "Link (optional)": "Link (optional)", "User (optional)": "Benutzer (optional)", "Password is required.": "Passwort ist erforderlich.",
  "Show": "Anzeigen", "Hide": "Verbergen", "Copy password": "Passwort kopieren", "Copy user": "Benutzer kopieren", "Generate a password": "Passwort erzeugen",
  "Add sub-task": "Unteraufgabe hinzufügen", "Due date and time (optional)": "Fälligkeit mit Uhrzeit (optional)", "Sort": "Sortierung",
  "Priority": "Priorität", "Created": "Erstellt", "Due date": "Fälligkeit", "No priority": "Keine Priorität", "Low": "Niedrig", "Medium": "Mittel", "High": "Hoch",
  "Remove this and its sub-tasks?": "Dies und seine Unteraufgaben entfernen?",
  "Payments": "Zahlungen", "Edit expense": "Ausgabe bearbeiten", "Add expense": "Ausgabe hinzufügen", "Name": "Name", "Amount per month": "Betrag pro Monat",
  "% of income": "% vom Einkommen", "Enter a valid amount.": "Gültigen Betrag eingeben.", "Percent cannot be above 100.": "Prozent darf nicht über 100 liegen.",
  "Family": "Familie", "Add person": "Person hinzufügen", "Income": "Einkommen", "Expenses": "Ausgaben", "Left per month": "Übrig pro Monat",
  "Income per month": "Einkommen pro Monat", "No expenses yet.": "Noch keine Ausgaben.", "Remove person": "Person entfernen",
  "Remove this person and their data?": "Diese Person und ihre Daten entfernen?", "Rename": "Umbenennen",
  "Taxes": "Steuern", "Rent": "Miete", "Food": "Essen", "Subscriptions": "Abos", "Insurance": "Versicherung", "Transport": "Transport",
  "Goals": "Ziele", "Goal": "Ziel", "Add goal": "Ziel hinzufügen", "Edit goal": "Ziel bearbeiten", "Short term": "Kurzfristig", "Long term": "Langfristig",
  "Target date (optional)": "Zieldatum (optional)", "Note (optional)": "Notiz (optional)", "No goals yet.": "Noch keine Ziele.", "overdue": "überfällig", "days left": "Tage übrig", "Reopen": "Wieder öffnen",
  "Alert when a step is due": "Hinweis, wenn ein Schritt fällig ist", "Pop-up": "Pop-up", "Notification": "Benachrichtigung", "Off": "Aus",
  "weeks": "Wochen", "days": "Tage", "hours": "Stunden", "minutes": "Minuten", "seconds": "Sekunden", "clean": "ohne Rückfall", "Show time in": "Zeit anzeigen in",
  "About to slip": "Kurz vor dem Rückfall", "Do this instead": "Mach stattdessen das", "Another one": "Noch eine", "Done, I am good": "Erledigt, alles gut", "Set start": "Startzeit setzen",
  "When did you stop?": "Wann hast du aufgehört?", "Quit habits: when did you stop? (optional)": "Abgewöhnen: Wann hast du aufgehört? (optional)", "The start cannot be in the future.": "Der Start darf nicht in der Zukunft liegen.",
  "Ice streaks": "Eis-Serien",
  "Drink a big glass of water.": "Trink ein großes Glas Wasser.", "Do 15 squats or push-ups.": "Mach 15 Kniebeugen oder Liegestütze.", "Go for a 10 minute walk outside.": "Geh 10 Minuten draußen spazieren.",
  "Text or call a friend you like.": "Schreib oder ruf einen Freund an.", "Take 10 slow deep breaths.": "Atme 10 Mal langsam tief durch.", "Make a cup of tea.": "Mach dir einen Tee.",
  "Vault settings": "Tresor-Einstellungen", "Recovery key": "Wiederherstellungsschlüssel", "Recovery key is on.": "Wiederherstellungsschlüssel ist an.", "Turn on": "Einschalten", "Turn off": "Ausschalten",
  "Turn the vault password on first.": "Schalte zuerst das Tresor-Passwort ein.", "Your recovery key": "Dein Wiederherstellungsschlüssel", "This is shown only once. Save it now.": "Wird nur einmal angezeigt. Jetzt speichern.",
  "Copy": "Kopieren", "Send to my email": "An meine E-Mail senden", "Vault password": "Tresor-Passwort", "Change vault password": "Tresor-Passwort ändern", "New vault password": "Neues Tresor-Passwort",
  "Turn vault password on": "Tresor-Passwort einschalten", "Turn vault password off": "Tresor-Passwort ausschalten", "Forgot vault password?": "Tresor-Passwort vergessen?", "Reset with recovery key": "Mit Wiederherstellungsschlüssel zurücksetzen",
  "Reset": "Zurücksetzen", "Wrong recovery key.": "Falscher Wiederherstellungsschlüssel.", "Back": "Zurück", "Saved": "Gespeichert",
  "Not safe": "Unsicher", "Weak": "Schwach", "Okay": "Okay", "Strong": "Stark", "Very secure": "Sehr sicher", "characters": "Zeichen", "New one": "Neues", "Use for a new entry": "Für neuen Eintrag nutzen",
  "Corner mode": "Eckmodus", "Size": "Größe", "Small": "Klein", "Medium": "Mittel", "Large": "Groß", "Custom": "Eigene", "Width": "Breite", "Height": "Höhe", "Position": "Position",
  "Bottom right": "Unten rechts", "Bottom left": "Unten links", "Top right": "Oben rechts", "Top left": "Oben links", "screen": "Bildschirm", "Try it now": "Jetzt testen",
  "Leave corner mode": "Eckmodus verlassen", "Corner mode works in the desktop app.": "Der Eckmodus funktioniert in der Desktop-App.",
  "Show all {n} codes": "Alle {n} Codes anzeigen",
  "Time format": "Zeitformat", "Time not understood.": "Zeit nicht verstanden.", "Sub-tasks": "Unteraufgaben", "No sub-tasks yet.": "Noch keine Unteraufgaben.", "Up": "Hoch", "e.g.": "z.B.",
  "Due date (optional): dd.mm.yyyy --:--": "Fälligkeit (optional): tt.mm.jjjj --:--",
  "Date not understood. Use dd.mm.yyyy and/or a time. Parts can be left out.": "Datum nicht verstanden. Nutze tt.mm.jjjj und/oder eine Uhrzeit. Teile dürfen fehlen.",
  "My configs": "Meine Konfigs", "Only you can see these. Save your current setup, switch between setups, export or import them here.": "Nur du siehst diese. Speichere dein Setup, wechsle zwischen Setups, exportiere oder importiere sie hier.",
  "Save current setup": "Aktuelles Setup speichern", "Import into my configs": "In meine Konfigs importieren", "Import and save": "Importieren und speichern", "No saved configs yet.": "Noch keine gespeicherten Konfigs.",
  "Update with current": "Mit aktuellem aktualisieren", "Overwrite this saved config with your current setup?": "Diese gespeicherte Konfig mit deinem aktuellen Setup überschreiben?", "You can keep up to 50 configs.": "Du kannst bis zu 50 Konfigs behalten.",
  "My tips and texts": "Meine Tipps und Texte", "My tips": "Meine Tipps", "My tip": "Mein Tipp", "My positive texts": "Meine positiven Texte", "Shown as tip cards between the built-in tips.": "Werden als Tipp-Karten zwischen den eingebauten Tipps angezeigt.",
  "One of these can appear in the big text at the top.": "Einer davon kann im großen Text oben erscheinen.", "Nothing yet.": "Noch nichts.", "Add": "Hinzufügen", "Edit": "Bearbeiten", "Text": "Text", "You can keep up to 100 entries.": "Du kannst bis zu 100 Einträge behalten.",
  "Running for": "Läuft seit", "When did you start / stop? (optional)": "Wann hast du angefangen / aufgehört? (optional)", "When did you start? (days until yesterday count as done)": "Wann hast du angefangen? (Tage bis gestern zählen als erledigt)",
  "My texts for \"About to slip\"": "Meine Texte für \"Kurz vor dem Rückfall\"", "These join the built-in ideas. Do not mention the habit in them.": "Diese kommen zu den eingebauten Ideen dazu. Erwähne darin nicht die Gewohnheit.", "Something else to do…": "Etwas anderes zu tun…",
  "Tap a block to select it. Drag it to move (any direction), drag the corner to resize. Full-width blocks must be made narrower before they can move sideways.": "Block antippen. Ziehen zum Verschieben (jede Richtung), Ecke ziehen zum Skalieren. Volle Breite erst schmaler machen, dann geht es seitwärts.", "Slot on main menu": "Platz im Hauptmenü", "Slot in extra menu": "Platz im Extra-Menü", "Slot": "Platz", "Resize": "Größe ändern", "Snap to grid": "Am Raster ausrichten", "Tap a block to select it. Drag it to move, drag the corner to resize.": "Block antippen. Ziehen zum Verschieben, Ecke ziehen zum Skalieren.",
  "Friend request from": "Freundschaftsanfrage von", "accepted your request": "hat deine Anfrage angenommen", "removed you": "hat dich entfernt", "Could not reach the relay.": "Server nicht erreichbar.",
  "Could not send the request. Try again later.": "Anfrage konnte nicht gesendet werden. Später erneut versuchen.", "Request sent": "Anfrage gesendet", "Could not send the answer. Try again later.": "Antwort konnte nicht gesendet werden. Später erneut versuchen.",
  "Friend added": "Freund hinzugefügt", "Remove this friend? They stop seeing your activity.": "Diesen Freund entfernen? Er sieht deine Aktivität nicht mehr.", "Waiting for them to accept.": "Wartet auf Annahme.", "Send again": "Nochmal senden", "They declined.": "Wurde abgelehnt.",
  "Nothing shared right now (they are not sharing yet, or it was too long ago).": "Gerade nichts geteilt (teilt noch nicht, oder zu lange her).", "Safety code": "Sicherheitscode", "Both of you should see the same code.": "Ihr beide solltet denselben Code sehen.",
  "Send request": "Anfrage senden", "Requests": "Anfragen", "Accept": "Annehmen", "Decline": "Ablehnen", "wants to be your friend. They see nothing until you accept and share.": "möchte dein Freund sein. Er sieht nichts, bis du annimmst und teilst.",
  "Friends send you a request with this name. Only friends you accepted can see what you share here, and nobody else can read it. Off by default.": "Freunde senden dir mit diesem Namen eine Anfrage. Nur angenommene Freunde sehen, was du hier teilst, sonst niemand. Standardmäßig aus.",
  "Share my activity with my friends": "Meine Aktivität mit meinen Freunden teilen",
  "Usernames are not verified. Compare the safety code with your friend (call or message) to be sure it is really them. Requests and data only travel while the app is open; answers can take a few minutes.": "Benutzernamen werden nicht geprüft. Vergleiche den Sicherheitscode mit deinem Freund (Anruf oder Nachricht). Anfragen und Daten werden nur gesendet, solange die App offen ist; Antworten können Minuten dauern.",
  "Friends": "Freunde", "Add friend": "Freund hinzufügen", "Username": "Benutzername", "Your username": "Dein Benutzername", "What I share": "Was ich teile", "Share my activity with friends": "Meine Aktivität mit Freunden teilen",
  "My score": "Mein Punktestand", "My last actions (task names)": "Meine letzten Aktionen (Aufgabennamen)", "Refresh": "Aktualisieren", "Loading...": "Lädt...", "No friends yet.": "Noch keine Freunde.",
  "Friends add you by this name. Anyone who knows it can see what you share here. Off by default.": "Freunde fügen dich mit diesem Namen hinzu. Jeder, der ihn kennt, sieht, was du hier teilst. Standardmäßig aus.",
  "Friends need the desktop app (internet connection).": "Freunde brauchen die Desktop-App (Internetverbindung).", "That is you.": "Das bist du.", "Already in your list.": "Schon in deiner Liste.", "Friend list is full.": "Freundesliste ist voll.",
  "Usernames are not verified: anyone could use the same name. The first sender of a name is trusted.": "Benutzernamen werden nicht geprüft: jeder könnte denselben Namen nutzen. Dem ersten Absender eines Namens wird vertraut.",
  "Remove this friend?": "Diesen Freund entfernen?", "Could not load. Try again later.": "Konnte nicht laden. Später erneut versuchen.", "Another account is using this username. Ignored.": "Ein anderes Konto nutzt diesen Namen. Ignoriert.",
  "Nothing shared right now (not sharing, or too long ago).": "Gerade nichts geteilt (teilt nicht, oder zu lange her).", "Not loaded yet.": "Noch nicht geladen.", "Not sharing right now.": "Teilt gerade nicht.", "Updated": "Aktualisiert",
  "just now": "gerade eben", "min ago": "Min.", "h ago": "Std.", "d ago": "Tg.",
  "Menu": "Menü", "Groups and tasks": "Gruppen und Aufgaben", "Main menu layout and colors": "Hauptmenü-Layout und Farben", "What should be saved?": "Was soll gespeichert werden?", "Select at least one part.": "Mindestens einen Teil wählen.",
  "Use these parts:": "Diese Teile verwenden:", "Replace the selected parts of your setup?": "Die gewählten Teile deines Setups ersetzen?",
  "Main menu": "Hauptmenü", "More": "Mehr", "More hotkey slots": "Mehr Hotkey-Plätze", "Fewer hotkey slots": "Weniger Hotkey-Plätze", "No hotkey slots on the main menu.": "Keine Hotkey-Plätze im Hauptmenü.",
  "Reset menu": "Menü zurücksetzen", "Reset the whole main menu to normal?": "Das ganze Hauptmenü auf normal zurücksetzen?", "Editing the main menu": "Hauptmenü bearbeiten",
  "Move, resize, recolor or remove blocks. The ↺ button at the top right resets everything.": "Blöcke verschieben, Größe und Farbe ändern oder entfernen. Der ↺-Knopf oben rechts setzt alles zurück.",
  "Add back": "Wieder hinzufügen", "Add back to the menu": "Zum Menü hinzufügen", "Nothing was removed.": "Nichts wurde entfernt.", "Edit main menu": "Hauptmenü bearbeiten", "removed": "entfernt",
  "Add back removed blocks or reset a single block to how it was.": "Entfernte Blöcke wieder hinzufügen oder einen einzelnen Block zurücksetzen.",
  "Remove from menu": "Aus dem Menü entfernen", "Remove this from the main menu? You can add it back in Settings.": "Aus dem Hauptmenü entfernen? Du kannst es in den Einstellungen wieder hinzufügen.", "Remove": "Entfernen",
  "Move earlier": "Früher", "Move later": "Später", "Narrower": "Schmaler", "Wider": "Breiter", "Lower": "Niedriger", "Taller": "Höher", "Gradient": "Farbverlauf", "Color": "Farbe",
  "Use 2 to 8 colours like #RRGGBB -> #RRGGBB": "Nutze 2 bis 8 Farben wie #RRGGBB -> #RRGGBB", "Back to default colors": "Zurück zu Standardfarben",
  "Calendar": "Kalender", "Today": "Heute", "Add to calendar": "Zum Kalender hinzufügen", "Edit entry": "Eintrag bearbeiten", "Text": "Text", "Type": "Art", "Reminder": "Erinnerung", "ToDo": "Aufgabe",
  "Date (dd.mm.yyyy), for repeating: first day": "Datum (tt.mm.jjjj), bei Wiederholung: erster Tag", "Time (optional)": "Uhrzeit (optional)", "Repeat": "Wiederholen", "This day only": "Nur dieser Tag", "Every year": "Jedes Jahr", "Every X days": "Alle X Tage",
  "X days (only for \"Every X days\"), e.g. pills": "X Tage (nur für \"Alle X Tage\"), z.B. Tabletten", "Date not understood. Use dd.mm.yyyy.": "Datum nicht verstanden. Nutze tt.mm.jjjj.", "Time not understood.": "Uhrzeit nicht verstanden.", "X must be 1 to 3650.": "X muss zwischen 1 und 3650 liegen.",
  "Remove this entry?": "Diesen Eintrag entfernen?", "Remove this entry and all its repeats?": "Diesen Eintrag und alle Wiederholungen entfernen?", "yearly": "jährlich", "every {n} days": "alle {n} Tage", "Nothing on this day.": "Nichts an diesem Tag.",
  "Habits": "Gewohnheiten", "Habit": "Gewohnheit", "Add habit": "Gewohnheit hinzufügen", "Type": "Art",
  "Train a positive habit": "Positive Gewohnheit trainieren", "Quit a negative habit": "Negative Gewohnheit abgewöhnen",
  "days clean": "Tage ohne Rückfall", "Best": "Bestwert", "Slipped": "Rückfall", "Done today": "Heute erledigt",
  "Mark as done today": "Heute als erledigt markieren", "No habits yet.": "Noch keine Gewohnheiten.",
  "Restart the counter for this habit?": "Zähler dieser Gewohnheit neu starten?",
  "Pick at least one day.": "Wähle mindestens einen Tag.",
  "Only today's steps can be ticked.": "Nur die Schritte von heute können abgehakt werden.",
  "Please confirm": "Bitte bestätigen",
  "Delete": "Löschen",
  "Replace": "Ersetzen",
  "Delete this account for good? Nothing can be recovered.": "Dieses Konto endgültig löschen? Nichts lässt sich wiederherstellen.",
  "Dev-temp account created": "Dev-Temp-Konto erstellt",
  "Valid for 6 hours, then deleted for good. Save the password now: it cannot be recovered.": "6 Stunden gültig, danach endgültig gelöscht. Speichere das Passwort jetzt: es kann nicht wiederhergestellt werden.",
  "Log in now": "Jetzt anmelden",
  "Paste config code or JSON": "Config-Code oder JSON einfügen",
  "Nothing checked yet.": "Noch nichts geprüft.",
  "Raw": "Roh",
  "groups": "Gruppen",
  "intensities": "Intensitäten",
  "After cleanup": "Nach Bereinigung",
  "Dev tools": "Dev-Werkzeuge",
  "Time left": "Restzeit",
  "Config lab": "Config-Labor",
  "Load my config": "Meine Config laden",
  "Validate": "Prüfen",
  "Apply (replace config)": "Anwenden (Config ersetzen)",
  "Replace your whole config?": "Deine ganze Config ersetzen?",
  "Add sample groups": "Beispielgruppen hinzufügen",
  "Clear all groups": "Alle Gruppen leeren",
  "Test points": "Testpunkte",
  "Points": "Punkte",
  "Delete dev account": "Dev-Konto löschen",
  "Routine": "Routine",
  "today": "heute",
  "Streak": "Serie",
  "days": "Tage",
  "All done today!": "Heute alles erledigt!",
  "No routine steps yet.": "Noch keine Routine-Schritte.",
  "Add routine step": "Routine-Schritt hinzufügen",
  "Edit routine step": "Routine-Schritt bearbeiten",
  "Step": "Schritt",
  "Time (optional)": "Uhrzeit (optional)",
  "ToDo's": "ToDo's",
  "No ToDo's yet.": "Noch keine ToDo's.",
  "Add ToDo": "ToDo hinzufügen",
  "Edit ToDo": "ToDo bearbeiten",
  "ToDo": "ToDo",
  "Due date (optional)": "Fällig am (optional)",
  "Clear finished": "Erledigte löschen",
  "That task no longer exists.": "Diese Aufgabe gibt es nicht mehr.",
  "Button label": "Button-Beschriftung",
  "Type": "Typ",
  "Task": "Aufgabe",
  "Intensity": "Intensität",
  "Screen": "Bildschirm",
  "Hotkey": "Hotkey",
  "Action": "Aktion",
  "Clear slot": "Slot leeren",
  "Hotkeys": "Hotkeys",
  "Edit hotkeys": "Hotkeys bearbeiten",
  "Done editing": "Fertig",
  "Main menu (6)": "Hauptmenü (6)",
  "More (24)": "Mehr (24)",
  "Add / remove points": "Punkte hinzufügen / abziehen",
  "Open a screen": "Bildschirm öffnen",
  "Start meditation": "Meditation starten",
  "Volume +10": "Lautstärke +10",
  "Volume -10": "Lautstärke -10",
  "Switch dark / light": "Dunkel / Hell wechseln",
  "Enable all reminders": "Alle Erinnerungen an",
  "Disable all reminders": "Alle Erinnerungen aus",
  "All reminders on": "Alle Erinnerungen an",
  "All reminders off": "Alle Erinnerungen aus",
  "Create dev-temp account (6h)": "Dev-Temp-Konto erstellen (6 Std.)",
  "Pop-ups stay on top until you press Done. The app must be running (it can be minimized).": "Pop-ups bleiben oben, bis du auf Fertig drückst. Die App muss laufen (minimiert ist ok).",
  "Enable all": "Alle an",
  "Disable all": "Alle aus",
  "🪟 = pop-up in the middle of the screen, 🔔 = Windows notification. Tap the icon to switch.": "🪟 = Pop-up in der Bildschirmmitte, 🔔 = Windows-Benachrichtigung. Zum Wechseln auf das Symbol tippen.",
  "Pop-up (stays until Done)": "Pop-up (bleibt bis Fertig)",
  "Windows notification": "Windows-Benachrichtigung",
  "Show as": "Anzeigen als",
  "Done": "Fertig",
  "Locks the screen, plays calm music and guides your breathing. You can leave any time.": "Sperrt den Bildschirm, spielt ruhige Musik und führt deine Atmung an. Du kannst jederzeit gehen.",
  "Start now": "Jetzt starten",
  "Session length (seconds)": "Sitzungsdauer (Sekunden)",
  "Meditation music volume": "Lautstärke der Meditationsmusik",
  "Leave": "Verlassen",
  "Dev account expired and was deleted.": "Dev-Konto abgelaufen und gelöscht.",
  "Minimum age must be 3 to 25.": "Das Mindestalter muss 3 bis 25 sein.",
  "Recommended": "Empfohlen",
  "Based on your score, history and gaps. Fully offline.": "Basierend auf deinem Score, Verlauf und Lücken. Voll offline.",
  "From your history": "Aus deinem Verlauf",
  "Keep going": "Weiter so",
  "Config idea": "Config-Idee",
  "Tip": "Tipp",
  "Refresh": "Aktualisieren"
};

const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const btnEl = (label, fn, cls = '') => h('button', { class: 'btn ' + cls, onclick: fn }, label);
function copyText(s) { try { (navigator.clipboard ? navigator.clipboard.writeText(s) : Promise.reject()).catch(() => {}); } catch {} }

// ---------- task editor (custom intensities) ----------
function taskEditor(g, k) {
  const name = h('input', { type: 'text', maxlength: 60, value: k ? k.name : '' });
  const rowsBox = h('div', {});
  const err = h('p', { class: 'err' });
  const rows = [];
  const addRow = (label, pts) => {
    if (rows.length >= 8) return;
    const r = {
      label: h('input', { type: 'text', maxlength: 40, value: label, placeholder: t('Intensity name') }),
      pts: h('input', { type: 'number', min: 1, max: 1000, value: pts })
    };
    r.el = h('div', { class: 'lvl-row' }, r.label, r.pts, h('button', { type: 'button', class: 'btn', onclick: () => {
      if (rows.length > 1) { rows.splice(rows.indexOf(r), 1); r.el.remove(); }
    } }, '✕'));
    rows.push(r); rowsBox.append(r.el);
  };
  (k ? k.levels : [{ label: 'Low', pts: 1 }, { label: 'Medium', pts: 3 }, { label: 'High', pts: 5 }]).forEach(l => addRow(l.label, l.pts));
  const form = h('form', {
    onsubmit: e => {
      e.preventDefault();
      const nm = name.value.trim();
      if (!nm) { err.textContent = t('Name is required.'); return; }
      const lv = [];
      for (const r of rows) {
        const lb = r.label.value.trim(), p = Number(r.pts.value);
        if (!lb) { err.textContent = t('Name is required.'); return; }
        if (!Number.isInteger(p) || p < 1 || p > 1000) { err.textContent = t('Points must be 1 to 1000.'); return; }
        lv.push({ label: lb, pts: p });
      }
      if (k) { k.name = nm; k.levels = lv; } else g.tasks.push({ id: uid(), name: nm, levels: lv });
      save(); closeModal(); render();
    }
  }, h('label', {}, t('Task name'), name), h('label', {}, t('Intensities (name + points)')), rowsBox,
    h('button', { type: 'button', class: 'btn ghost', onclick: () => addRow('', 1) }, '+ ' + t('Add intensity')), err,
    h('button', { class: 'btn primary wide', type: 'submit' }, t('Save')));
  modal(t(k ? 'Edit task' : 'Add task'), form);
}

// ---------- accounts: delete, old dev-temp accounts are removed (23-11-2026) ----------
function purgeExpired() {
  const dead = [];
  for (const [key, u] of Object.entries(users)) {
    if (u.dev) { delete users[key]; dead.push(u.name); }
  }
  if (!dead.length) return;
  store.set('lia_users', users);
  if (!users[store.get('lia_session', null)]) store.remove('lia_session');
}
function deleteAccount(ask) {
  if (ask) return confirmBox(t('Delete this account for good? Nothing can be recovered.'), () => deleteAccount(false));
  if (typeof revokeAllCodes === 'function') revokeAllCodes();
  const key = cur.name.toLowerCase();
  delete users[key];
  store.set('lia_users', users);
  if (store.get('lia_session', null) === key) store.remove('lia_session');
  cur = null; go('auth');
}
// ---------- idea collector (23-11-2026) ----------
function addIdea(text) {
  text = (text || '').trim().slice(0, 300);
  if (!text) return false;
  cur.ideas.unshift({ id: uid(), text, at: Date.now() });
  cur.ideas = cur.ideas.slice(0, 500);
  save(); return true;
}
function ideaInput() {
  const inp = h('input', { type: 'text', maxlength: 300, placeholder: t('Throw in an idea…') });
  const add = () => { if (addIdea(inp.value)) { toast(t('Idea saved')); inp.value = ''; render(); } };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
  return h('div', { class: 'row' }, inp, btnEl('+', add, 'primary small'));
}
function ideaDueForm(i) {
  formModal(t('Due date'), [{ name: 'due', label: FIELD_DUE, maxlength: 30, placeholder: dueHint(), value: i.due ? showDue(i) : '' }], 'Save', v => {
    const p = parseDue(v.due);
    if (!p.ok) return t(DUE_ERR);
    i.due = p.val; save(); render();
  });
}
function viewIdeas() {
  return screen('💡 ' + t('Ideas'), 'home', h('div', { class: 'card' }, ideaInput(),
    cur.ideas.length ? cur.ideas.map(i => h('div', { class: 'row-item idea' }, h('span', { class: 'main' }, '💡 ' + i.text, i.due ? h('span', { class: 'muted small' }, `  ${isLate({ due: i.due }) ? '⚠ ' : ''}${showDue(i)}`) : null),
      h('button', { class: 'btn x edit', title: t('Due date'), onclick: () => ideaDueForm(i) }, '⏰'),
      h('button', { class: 'btn x', onclick: () => { cur.ideas = cur.ideas.filter(x => x.id !== i.id); save(); render(); } }, '✕')))
      : h('p', { class: 'muted' }, t('No ideas yet.'))));
}

// ---------- password manager (23-11-2026, v2 02-12-2026) ----------
// entries are AES-256-GCM encrypted with a random data key (DEK). the DEK is stored wrapped (encrypted) by a key made from the vault password (PBKDF2 250k).
// optional: a recovery key wraps the DEK a second time (off by default). optional: vault password switched off = DEK stored unwrapped (anyone with this app/PC can read the vault).
// the vault password and the recovery key are never stored. key + plain list live in memory only and are dropped when you leave the screen.
let vault = null;   // { key, items } while unlocked
let vaultPane = 'list';
const b64 = u8 => btoa(String.fromCharCode(...u8)), unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function vKey(pw, salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 250000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function vEncBytes(key, bytes) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return { iv: b64(iv), ct: b64(new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes))) };
}
const vDecBytes = async (key, rec) => new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(rec.iv) }, key, unb64(rec.ct)));
const vEnc = (key, obj) => vEncBytes(key, new TextEncoder().encode(JSON.stringify(obj)));
const vDec = async (key, rec) => JSON.parse(new TextDecoder().decode(await vDecBytes(key, rec)));
const newDek = () => crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
const dekRaw = async k => new Uint8Array(await crypto.subtle.exportKey('raw', k));
const dekImport = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', true, ['encrypt', 'decrypt']);
async function wrapPw(pw) {            // (re)protect the current DEK with a vault password
  const salt = crypto.getRandomValues(new Uint8Array(16));
  cur.vault.salt = b64(salt); cur.vault.wrapPw = await vEncBytes(await vKey(pw, salt), await dekRaw(vault.key)); cur.vault.plain = null; save();
}
async function vaultSetup(pw) {
  vault = { key: await newDek(), items: [] };
  cur.vault = { v: 2, salt: '', wrapPw: null, plain: null, rec: null, items: [] };
  await wrapPw(pw);
}
async function loadItems(key) {
  const items = [];
  for (const r of cur.vault.items) { try { items.push(Object.assign(await vDec(key, r), { id: r.id })); } catch { /* skip broken */ } }
  return items;
}
async function vaultUnlock(pw) {
  const V = cur.vault, salt = unb64(V.salt), kek = await vKey(pw, salt);
  if (V.check) {                       // v1 vault (key made directly from the password): open, then convert
    try { await vDec(kek, V.check); } catch { return false; }
    const items = await loadItems(kek);
    vault = { key: await newDek(), items }; cur.vault = { v: 2, salt: V.salt, wrapPw: null, plain: null, rec: null, items: [] };
    await wrapPw(pw); await vaultSave(); return true;
  }
  let key;
  try { key = await dekImport(await vDecBytes(kek, V.wrapPw)); } catch { return false; }
  vault = { key, items: await loadItems(key) }; return true;
}
async function vaultUnlockPlain() { const key = await dekImport(unb64(cur.vault.plain)); vault = { key, items: await loadItems(key) }; }
async function vaultSave() {
  const out = [];
  for (const it of vault.items) { const { id, ...rest } = it; out.push(Object.assign({ id }, await vEnc(vault.key, rest))); }
  cur.vault.items = out; save();
}
// recovery key: 24 chars (no look-alikes), shown once
const RK = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const randIdx = n => { const lim = Math.floor(0x100000000 / n) * n; let x; do { x = crypto.getRandomValues(new Uint32Array(1))[0]; } while (x >= lim); return x % n; };
const newRecKey = () => Array.from({ length: 24 }, () => RK[randIdx(RK.length)]).join('').match(/.{4}/g).join('-');
const normRec = k => k.toUpperCase().replace(/[^A-Z0-9]/g, '');
async function recSet(key) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  cur.vault.rec = Object.assign({ salt: b64(salt) }, await vEncBytes(await vKey(normRec(key), salt), await dekRaw(vault.key))); save();
}
async function vaultRecover(key, newPw) {
  const R = cur.vault.rec;
  let dek;
  try { dek = await dekImport(await vDecBytes(await vKey(normRec(key), unb64(R.salt)), R)); } catch { return false; }
  vault = { key: dek, items: await loadItems(dek) }; await wrapPw(newPw); return true;
}
// generator: 1 not safe ... 5 very secure
const GEN = [
  { name: 'Not safe', len: 6, sets: ['abcdefghijkmnpqrstuvwxyz'] },
  { name: 'Weak', len: 8, sets: ['abcdefghijkmnpqrstuvwxyz', 'ABCDEFGHJKLMNPQRSTUVWXYZ', '23456789'] },
  { name: 'Okay', len: 12, sets: ['abcdefghijkmnpqrstuvwxyz', 'ABCDEFGHJKLMNPQRSTUVWXYZ', '23456789'] },
  { name: 'Strong', len: 16, sets: ['abcdefghijkmnpqrstuvwxyz', 'ABCDEFGHJKLMNPQRSTUVWXYZ', '23456789', '!@#$%&*-_+?'] },
  { name: 'Very secure', len: 24, sets: ['abcdefghijkmnpqrstuvwxyz', 'ABCDEFGHJKLMNPQRSTUVWXYZ', '23456789', '!@#$%^&*()-_=+?'] }
];
function genPw(level) {
  const g = GEN[Math.min(4, Math.max(0, level - 1))], all = g.sets.join('');
  const out = g.sets.map(s => s[randIdx(s.length)]);              // at least one of every set
  while (out.length < g.len) out.push(all[randIdx(all.length)]);
  for (let i = out.length - 1; i > 0; i--) { const j = randIdx(i + 1); [out[i], out[j]] = [out[j], out[i]]; }
  return out.join('');
}
const genBits = level => { const g = GEN[level - 1]; return Math.round(g.len * Math.log2(g.sets.join('').length)); };
function genModal() {
  let lv = Number(cur.settings.genLevel) || 4, pw = genPw(lv);
  const out = h('div', { class: 'bigcode tiny' }, pw), info = h('p', { class: 'muted' });
  const upd = () => { out.textContent = pw; info.textContent = `${t(GEN[lv - 1].name)} · ${GEN[lv - 1].len} ${t('characters')} · ≈ ${genBits(lv)} bit`; };
  const sl = h('input', { type: 'range', min: 1, max: 5, step: 1, value: lv, oninput: e => { lv = Number(e.target.value); cur.settings.genLevel = lv; pw = genPw(lv); upd(); } });
  upd();
  modal('🎲 ' + t('Generate a password'), out, info, h('div', { class: 'row' }, h('span', {}, t('Not safe')), sl, h('span', {}, t('Very secure'))),
    h('div', { class: 'row wrap' }, btnEl(t('New one'), () => { pw = genPw(lv); upd(); }, 'small'), btnEl(t('Copy password'), () => { copyText(pw); toast(t('Copied!')); }, 'small'),
      btnEl(t('Use for a new entry'), () => { save(); closeModal(); vaultForm(null, pw); }, 'small pos')));
}
const fixLink = l => { l = (l || '').trim(); return !l ? '' : /^https?:\/\//i.test(l) ? l : 'https://' + l; };
function vaultForm(it, presetPw) {
  const f = [{ name: 'app', label: 'App name', maxlength: 60, value: it ? it.app : '' },
    { name: 'link', label: 'Link (optional)', maxlength: 200, value: it ? it.link : '' },
    { name: 'user', label: 'User (optional)', maxlength: 100, value: it ? it.user : '' },
    { name: 'pw', label: 'Password', maxlength: 200, value: it ? it.pw : (presetPw || '') }];
  formModal(t(it ? 'Edit entry' : 'Add entry'), f, 'Save', async v => {
    if (!v.app) return t('Name is required.');
    if (!v.pw) return t('Password is required.');
    const rec = { app: v.app, link: fixLink(v.link), user: v.user, pw: v.pw };
    if (it) Object.assign(it, rec); else vault.items.push(Object.assign({ id: uid() }, rec));
    await vaultSave(); render();
  });
}
function pwPair(first) {             // two password inputs + error line, returns {box, get()}
  const a = h('input', { type: 'password', placeholder: t(first ? 'Vault password' : 'New vault password') }), c = h('input', { type: 'password', placeholder: t('Repeat vault password') }), err = h('p', { class: 'err' });
  return { a, c, err, get() {
    if (a.value.length < 6) { err.textContent = t('Use at least 6 characters.'); return null; }
    if (a.value !== c.value) { err.textContent = t('Passwords do not match.'); return null; }
    return a.value;
  } };
}
function vaultSettings() {
  const V = cur.vault, noPw = !!V.plain;
  const recCard = h('div', { class: 'card' }, h('h2', {}, '🛟 ' + t('Recovery key')),
    h('p', { class: 'muted small' }, t('Off by default. A recovery key lets you reset a forgotten vault password. Keep it somewhere safe. You can send it to your own email, but anyone who gets the key AND this computer\'s data can open your vault.')),
    V.rec ? h('div', {}, h('p', {}, '✔ ' + t('Recovery key is on.')), btnEl(t('Turn off'), () => confirmBox(t('Turn off the recovery key? The old key stops working.'), async () => { V.rec = null; save(); render(); }, t('Turn off')), 'small'))
      : noPw ? h('p', { class: 'muted' }, t('Turn the vault password on first.'))
        : btnEl(t('Turn on'), async () => {
          const k = newRecKey(); await recSet(k);
          const body = `${t('My vault recovery key for Life-Improvements')}: ${k}`;
          modal('🛟 ' + t('Your recovery key'), h('div', { class: 'bigcode tiny' }, k), h('p', { class: 'muted small' }, t('This is shown only once. Save it now.')),
            h('div', { class: 'row wrap' }, btnEl(t('Copy'), () => { copyText(k); toast(t('Copied!')); }, 'small'),
              h('a', { class: 'btn small', href: 'mailto:?subject=' + encodeURIComponent('Life-Improvements recovery key') + '&body=' + encodeURIComponent(body), target: '_blank', rel: 'noopener' }, '✉ ' + t('Send to my email'))));
          render();
        }, 'small pos'));
  const pwCard = h('div', { class: 'card' }, h('h2', {}, '🔑 ' + t('Vault password')),
    noPw ? h('div', {}, h('p', { class: 'muted small' }, '⚠ ' + t('The vault password is off. Anyone who opens this app on this computer can see your passwords.')),
      (() => { const p = pwPair(true); return h('div', {}, p.a, p.c, p.err, btnEl(t('Turn vault password on'), async () => { const v = p.get(); if (v) { await wrapPw(v); vault = null; render(); } }, 'small pos')); })())
      : h('div', {}, h('p', { class: 'muted small' }, t('On. You need the password to open the vault.')),
        btnEl(t('Change vault password'), () => {
          const p = pwPair(false);
          modal(t('Change vault password'), p.a, p.c, p.err, btnEl(t('Save'), async () => { const v = p.get(); if (v) { await wrapPw(v); closeModal(); toast(t('Saved')); } }, 'primary wide'));
        }, 'small'),
        btnEl(t('Turn vault password off'), () => confirmBox(t('Turn the vault password off? Your passwords will be stored without a password lock on this computer.'), async () => {
          V.plain = b64(await dekRaw(vault.key)); V.wrapPw = null; V.rec = null; save(); render();
        }, t('Turn off')), 'small danger')));
  return screen('🔑 ' + t('Vault settings'), 'home', pwCard, recCard, btnEl(t('Back'), () => { vaultPane = 'list'; render(); }, 'wide'));
}
function viewVault() {
  const err = h('p', { class: 'err' });
  if (!vault && cur.vault && cur.vault.plain) { vaultUnlockPlain().then(render); return screen('🔑 ' + t('Passwords'), 'home', h('p', { class: 'muted' }, '…')); }
  if (!vault) {
    const first = !cur.vault;
    const pw = h('input', { type: 'password', placeholder: t('Vault password') }), pw2 = h('input', { type: 'password', placeholder: t('Repeat vault password') });
    const go2 = async e => {
      e.preventDefault();
      if (first) {
        if (pw.value.length < 6) { err.textContent = t('Use at least 6 characters.'); return; }
        if (pw.value !== pw2.value) { err.textContent = t('Passwords do not match.'); return; }
        await vaultSetup(pw.value);
      } else if (!await vaultUnlock(pw.value)) { err.textContent = t('Wrong vault password.'); return; }
      vaultPane = 'list'; render();
    };
    setTimeout(() => pw.focus(), 50);
    const forgot = !first && cur.vault.rec && btnEl(t('Forgot vault password?'), () => {
      const k = h('input', { type: 'text', placeholder: 'XXXX-XXXX-XXXX-XXXX-XXXX-XXXX' }), p = pwPair(false);
      modal(t('Reset with recovery key'), k, p.a, p.c, p.err, btnEl(t('Reset'), async () => {
        const v = p.get(); if (!v) return;
        if (await vaultRecover(k.value, v)) { closeModal(); vaultPane = 'list'; render(); } else p.err.textContent = t('Wrong recovery key.');
      }, 'primary wide'));
    }, 'small ghost');
    return screen('🔑 ' + t('Passwords'), 'home', h('form', { class: 'card', onsubmit: go2 },
      h('p', { class: 'muted small' }, t(first ? 'Choose a vault password. It encrypts everything here and is never stored. If you forget it, the entries cannot be recovered (unless you turn on a recovery key later).' : 'Enter your vault password.')),
      pw, first ? pw2 : null, err, h('button', { class: 'btn primary wide', type: 'submit' }, t(first ? 'Create vault' : 'Unlock')), forgot));
  }
  if (vaultPane === 'settings') return vaultSettings();
  const items = [...vault.items].sort((a, b) => a.app.localeCompare(b.app));
  const card = it => {
    const shown = h('span', { class: 'muted' }, '••••••••');
    return h('div', { class: 'card' },
      h('div', { class: 'row-item' }, h('b', { class: 'main' }, it.app),
        h('button', { class: 'btn x edit', onclick: () => vaultForm(it) }, '✎'),
        h('button', { class: 'btn x', onclick: () => confirmBox(t('Remove this?'), async () => { vault.items = vault.items.filter(x => x.id !== it.id); await vaultSave(); render(); }) }, '✕')),
      it.user && h('div', {}, '👤 ' + it.user),
      it.link && h('div', {}, '🔗 ', h('a', { href: it.link, target: '_blank', rel: 'noopener noreferrer' }, it.link)),
      h('div', {}, '🔒 ', shown),
      h('div', { class: 'row wrap' },
        btnEl(t('Show'), e => { const on = shown.textContent === '••••••••'; shown.textContent = on ? it.pw : '••••••••'; e.target.textContent = t(on ? 'Hide' : 'Show'); }, 'small'),
        btnEl(t('Copy password'), () => { copyText(it.pw); toast(t('Copied!')); }, 'small'),
        it.user && btnEl(t('Copy user'), () => { copyText(it.user); toast(t('Copied!')); }, 'small')));
  };
  return screen('🔑 ' + t('Passwords'), 'home',
    items.length ? items.map(card) : h('p', { class: 'muted' }, t('No entries yet.')),
    btnEl('+ ' + t('Add entry'), () => vaultForm(null), 'primary wide'),
    btnEl('🎲 ' + t('Generate a password'), genModal, 'wide'),
    btnEl('⚙ ' + t('Vault settings'), () => { vaultPane = 'settings'; render(); }, 'wide ghost'),
    !cur.vault.plain && btnEl('🔒 ' + t('Lock'), () => { vault = null; render(); }, 'wide'));
}

// ---------- payment manager (23-11-2026) ----------
// cur.money = { people:[{id,name}] (1-6), months:{ 'YYYY-MM': { personId: { income, items:[{id,name,amount,pct}] } } } }
// a month you open for the first time copies the latest earlier month, so you only change what differs. pct = percent of that person's income (taxes)
const MONEY_DEFAULTS = ['Taxes', 'Rent', 'Food', 'Subscriptions', 'Insurance', 'Transport'];
const mui = { month: null, pid: null };
const num = v => { const n = Number(String(v).replace(',', '.').trim()); return Number.isFinite(n) && n >= 0 && n <= 1e9 ? Math.round(n * 100) / 100 : null; };
const eur = n => (Math.round(n * 100) / 100).toLocaleString(lang(), { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
const moveMonth = (k, d) => { const [y, m] = k.split('-').map(Number); const x = new Date(y, m - 1 + d, 1); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0'); };
function moneyEntry(k, pid) {
  const ms = cur.money.months;
  if (!ms[k]) ms[k] = {};
  if (!ms[k][pid]) {
    const prev = Object.keys(ms).filter(x => x < k && ms[x][pid]).sort().pop();
    ms[k][pid] = prev ? { income: ms[prev][pid].income, items: ms[prev][pid].items.map(i => Object.assign({}, i, { id: uid() })) }
      : { income: 0, items: MONEY_DEFAULTS.map(n => ({ id: uid(), name: n, amount: 0, pct: n === 'Taxes' })) };
  }
  return ms[k][pid];
}
function moneyCalc(e) {
  const spent = e.items.reduce((s, i) => s + (i.pct ? e.income * i.amount / 100 : i.amount), 0);
  return { spent, left: e.income - spent };
}
function moneyItemForm(e, it) {
  formModal(t(it ? 'Edit expense' : 'Add expense'), [
    { name: 'name', label: 'Name', maxlength: 40, value: it ? it.name : '' },
    { name: 'amount', label: 'Amount per month', value: it ? String(it.amount) : '' },
    { name: 'pct', label: 'Type', value: it && it.pct ? '1' : '0', options: [['0', '€'], ['1', t('% of income')]] },
    { name: 'due', label: FIELD_DUE, maxlength: 30, placeholder: dueHint(), value: it ? showDue(it) : '' }
  ], 'Save', v => {
    const pd = parseDue(v.due);
    if (!pd.ok) return t(DUE_ERR);
    const a = num(v.amount);
    if (!v.name) return t('Name is required.');
    if (a === null) return t('Enter a valid amount.');
    if (v.pct === '1' && a > 100) return t('Percent cannot be above 100.');
    const rec = { name: v.name, amount: a, pct: v.pct === '1', due: pd.val };
    if (it) Object.assign(it, rec); else e.items.push(Object.assign({ id: uid() }, rec));
    save(); render();
  });
}
function viewMoney() {
  const M = cur.money;
  const k = mui.month || (mui.month = dayKey().slice(0, 7));
  if (!M.people.some(p => p.id === mui.pid) && mui.pid !== 'family') mui.pid = M.people[0].id;
  const nav = h('div', { class: 'row' }, btnEl('◀', () => { mui.month = moveMonth(k, -1); render(); }, 'small'),
    h('b', { class: 'center' }, new Date(k + '-01T12:00').toLocaleDateString(lang(), { year: 'numeric', month: 'long' })),
    btnEl('▶', () => { mui.month = moveMonth(k, 1); render(); }, 'small'));
  const tabs = h('div', { class: 'daytabs' }, M.people.map(p => btnEl(p.name, () => { mui.pid = p.id; render(); }, 'small' + (mui.pid === p.id ? ' today' : ''))),
    M.people.length > 1 && btnEl('👪 ' + t('Family'), () => { mui.pid = 'family'; render(); }, 'small' + (mui.pid === 'family' ? ' today' : '')),
    M.people.length < 6 && btnEl('+', () => formModal(t('Add person'), [{ name: 'name', label: 'Name', maxlength: 20 }], 'Save', v => {
      if (!v.name) return t('Name is required.');
      const p = { id: uid(), name: v.name }; M.people.push(p); mui.pid = p.id; save(); render();
    }), 'small'));
  let body;
  if (mui.pid === 'family') {
    let inc = 0, sp = 0;
    const rows = M.people.map(p => { const e = moneyEntry(k, p.id), c = moneyCalc(e); inc += e.income; sp += c.spent;
      return h('div', { class: 'row-item' }, h('span', { class: 'main' }, p.name), h('span', {}, `${eur(e.income)} − ${eur(c.spent)} = `), h('b', { class: c.left < 0 ? 'neg-text' : '' }, eur(c.left))); });
    body = h('div', { class: 'card' }, h('h2', {}, '👪 ' + t('Family')), rows,
      h('hr'), h('div', {}, `${t('Income')}: ${eur(inc)}`), h('div', {}, `${t('Expenses')}: ${eur(sp)}`),
      h('div', { class: 'big-text' }, `${t('Left per month')}: ${eur(inc - sp)}`));
  } else {
    const p = M.people.find(x => x.id === mui.pid), e = moneyEntry(k, p.id), c = moneyCalc(e);
    const inc = h('input', { type: 'text', inputmode: 'decimal', value: e.income, onchange: ev => {
      const n = num(ev.target.value); if (n === null) { toast(t('Enter a valid amount.')); ev.target.value = e.income; return; } e.income = n; save(); render(); } });
    body = h('div', {},
      h('div', { class: 'card' }, h('label', {}, t('Income per month') + ' (€)', inc)),
      h('div', { class: 'card' }, h('h2', {}, t('Expenses')),
        e.items.length ? e.items.map(i => {
          const cost = i.pct ? e.income * i.amount / 100 : i.amount;
          return row(i.name + (i.pct ? ` (${i.amount} %)` : '') + (i.due ? `  ${isLate({ due: i.due }) ? '⚠ ' : '⏰ '}${showDue(i)}` : ''), eur(cost) + (e.income > 0 ? `  ·  ${Math.round(cost / e.income * 100)} %` : ''),
            () => moneyItemForm(e, i), () => { e.items = e.items.filter(x => x.id !== i.id); save(); render(); }, () => moneyItemForm(e, i));
        }) : h('p', { class: 'muted' }, t('No expenses yet.')),
        btnEl('+ ' + t('Add expense'), () => moneyItemForm(e, null), 'small')),
      h('div', { class: 'card hero' }, h('div', {}, `${t('Expenses')}: ${eur(c.spent)}`),
        h('div', { class: 'big-text' }, `${t('Left per month')}: ${eur(c.left)}`)),
      M.people.length > 1 && btnEl(t('Remove person'), () => confirmBox(t('Remove this person and their data?'), () => {
        M.people = M.people.filter(x => x.id !== p.id); Object.values(M.months).forEach(m => delete m[p.id]); mui.pid = M.people[0].id; save(); render();
      }), 'wide neg'),
      btnEl(t('Rename'), () => formModal(t('Rename'), [{ name: 'name', label: 'Name', maxlength: 20, value: p.name }], 'Save', v => { if (!v.name) return t('Name is required.'); p.name = v.name; save(); render(); }), 'wide ghost'));
  }
  return screen('💶 ' + t('Payments'), 'home', nav, tabs, body);
}

// ---------- goals (24-11-2026): short / long term, optional target date, progress ----------
function goalForm(g) {
  formModal(t(g ? 'Edit goal' : 'Add goal'), [
    { name: 'text', label: 'Goal', maxlength: 100, value: g ? g.text : '' },
    { name: 'term', label: 'Type', value: g ? g.term : 'short', options: [['short', t('Short term')], ['long', t('Long term')]] },
    { name: 'due', label: FIELD_DUE, maxlength: 30, placeholder: dueHint(), value: g ? showDue(g) : '' },
    { name: 'note', label: 'Note (optional)', maxlength: 200, value: g ? g.note : '' }
  ], 'Save', v => {
    if (!v.text) return t('Name is required.');
    const p = parseDue(v.due);
    if (!p.ok) return t(DUE_ERR);
    const rec = { text: v.text, term: v.term === 'long' ? 'long' : 'short', due: p.val, note: v.note };
    if (g) Object.assign(g, rec); else cur.goals.push(Object.assign({ id: uid(), progress: 0, done: false, created: Date.now() }, rec));
    save(); render();
  });
}
function viewGoals() {
  const tk = dayKey();
  const card = g => {
    const left = dueDays(g.due);
    const bar = h('input', { type: 'range', min: 0, max: 100, step: 5, value: g.progress, disabled: g.done, onchange: e => {
      g.progress = Number(e.target.value); if (g.progress === 100) g.done = true; save(); render(); } });
    return h('div', { class: 'card' + (g.done ? ' done' : '') },
      h('div', { class: 'row-item' }, h('b', { class: 'main' }, (g.done ? '🏆 ' : '🎯 ') + g.text),
        h('button', { class: 'btn x edit', onclick: () => goalForm(g) }, '✎'),
        h('button', { class: 'btn x', onclick: () => confirmBox(t('Remove this?'), () => { cur.goals = cur.goals.filter(x => x.id !== g.id); save(); render(); }) }, '✕')),
      g.note && h('p', { class: 'muted' }, g.note),
      g.due && h('p', { class: 'muted small' }, `${showDue(g)} · ` + (g.done ? '' : left < 0 ? '⚠ ' + t('overdue') : left === 0 ? t('today') : `${left} ${t('days left')}`)),
      h('div', { class: 'row' }, bar, h('span', {}, g.progress + ' %')),
      btnEl(g.done ? t('Reopen') : '✔ ' + t('Done'), () => { g.done = !g.done; if (g.done) g.progress = 100; else if (g.progress === 100) g.progress = 90; save(); render(); }, 'small' + (g.done ? '' : ' pos')));
  };
  const sec = (term, title) => {
    const list = cur.goals.filter(g => g.term === term).sort((a, b) => (Number(a.done) - Number(b.done)) || dueSort(a, b));
    return [h('h2', { class: 'sec' }, title), list.length ? list.map(card) : h('p', { class: 'muted' }, t('No goals yet.'))];
  };
  return screen('🎯 ' + t('Goals'), 'home', sec('short', t('Short term')), sec('long', t('Long term')), btnEl('+ ' + t('Add goal'), () => goalForm(null), 'primary wide'));
}

// ---------- routine: a different routine for each weekday (20-11-2026) ----------
const dayName = i => new Date(2024, 0, 1 + i).toLocaleDateString(lang(), { weekday: 'short' });   // 2024-01-01 is a Monday
const itemsFor = day => cur.routine.items.filter(i => (i.days || ALL_DAYS).includes(day));
const byTime = (a, b) => (a.time || '99:99') < (b.time || '99:99') ? -1 : (a.time || '99:99') > (b.time || '99:99') ? 1 : 0;
function routineStats() {
  const R = cur.routine, today = itemsFor(weekday()), rec = R.done[dayKey()];
  const ids = rec ? rec.ids : [];
  const doneToday = today.filter(i => ids.includes(i.id)).length;
  const full = today.length > 0 && doneToday === today.length;
  let streak = full ? 1 : 0;
  const d = new Date(); d.setDate(d.getDate() - 1);
  for (let i = 0; i < 400; i++, d.setDate(d.getDate() - 1)) {
    const r = R.done[dayKey(d)];
    if (!r || !r.total) { if (itemsFor(weekday(d)).length === 0) continue; break; }   // days without steps do not break a streak
    if (r.ids.length < r.total) break;
    streak++;
  }
  return { doneToday, total: today.length, full, streak };
}
function routineForm(item, day) {
  const text = h('input', { type: 'text', maxlength: 60, value: item ? item.text : '' });
  const time = h('input', { type: 'text', maxlength: 8, placeholder: timePlaceholder(), value: item ? fmtTime(item.time) : '' });
  const err = h('p', { class: 'err' });
  const sel = new Set(item ? item.days : [day]);
  const boxes = ALL_DAYS.map(i => h('input', { type: 'checkbox', checked: sel.has(i), onchange: e => { e.target.checked ? sel.add(i) : sel.delete(i); } }));
  const setDays = list => { sel.clear(); list.forEach(i => sel.add(i)); boxes.forEach((b, i) => { b.checked = sel.has(i); }); };
  const days = h('div', { class: 'daypick' }, ALL_DAYS.map(i => h('label', { class: 'daychk' }, boxes[i], h('span', {}, dayName(i)))));
  modal(t(item ? 'Edit routine step' : 'Add routine step'),
    h('form', { onsubmit: e => {
      e.preventDefault();
      if (!text.value.trim()) { err.textContent = t('Name is required.'); return; }
      if (!sel.size) { err.textContent = t('Pick at least one day.'); return; }
      const d = [...sel].sort(), tv = parseTime(time.value);
      if (tv === null) { err.textContent = t('Time not understood.') + ' ' + timePlaceholder(); return; }
      if (item) { item.text = text.value.trim(); item.time = tv; item.days = d; }
      else cur.routine.items.push({ id: uid(), text: text.value.trim(), time: tv, days: d });
      save(); closeModal(); render();
    } }, h('label', {}, t('Step'), text), h('label', {}, t('Time (optional)'), time),
      h('label', {}, t('Days')), days,
      h('div', { class: 'row' }, btnEl(t('Every day'), () => setDays(ALL_DAYS), 'small'), btnEl(t('Weekdays'), () => setDays([0, 1, 2, 3, 4]), 'small'), btnEl(t('Weekend'), () => setDays([5, 6]), 'small')),
      err, h('button', { class: 'btn primary wide', type: 'submit' }, t('Save'))));
  setTimeout(() => { try { text.focus(); } catch {} }, 40);
}
function alertBtn() {
  const R = cur.routine, modes = [['popup', '🪟', 'Pop-up'], ['notify', '🔔', 'Notification'], ['off', '🔕', 'Off']];
  const m = modes.find(x => x[0] === R.alert) || modes[0];
  return btnEl(`${m[1]} ${t('Alert when a step is due')}: ${t(m[2])}`, () => { R.alert = modes[(modes.indexOf(m) + 1) % 3][0]; save(); render(); }, 'small wide');
}
function viewRoutine() {
  const R = cur.routine, tk = dayKey(), tdy = weekday();
  const day = ctx.day != null ? ctx.day : tdy;
  const st = routineStats();
  const doneIds = R.done[tk] ? R.done[tk].ids : [];
  const toggle = id => {
    const rec = R.done[tk] || { ids: [] };
    rec.ids = rec.ids.includes(id) ? rec.ids.filter(x => x !== id) : [...rec.ids, id];
    rec.total = itemsFor(tdy).length;
    R.done[tk] = rec;
    Object.keys(R.done).sort().slice(0, -400).forEach(k => delete R.done[k]);
    save(); render();
  };
  const items = itemsFor(day).sort(byTime);
  const isToday = day === tdy;
  return screen(t('Routine'), 'home',
    h('div', { class: 'card' }, h('b', {}, `${st.doneToday}/${st.total} ${t('today')}`), ' · ', `${t('Streak')}: ${st.streak} ${t('days')}`,
      st.full && h('div', {}, '🎉 ' + t('All done today!'))),
    alertBtn(),
    h('div', { class: 'daytabs' }, ALL_DAYS.map(i => h('button', { class: 'btn small' + (i === day ? ' primary' : '') + (i === tdy ? ' today' : ''),
      onclick: () => go('routine', { day: i }) }, dayName(i)))),
    isToday ? null : h('p', { class: 'muted small' }, t('Only today\'s steps can be ticked.')),
    items.length ? items.map(i => row((isToday ? (doneIds.includes(i.id) ? '☑ ' : '☐ ') : '• ') + i.text, fmtTime(i.time) || '',
      () => (isToday ? toggle(i.id) : toast(t('Only today\'s steps can be ticked.'))),
      () => confirmBox(t('Remove this?'), () => { R.items = R.items.filter(x => x.id !== i.id); save(); render(); }, 'Delete', true),
      () => routineForm(i, day))) : h('p', { class: 'muted' }, t('No routine steps yet.')),
    btnEl('+ ' + t('Add routine step'), () => routineForm(null, day), 'primary wide'));
}

// ---------- habits (21-11-2026, extended 02-12-2026) ----------
// train = daily check-in with a streak + ice streaks (up to 2, one is earned every 7 check-ins in a row, one is used up automatically for a missed day).
// quit = time since the last slip (exact to the second, shown as weeks/days/hours/minutes/seconds), start can be set, "About to slip" gives something else to do.
const daysBetween = (a, b) => { const p = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); }; return Math.round((p(b) - p(a)) / 864e5); };
const shiftDay = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return dayKey(d); };
const nextDay = k => { const [y, m, d] = k.split('-').map(Number); return dayKey(new Date(y, m - 1, d + 1)); };
const UNITS = [['weeks', 6048e5], ['days', 864e5], ['hours', 36e5], ['minutes', 6e4], ['seconds', 1e3]];
const unitOf = () => UNITS.find(u => u[0] === cur.settings.habitUnit) || UNITS[1];
const fmtSpan = ms => { const [n, f] = unitOf(); return Math.floor(Math.max(0, ms) / f).toLocaleString(lang()) + ' ' + t(n); };
const localIso = ms => { const d = new Date(ms); return dayKey(d) + 'T' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const DISTRACT = ['Drink a big glass of water.', 'Do 15 squats or push-ups.', 'Go for a 10 minute walk outside.', 'Text or call a friend you like.', 'Tidy up one small corner of your room.',
  'Take 10 slow deep breaths.', 'Wash your face and hands.', 'Put on a song you love and dance to it.', 'Write 3 things you are grateful for.', 'Stretch your whole body for 5 minutes.',
  'Open a window and get some fresh air.', 'Draw or doodle something for 5 minutes.', 'Read two pages of a book.', 'Make a cup of tea.', 'Water a plant or look after something alive.',
  'Plan something fun for the weekend.', 'Do a 5 minute meditation.', 'Learn 5 words of a new language.', 'Take a short shower.', 'Write down what you want to do tomorrow.',
  'Play a quick round of a puzzle or game.', 'Sort your phone photos or apps for 5 minutes.', 'Fold some laundry.', 'Tell someone something nice about them.'];
const covered = (x, k) => !!x.log[k] || !!x.frozen[k];
// use up ice for missed days (only when the streak was alive the day before)
function trainTick(x) {
  const y = shiftDay(-1);
  if (!x.checked) { x.checked = y; return; }
  let guard = 0;
  while (x.checked < y && guard++ < 800) {
    const d = nextDay(x.checked);
    if (!x.log[d]) {
      if (covered(x, x.checked) && x.ice > 0) { x.ice--; x.frozen[d] = 1; } else x.sinceIce = 0;
    }
    x.checked = d;
  }
}
function trainStats(x) {
  const tk = dayKey();
  let n = 0, i = x.log[tk] ? 0 : -1, guard = 0;
  for (;guard++ < 4000; i--) { const k = shiftDay(i); if (x.log[k]) n++; else if (!x.frozen[k]) break; }
  return { streak: n, best: Math.max(x.best || 0, n), today: !!x.log[tk] };
}
function trainToggle(x) {
  const tk = dayKey();
  if (x.log[tk]) {
    delete x.log[tk];
    x.sinceIce = Math.max(0, (x.sinceIce || 0) - 1);
    if (x.iceDay === tk) { x.ice = Math.max(0, x.ice - 1); x.sinceIce = 6; x.iceDay = ''; }
  } else {
    x.log[tk] = 1;
    x.sinceIce = covered(x, shiftDay(-1)) ? (x.sinceIce || 0) + 1 : 1;
    if (x.sinceIce >= 7) { if (x.ice < 2) { x.ice++; x.iceDay = tk; } x.sinceIce = 0; }
  }
  x.best = Math.max(x.best || 0, trainStats(x).streak);
  [x.log, x.frozen].forEach(o => Object.keys(o).sort().slice(0, -400).forEach(k => delete o[k]));
  save(); render();
}
function quitMs(x) { return Date.now() - x.since; }
// positive habit that was started earlier: every day from the start until yesterday counts as done (existing days are never removed)
function trainBackfill(x, ts) {
  const first = dayKey(new Date(ts)), y = shiftDay(-1);
  let n = 0, d = first;
  for (let g = 0; d <= y && g < 800; g++, d = nextDay(d)) { if (!x.log[d]) x.log[d] = 1; n++; }
  if (n) { x.checked = y; x.ice = Math.min(2, Math.floor(n / 7)); x.sinceIce = n % 7; x.best = Math.max(x.best || 0, trainStats(x).streak); }
}
function habitForm() {
  formModal(t('Add habit'), [
    { name: 'name', label: 'Habit', maxlength: 60 },
    { name: 'kind', label: 'Type', value: 'train', options: [['train', t('Train a positive habit')], ['quit', t('Quit a negative habit')]] },
    { name: 'start', label: 'When did you start / stop? (optional)', type: 'datetime-local' }
  ], 'Save', v => {
    if (!v.name) return t('Name is required.');
    const x = { id: uid(), name: v.name, kind: v.kind === 'quit' ? 'quit' : 'train', best: 0 };
    let ts = Date.now();
    if (v.start) { ts = new Date(v.start).getTime(); if (!(ts <= Date.now() + 60000)) return t('The start cannot be in the future.'); }
    if (x.kind === 'quit') Object.assign(x, { since: ts, bestMs: 0, saves: 0 });
    else { Object.assign(x, { since: ts, log: {}, frozen: {}, ice: 0, sinceIce: 0, iceDay: '', checked: shiftDay(-1) }); trainBackfill(x, ts); }
    cur.habits.push(x); save(); render();
  });
}
function setStartForm(x) {
  formModal(t('Set start'), [{ name: 'start', label: x.kind === 'quit' ? 'When did you stop?' : 'When did you start? (days until yesterday count as done)', type: 'datetime-local', value: localIso(x.since) }], 'Save', v => {
    const ts = new Date(v.start).getTime();
    if (!v.start || isNaN(ts)) return t('Name is required.');
    if (ts > Date.now() + 60000) return t('The start cannot be in the future.');
    x.since = ts; if (x.kind !== 'quit') trainBackfill(x, ts); save(); render();
  });
}
// gives something else to do, does not touch the counter and does not mention the habit
function slipHelp(x, prev) {
  const pool = DISTRACT.map(s => t(s)).concat(cur.slipTexts.map(s => s.text));   // 03-12-2026 own texts join the rotation
  let i; do { i = Math.floor(Math.random() * pool.length); } while (pool.length > 1 && i === prev);
  modal('🛟 ' + t('Do this instead'), h('p', { class: 'big-text' }, pool[i]),
    h('div', { class: 'grid2' }, btnEl(t('Another one'), () => { closeModal(); slipHelp(x, i); }, 'small'),
      btnEl('✔ ' + t('Done, I am good'), () => { x.saves = (x.saves || 0) + 1; save(); closeModal(); render(); }, 'small pos')));
}
function slipTextsModal() {
  const box = h('div', {});
  const draw = () => {
    box.replaceChildren(...(cur.slipTexts.length ? cur.slipTexts.map(s => h('div', { class: 'row-item' }, h('span', { class: 'main' }, s.text),
      h('button', { class: 'btn x', onclick: () => { cur.slipTexts = cur.slipTexts.filter(y => y.id !== s.id); save(); draw(); } }, '✕'))) : [h('p', { class: 'muted' }, t('Nothing yet.'))]));
  };
  const inp = h('input', { type: 'text', maxlength: 120, placeholder: t('Something else to do…') });
  const add = () => { const v = inp.value.trim(); if (!v) return; if (cur.slipTexts.length >= 100) return toast(t('You can keep up to 100 entries.')); cur.slipTexts.push({ id: uid(), text: v }); save(); inp.value = ''; draw(); };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
  draw();
  modal('🛟 ' + t('My texts for "About to slip"'), h('p', { class: 'muted small' }, t('These join the built-in ideas. Do not mention the habit in them.')), box, h('div', { class: 'row' }, inp, btnEl('+', add, 'small primary')));
}
function viewHabits() {
  cur.habits.forEach(x => { if (x.kind !== 'quit') trainTick(x); }); save();
  const card = x => {
    const rm = h('button', { class: 'btn x', onclick: () => confirmBox(t('Remove this?'), () => { cur.habits = cur.habits.filter(y => y.id !== x.id); save(); render(); }) }, '✕');
    if (x.kind === 'quit') {
      const ms = quitMs(x), best = Math.max(x.bestMs || 0, ms);
      return h('div', { class: 'card' }, h('div', { class: 'row-item' }, h('b', {}, '🚫 ' + x.name), rm),
        h('div', { class: 'big-text' }, h('span', { 'data-since': x.since }, fmtSpan(ms)), ' ' + t('clean')),
        h('p', { class: 'muted' }, `${t('Best')}: ${fmtSpan(best)}` + (x.saves ? `  ·  🛟 ${x.saves}` : '')),
        h('div', { class: 'row wrap' },
          btnEl('🛟 ' + t('About to slip'), () => slipHelp(x, -1), 'small pos'),
          btnEl(t('Set start'), () => setStartForm(x), 'small'),
          btnEl(t('Slipped'), () => confirmBox(t('Restart the counter for this habit?'), () => { x.bestMs = best; x.since = Date.now(); save(); render(); }, t('Slipped')), 'small danger')));
    }
    const s = trainStats(x);
    const dots = [6, 5, 4, 3, 2, 1, 0].map(i => h('span', { title: shiftDay(-i) }, x.log[shiftDay(-i)] ? '●' : x.frozen[shiftDay(-i)] ? '❄' : '○'));
    return h('div', { class: 'card' }, h('div', { class: 'row-item' }, h('b', {}, '🌱 ' + x.name), rm),
      h('div', { class: 'big-text' }, `🔥 ${s.streak} ${t('days')}`), h('p', { class: 'muted' }, `${t('Best')}: ${s.best} ${t('days')}  `, ...dots),
      h('p', { class: 'muted' }, `${t('Running for')}: `, h('span', { 'data-since': x.since }, fmtSpan(Date.now() - x.since))),
      h('p', { class: 'muted', title: t('Ice streaks') }, `${t('Ice streaks')}: ` + '❄'.repeat(x.ice) + '·'.repeat(2 - x.ice) + (x.ice < 2 ? `  (${x.sinceIce || 0}/7)` : '')),
      h('div', { class: 'row wrap' }, btnEl(s.today ? '✔ ' + t('Done today') : t('Mark as done today'), () => trainToggle(x), 'small ' + (s.today ? '' : 'pos')), btnEl(t('Set start'), () => setStartForm(x), 'small')));
  };
  const unitBtn = btnEl(t('Show time in') + ': ' + t(unitOf()[0]), () => { cur.settings.habitUnit = UNITS[(UNITS.indexOf(unitOf()) + 1) % UNITS.length][0]; save(); render(); }, 'small');
  return screen(t('Habits'), 'home', unitBtn,
    cur.habits.length ? cur.habits.map(card) : h('p', { class: 'muted' }, t('No habits yet.')),
    btnEl('+ ' + t('Add habit'), habitForm, 'primary wide'),
    btnEl('🛟 ' + t('My texts for "About to slip"'), slipTextsModal, 'wide ghost'));
}
// live counter: only the numbers of quit habits are refreshed every second
setInterval(() => {
  if (typeof view === 'undefined' || view !== 'habits' || !cur) return;
  document.querySelectorAll('[data-since]').forEach(e => { e.textContent = fmtSpan(Date.now() - Number(e.dataset.since)); });
}, 1000);

// ---------- todos ----------
// 23-11-2026 todos: exact due time, endless sub-tasks, priority button I-X (01-12-2026), sort
// item = { id, text, due 'YYYY-MM-DD' | 'YYYY-MM-DDTHH:MM', done, prio 0-3, created, subs: [item] }
const PRIO = ['·', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'].map((r, i) => [r, i ? 'Priority ' + r : 'No priority']);
const SORTS = [['prio', 'Priority'], ['created', 'Created'], ['due', 'Due date']];
const nowKey = () => { const d = new Date(); return dayKey(d) + 'T' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
// 03-12-2026 time format: settings.time12 = false -> 00:00-23:59, true -> 12:00 AM - 11:59 PM. times are always stored as 'HH:MM' (24h)
const is12 = () => !!(cur && cur.settings && cur.settings.time12);
function fmtTime(hhmm) {
  if (!hhmm || !/^\d\d:\d\d$/.test(hhmm)) return hhmm || '';
  if (!is12()) return hhmm;
  const hh = Number(hhmm.slice(0, 2));
  return `${hh % 12 || 12}:${hhmm.slice(3)} ${hh < 12 ? 'AM' : 'PM'}`;
}
// accepts 14:30, 1430-less forms are not guessed. also 2pm, 2:30 pm, 2:30PM. returns 'HH:MM', '' for empty, null for invalid
function parseTime(s) {
  s = (s || '').trim(); if (!s) return '';
  const m = s.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i);
  if (!m) return null;
  let hh = Number(m[1]); const mm = Number(m[2] || 0), ap = (m[3] || '').toLowerCase();
  if (mm > 59) return null;
  if (ap) { if (hh < 1 || hh > 12) return null; hh = hh % 12 + (ap === 'pm' ? 12 : 0); }
  else if (hh > 23 || (!m[2] && hh > 23)) return null;
  return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
}
const timePlaceholder = () => (is12() ? '2:30 PM' : '14:30');
// 03-12-2026 due date: dd.mm.yyyy --:--, everything optional. stored as 'YYYY' | 'YYYY-MM' | 'YYYY-MM-DD' | 'YYYY-MM-DDTHH:MM'
// time only = today at that time. day.month = this year.
function parseDue(text) {
  text = (text || '').trim(); if (!text) return { ok: true, val: '' };
  const tm = text.match(/(\d{1,2}:\d{2}\s*(?:am|pm)?|\d{1,2}\s*(?:am|pm))\s*$/i);
  let time = '', rest = text;
  if (tm) { time = parseTime(tm[1]); if (time === null) return { ok: false }; rest = text.slice(0, tm.index).trim(); }
  let y, mo, d, m;
  if (!rest) { if (!time) return { ok: false }; return { ok: true, val: dayKey() + 'T' + time }; }
  if ((m = rest.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/))) { d = +m[1]; mo = +m[2]; y = +m[3]; }
  else if ((m = rest.match(/^(\d{1,2})\.(\d{4})$/))) { mo = +m[1]; y = +m[2]; }
  else if ((m = rest.match(/^(\d{4})$/))) { y = +m[1]; }
  else if ((m = rest.match(/^(\d{1,2})\.(\d{1,2})\.?$/))) { d = +m[1]; mo = +m[2]; y = new Date().getFullYear(); }
  else return { ok: false };
  if (y < 1970 || y > 2200) return { ok: false };
  if (mo !== undefined && (mo < 1 || mo > 12)) return { ok: false };
  if (d !== undefined && (d < 1 || d > new Date(y, mo, 0).getDate())) return { ok: false };
  if (time && d === undefined) return { ok: false };            // a time needs a day
  const p = n => String(n).padStart(2, '0');
  let val = String(y); if (mo !== undefined) val += '-' + p(mo); if (d !== undefined) val += '-' + p(d); if (time) val += 'T' + time;
  return { ok: true, val };
}
// end of the period the due value names: a year is due at the end of the year, a day without time at 23:59
function dueEnd(due) {
  if (!due) return '';
  const [dp, tp] = due.split('T'), [y, mo, d] = dp.split('-');
  const month = mo || '12', day = d || String(new Date(+y, +month, 0).getDate()).padStart(2, '0');
  return `${y}-${month}-${day}T${tp || '23:59'}`;
}
const isLate = x => !x.done && x.due && dueEnd(x.due) < nowKey();
function showDue(x) {
  if (!x.due) return '';
  const [dp, tp] = x.due.split('T'), [y, mo, d] = dp.split('-');
  return [d, mo, y].filter(Boolean).join('.') + (tp ? ' ' + fmtTime(tp) : '');
}
const FIELD_DUE = 'Due date (optional): dd.mm.yyyy --:--';
// 05-12-2026 the same optional / partial due date is used by todos, goals, ideas and expenses
const dueHint = () => `${t('e.g.')} 24.12.2027 ${timePlaceholder()} · 12.2027 · 2027 · ${timePlaceholder()}`;
const DUE_ERR = 'Date not understood. Use dd.mm.yyyy and/or a time. Parts can be left out.';
const dueSort = (a, b) => { const x = a.due ? dueEnd(a.due) : '9999', y = b.due ? dueEnd(b.due) : '9999'; return x < y ? -1 : x > y ? 1 : 0; };
// days from today to the end of the period a due value names (null without due)
const dueDays = due => (due ? daysBetween(dayKey(), dueEnd(due).slice(0, 10)) : null);
function todoForm(x, arr) {
  arr = arr || cur.todos;
  formModal(t(x ? 'Edit ToDo' : arr === cur.todos ? 'Add ToDo' : 'Add sub-task'), [
    { name: 'text', label: 'ToDo', maxlength: 100, value: x ? x.text : '' },
    { name: 'due', label: FIELD_DUE, maxlength: 30, placeholder: dueHint(), value: x ? showDue(x) : '' }
  ], 'Save', v => {
    if (!v.text) return t('Name is required.');
    const p = parseDue(v.due);
    if (!p.ok) return t('Date not understood. Use dd.mm.yyyy and/or a time. Parts can be left out.');
    if (x) { x.text = v.text; x.due = p.val; } else arr.push({ id: uid(), text: v.text, due: p.val, done: false, prio: 0, created: Date.now(), subs: [] });
    save(); render();
  });
}
function todoSort(list) {
  const m = cur.settings.todoSort || 'prio';
  const dd = x => x.due ? dueEnd(x.due) : '9999';
  return [...list].sort((a, b) => (Number(a.done) - Number(b.done)) || (
    m === 'prio' ? (b.prio || 0) - (a.prio || 0) || (dd(a) < dd(b) ? -1 : dd(a) > dd(b) ? 1 : 0)
      : m === 'created' ? (b.created || 0) - (a.created || 0)
        : (dd(a) < dd(b) ? -1 : dd(a) > dd(b) ? 1 : 0) || (b.prio || 0) - (a.prio || 0)));
}
const subCount = x => (x.subs || []).reduce((c, s) => { const n = subCount(s); return [c[0] + n[0] + (s.done ? 1 : 0), c[1] + n[1] + 1]; }, [0, 0]);
const stripDone = list => { const keep = list.filter(x => !x.done); keep.forEach(x => { x.subs = stripDone(x.subs || []); }); return keep; };
// 03-12-2026 sub-tasks live on their own level: the row has a button with the count, it opens that task's sub-tasks (as deep as you like)
let todoPath = [];
function todoLevel() {
  let list = cur.todos; const nodes = [];
  for (const id of todoPath) { const n = list.find(x => x.id === id); if (!n) { todoPath = []; return { list: cur.todos, nodes: [] }; } nodes.push(n); list = n.subs; }
  return { list, nodes };
}
function todoNode(x, arr) {
  const rm = () => { arr.splice(arr.indexOf(x), 1); save(); render(); };
  const [d, n] = subCount(x);
  return h('div', { class: 'row-item' + (x.done ? ' done' : '') },
    h('button', { class: 'btn main', onclick: () => { x.done = !x.done; save(); render(); } },
      h('span', {}, (x.done ? '☑ ' : '☐ ') + x.text + (n ? `  (${d}/${n})` : '')),
      h('span', { class: 'muted' }, (isLate(x) ? '⚠ ' : '') + showDue(x))),
    h('button', { class: 'btn x edit prio', title: t(PRIO[x.prio || 0][1]), onclick: () => { x.prio = ((x.prio || 0) + 1) % PRIO.length; save(); render(); } }, PRIO[x.prio || 0][0]),
    h('button', { class: 'btn x edit subs', title: t('Sub-tasks'), onclick: () => { todoPath.push(x.id); render(); } }, `📂 ${(x.subs || []).length}`),
    h('button', { class: 'btn x edit', onclick: () => todoForm(x, arr) }, '✎'),
    h('button', { class: 'btn x', onclick: () => (n ? confirmBox(t('Remove this and its sub-tasks?'), rm) : rm()) }, '✕'));
}
function viewTodos() {
  const m = cur.settings.todoSort || 'prio';
  const { list: level, nodes } = todoLevel();
  const sortBtn = btnEl(t('Sort') + ': ' + t(SORTS.find(s => s[0] === m)[1]), () => {
    cur.settings.todoSort = SORTS[(SORTS.findIndex(s => s[0] === m) + 1) % SORTS.length][0]; save(); render();
  }, 'small');
  const crumbs = nodes.length && h('div', { class: 'row wrap crumbs' },
    btnEl('⬆ ' + t('Up'), () => { todoPath.pop(); render(); }, 'small'),
    btnEl(t("ToDo's"), () => { todoPath = []; render(); }, 'small ghost'),
    ...nodes.map((n, i) => btnEl('› ' + n.text, () => { todoPath = todoPath.slice(0, i + 1); render(); }, 'small ghost')));
  const list = todoSort(level);
  return screen(nodes.length ? '📂 ' + nodes[nodes.length - 1].text : t("ToDo's"), 'home',
    crumbs, sortBtn,
    list.length ? list.map(x => todoNode(x, level)) : h('p', { class: 'muted' }, nodes.length ? t('No sub-tasks yet.') : t('No ToDo\'s yet.')),
    btnEl('+ ' + t(nodes.length ? 'Add sub-task' : 'Add ToDo'), () => todoForm(null, level), 'primary wide'),
    btnEl(t('Clear finished'), () => { if (nodes.length) nodes[nodes.length - 1].subs = stripDone(level); else cur.todos = stripDone(cur.todos); save(); render(); }, 'wide'));
}

// ---------- hotkeys: 6 on the main menu + 24 in the hotkey section ----------
function findTask(ty, v) {
  const [gid, tid] = String(v).split('|');
  const g = (cur[ty] || []).find(x => x.id === gid);
  const k = g && g.tasks.find(x => x.id === tid);
  return k ? { g, k } : null;
}
function runHotkey(a) {
  const s = cur.settings;
  switch (a.k) {
    case 'task': {
      const g = cur[a.type].find(x => x.id === a.gid), k = g && g.tasks.find(x => x.id === a.tid), l = k && k.levels[a.li];
      if (!l) return toast(t('That task no longer exists.'));
      const d = a.type === 'pos' ? l.pts : -l.pts;
      applyDelta(d, k.name); render(); toast(`${k.name}: ${fmt(d)}`); break;
    }
    case 'go': if (a.v === 'pos' || a.v === 'neg') go('groups', { type: a.v }); else go(a.v); break;
    case 'undo': undo(); break;
    case 'redo': redo(); break;
    case 'med': startMeditation(); break;
    case 'volup': case 'voldown':
      s.volume = clampInt(s.volume + (a.k === 'volup' ? 10 : -10), 0, 100); save(); toast(`${t('Volume')}: ${s.volume}`); render(); break;
    case 'theme': s.theme = s.theme === 'dark' ? 'light' : 'dark'; save(); render(); break;
    case 'rall': case 'rnone':
      cur.reminders.forEach(r => { r.on = a.k === 'rall'; }); save(); toast(t(a.k === 'rall' ? 'All reminders on' : 'All reminders off')); render(); break;
  }
}
function hotkeySlot(i, edit) {
  const s = cur.hotkeys[i];
  if (!s) return h('button', { class: 'hk empty', onclick: () => hotkeyEditor(i) }, '+');
  const cls = 'hk' + (s.a.k === 'task' ? (s.a.type === 'pos' ? ' pos' : ' neg') : '');
  return h('button', { class: cls, style: gradStyle(s.grad), onclick: () => (edit ? hotkeyEditor(i) : runHotkey(s.a)) }, s.label);
}
function hotkeyEditor(i) {
  const old = cur.hotkeys[i], oa = old ? old.a : null;
  const opt = (v, l, val) => h('option', { value: v, selected: String(v) === String(val) }, l);
  const mk = (opts, val) => h('select', {}, opts.map(([v, l]) => opt(v, l, val)));
  const setOpts = (el, opts, val) => { el.replaceChildren(...opts.map(([v, l]) => opt(v, l, val))); if (val != null) el.value = String(val); };
  const kind = mk(HK_KINDS.map(([v, l]) => [v, t(l)]), oa ? oa.k : 'task');
  const label = h('input', { type: 'text', maxlength: 20, value: old ? old.label : '', placeholder: t('Button label') });
  const gf = gradField(old && old.grad);
  const sub = h('div', {});
  const err = h('p', { class: 'err' });
  const sel = {};
  const draw = () => {
    sub.replaceChildren();
    const k = kind.value;
    if (k === 'task') {
      sel.type = mk([['pos', t('Positive')], ['neg', t('Negative')]], oa && oa.type);
      sel.task = h('select', {}); sel.lv = h('select', {});
      const fillLv = li => {
        const f = findTask(sel.type.value, sel.task.value);
        setOpts(sel.lv, (f ? f.k.levels : []).map((l, j) => [j, `${t(l.label)} (${l.pts})`]), li);
      };
      const fillTasks = keep => {
        setOpts(sel.task, cur[sel.type.value].flatMap(g => g.tasks.map(x => [g.id + '|' + x.id, g.name + ' › ' + x.name])), keep);
        fillLv(oa && oa.k === 'task' && keep ? oa.li : null);
      };
      sel.type.addEventListener('change', () => fillTasks(null));
      sel.task.addEventListener('change', () => fillLv(null));
      fillTasks(oa && oa.k === 'task' ? oa.gid + '|' + oa.tid : null);
      sub.append(h('label', {}, t('Type'), sel.type), h('label', {}, t('Task'), sel.task), h('label', {}, t('Intensity'), sel.lv));
    } else if (k === 'go') {
      sel.go = mk(SCREENS.map(([v, l]) => [v, t(l)]), oa && oa.v);
      sub.append(h('label', {}, t('Screen'), sel.go));
    }
  };
  kind.addEventListener('change', draw);
  draw();
  const submit = () => {
    const k = kind.value;
    let a = { k }, auto = t(HK_KINDS.find(x => x[0] === k)[1]);
    if (k === 'task') {
      const f = findTask(sel.type.value, sel.task.value);
      if (!f) { err.textContent = t('No tasks yet.'); return; }
      a = { k, type: sel.type.value, gid: f.g.id, tid: f.k.id, li: Number(sel.lv.value) || 0 };
      auto = f.k.name;
    } else if (k === 'go') {
      a.v = sel.go.value; auto = t(SCREENS.find(x => x[0] === a.v)[1]);
    }
    const g = gf.get();
    if (g === null) { err.textContent = t('Use 2 to 8 colours like #RRGGBB -> #RRGGBB'); return; }
    cur.hotkeys[i] = Object.assign({ label: label.value.trim() || auto, a }, g.length ? { grad: g } : {});
    save(); closeModal(); render();
  };
  modal(t('Hotkey') + ' ' + (i + 1), h('label', {}, t('Button label'), label), h('label', {}, t('Action'), kind), sub, gf.el, err,
    btnEl(t('Save'), submit, 'primary wide'),
    old && btnEl(t('Clear slot'), () => { cur.hotkeys[i] = null; save(); closeModal(); render(); }, 'wide'));
}
function viewHotkeys() {
  const edit = !!ctx.edit;
  const slots = (a, b) => cur.hotkeys.slice(a, b).map((s, j) => hotkeySlot(a + j, edit));
  return screen('🔥 ' + t('Hotkeys'), 'home',
    btnEl(t(edit ? 'Done editing' : 'Edit hotkeys'), () => go('hotkeys', { edit: !edit }), 'wide' + (edit ? ' primary' : '')),
    h('p', { class: 'muted small' }, `${t('Main menu')} (${cur.menu.hkMain})`), h('div', { class: 'grid3 hkgrid' }, slots(0, cur.menu.hkMain)),
    h('p', { class: 'muted small' }, `${t('More')} (${cur.hotkeys.length - cur.menu.hkMain})`), h('div', { class: 'grid4 hkgrid' }, slots(cur.menu.hkMain, cur.hotkeys.length)),
    cur.hotkeys.length < HK_MAX ? h('div', { class: 'row wrap' }, btnEl('+ ' + t('Slot on main menu'), () => { hkAdd(true); save(); render(); }, 'ghost'), btnEl('+ ' + t('Slot in extra menu'), () => { hkAdd(false); save(); render(); }, 'ghost')) : null);
}


// ---------- recommended (local, no server) - 18-11-2026, more variety + positive text 20-11-2026 ----------
const HAPPY = [
  'Every small step counts. You are already doing better than you think.',
  'Progress, not perfection. One good action today is enough.',
  'You showed up. That is the hardest part.',
  'Tiny habits grow into big changes. Keep going.',
  'Be proud of how far you have come, not only how far you want to go.',
  'Today is a fresh page. Write something kind on it.',
  'You are allowed to rest and still be on track.',
  'Small wins add up. Collect one more today.',
  'You have more strength than you give yourself credit for.',
  'Good things are built slowly. You are building something good.',
  'Your future self is already thanking you.',
  'Mistakes are proof that you are trying. Try again.'
];
// c = category, used so one refresh never shows only one kind of tip
const TIPS = [
  { c: 'body', id: 'water', text: 'Drink a full glass of water right now.', when: u => true },
  { c: 'body', id: 'walk', text: 'Take a 10-minute walk outside or around the room.', when: u => true },
  { c: 'body', id: 'stretch', text: 'Stand up and stretch your shoulders and neck for 1 minute.', when: u => true },
  { c: 'body', id: 'fruit', text: 'Eat one piece of fruit or a handful of nuts instead of a processed snack.', when: u => true },
  { c: 'body', id: 'stairs', text: 'Take the stairs today, or do 20 squats while the kettle boils.', when: u => true },
  { c: 'body', id: 'posture', text: 'Check your posture: shoulders back, screen at eye level, feet flat.', when: u => true },
  { c: 'body', id: 'eyes', text: '20-20-20: every 20 minutes look at something 20 feet away for 20 seconds.', when: u => true },
  { c: 'body', id: 'sleep', text: 'Aim for a consistent bedtime tonight. Put screens away 30 min earlier.', when: u => true },
  { c: 'body', id: 'sun', text: 'Get 10 minutes of daylight before noon. It helps your sleep tonight.', when: u => true },
  { c: 'mind', id: 'breathe', text: 'Do 4 slow breaths: in 4s, hold 4s, out 6s.', when: u => true },
  { c: 'mind', id: 'gratitude', text: 'Write down 3 things you are grateful for today.', when: u => true },
  { c: 'mind', id: 'no_med', text: 'Try a short meditation session from the Meditation screen.', when: u => !(u.hist || []).some(h => /meditat/i.test(h.label)) },
  { c: 'mind', id: 'journal', text: 'Write 5 sentences about how today felt. No editing.', when: u => true },
  { c: 'mind', id: 'brain', text: 'Learn one new word, fact or shortcut and tell someone about it.', when: u => true },
  { c: 'mind', id: 'worry', text: 'Write your biggest worry down, then write the smallest next step for it.', when: u => true },
  { c: 'mind', id: 'music', text: 'Listen to one full song without doing anything else.', when: u => true },
  { c: 'mind', id: 'read', text: 'Read 10 pages of a book instead of scrolling.', when: u => true },
  { c: 'social', id: 'social', text: 'Send a short message to someone you care about.', when: u => true },
  { c: 'social', id: 'thanks', text: 'Thank someone for something, even something small.', when: u => true },
  { c: 'social', id: 'call', text: 'Call a friend or family member instead of texting.', when: u => true },
  { c: 'social', id: 'compliment', text: 'Give one honest compliment today.', when: u => true },
  { c: 'social', id: 'help', text: 'Ask someone how they are, then really listen to the answer.', when: u => true },
  { c: 'work', id: 'tidy', text: 'Tidy one small surface (desk, sink, or bag) for 5 minutes.', when: u => true },
  { c: 'work', id: 'frog', text: 'Do the task you are avoiding for just 5 minutes.', when: u => true },
  { c: 'work', id: 'plan', text: 'Write down your top 3 tasks for tomorrow before you stop today.', when: u => true },
  { c: 'work', id: 'pomo', text: 'Run one 25-minute focus block with your phone in another room.', when: u => true },
  { c: 'work', id: 'inbox', text: 'Clear 10 messages or emails, then stop.', when: u => true },
  { c: 'work', id: 'save', text: 'Check one subscription or expense you can cancel or reduce.', when: u => true },
  { c: 'fun', id: 'hobby', text: 'Spend 20 minutes on a hobby just because it is fun.', when: u => true },
  { c: 'fun', id: 'outside', text: 'Spend 15 minutes outside without your phone.', when: u => true },
  { c: 'fun', id: 'cook', text: 'Cook something simple from scratch tonight.', when: u => true },
  { c: 'fun', id: 'new', text: 'Try one small new thing today: a new route, recipe or song.', when: u => true },
  { c: 'fun', id: 'dance', text: 'Put on one song and move however you like.', when: u => true },
  { c: 'habit', id: 'neg_scroll', text: 'You have logged doomscrolling. Try a 25-min focused block instead.', when: u => (u.hist || []).some(h => /doom|scroll/i.test(h.label)) },
  { c: 'habit', id: 'neg_proc', text: 'Procrastination showed up recently. Pick the smallest next step and do only that.', when: u => (u.hist || []).some(h => /procrast/i.test(h.label)) },
  { c: 'habit', id: 'neg_junk', text: 'Junk food logged. Next meal, add one vegetable or fruit.', when: u => (u.hist || []).some(h => /junk|food/i.test(h.label)) },
  { c: 'habit', id: 'neg_screen', text: 'Late-night screen time logged. Charge your phone outside the bedroom tonight.', when: u => (u.hist || []).some(h => /late night|screen/i.test(h.label)) },
  { c: 'habit', id: 'low_score', text: 'Score is low. Start with one easy positive: water, short walk, or 5 min tidy.', when: u => u.score < 0 },
  { c: 'habit', id: 'high_score', text: 'Nice score. Protect it: keep one small daily win (water, stretch, or plan).', when: u => u.score >= 20 },
  { c: 'habit', id: 'pos_work', text: 'You work out sometimes. Schedule one light session this week.', when: u => (u.hist || []).some(h => /workout|exercise|walk/i.test(h.label)) }
];
const seedNum = str => { let x = 2166136261; for (const c of str) x = Math.imul(x ^ c.charCodeAt(0), 16777619); x ^= x >>> 16; x = Math.imul(x, 2246822507); x ^= x >>> 13; x = Math.imul(x, 3266489909); x ^= x >>> 16; return (x >>> 0) / 4294967296; };   // 04-12-2026 final mix so similar seeds spread evenly
function buildRecs(seed) {
  const hist = cur.hist || [];
  const freq = {};
  hist.forEach(h => { const k = (h.label || '').toLowerCase(); if (k) freq[k] = (freq[k] || 0) + 1; });
  const topNeg = Object.entries(freq).filter(([k]) => hist.some(h => h.label && h.label.toLowerCase() === k && h.d < 0)).sort((a, b) => b[1] - a[1]).slice(0, 2);
  const topPos = Object.entries(freq).filter(([k]) => hist.some(h => h.label && h.label.toLowerCase() === k && h.d > 0)).sort((a, b) => b[1] - a[1]).slice(0, 2);
  const recs = [];
  topNeg.forEach(([name, c]) => recs.push({ title: t('From your history'), body: `You logged “${name}” ${c}× (negative). Replace the next one with a small positive action.` }));
  topPos.forEach(([name, c]) => recs.push({ title: t('Keep going'), body: `“${name}” is a strength (${c}×). Do a light version of it today.` }));
  const have = new Set([...cur.pos, ...cur.neg].map(g => g.name.toLowerCase()));
  ['Productivity', 'Growth'].filter(n => !have.has(n.toLowerCase())).slice(0, 1)
    .forEach(n => recs.push({ title: t('Config idea'), body: `Add a “${n}” group with a few tasks that fit your life.` }));
  // tips: shuffled by day + refresh counter, at most 2 per category so there is always variety
  const used = {};
  const mine = cur.myTips.map(x => ({ id: x.id, c: 'mine', own: true, text: x.text, when: () => true }));   // 03-12-2026 own tips take part in the rotation
  TIPS.filter(x => x.when(cur)).concat(mine).sort((a, b) => seedNum(a.id + seed + dayKey()) - seedNum(b.id + seed + dayKey())).forEach(x => {
    if (recs.length >= 8 || (used[x.c] || 0) >= (x.own ? 3 : 2)) return;
    used[x.c] = (used[x.c] || 0) + 1; recs.push({ title: x.own ? '⭐ ' + t('My tip') : t('Tip'), body: x.text, own: x.own });
  });
  return recs;
}
function viewRecommended() {
  const seed = String(ctx.seed || '');
  const pool = HAPPY.map(x => ({ x })).concat(cur.myTexts.map(x => ({ x: x.text, own: true })));
  const pick = pool[Math.floor(seedNum('happy' + dayKey() + seed) * pool.length)];
  return screen('✨ ' + t('Recommended'), 'home',
    h('div', { class: 'card hero' }, '🌟 ' + (pick.own ? pick.x : t(pick.x))),
    h('p', { class: 'muted small' }, t('Based on your score, history and gaps. Fully offline.')),
    buildRecs(seed).map(r => h('div', { class: 'card' }, h('h3', {}, r.title), h('p', {}, r.own ? r.body : t(r.body)))),
    btnEl(t('Refresh'), () => go('recommended', { seed: String(Date.now()) }), 'wide'),
    btnEl('✎ ' + t('My tips and texts'), () => go('mytips'), 'wide ghost'));
}
// own tips (cards) and own positive texts (top banner) that join the rotation
function viewMyTips() {
  const list = (key, title, hint) => h('div', { class: 'card' }, h('h2', {}, title), h('p', { class: 'muted small' }, hint),
    cur[key].length ? cur[key].map(x => h('div', { class: 'row-item' }, h('span', { class: 'main' }, x.text),
      h('button', { class: 'btn x edit', onclick: () => formModal(t('Edit'), [{ name: 'text', label: 'Text', maxlength: 200, value: x.text }], 'Save', v => { if (!v.text) return t('Name is required.'); x.text = v.text; save(); render(); }) }, '✎'),
      h('button', { class: 'btn x', onclick: () => { cur[key] = cur[key].filter(y => y.id !== x.id); save(); render(); } }, '✕'))) : h('p', { class: 'muted' }, t('Nothing yet.')),
    btnEl('+ ' + t('Add'), () => formModal(t('Add'), [{ name: 'text', label: 'Text', maxlength: 200 }], 'Save', v => {
      if (!v.text) return t('Name is required.');
      if (cur[key].length >= 100) return t('You can keep up to 100 entries.');
      cur[key].push({ id: uid(), text: v.text }); save(); render();
    }), 'small'));
  return screen('✎ ' + t('My tips and texts'), 'recommended',
    list('myTips', t('My tips'), t('Shown as tip cards between the built-in tips.')),
    list('myTexts', t('My positive texts'), t('One of these can appear in the big text at the top.')));
}
