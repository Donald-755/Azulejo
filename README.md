# Azulejo – Spanisch lesen

150 spanische Texte von B1 bis C2. Jedes Wort lässt sich antippen und zeigt die deutsche Bedeutung und die Herkunft. Zu jedem Text gibt es ein Hauptthema, eine Vokabelliste als PDF, eine Vorlesefunktion und drei Verständnisfragen.

## Auf GitHub veröffentlichen

1. Auf github.com ein neues Repository anlegen, zum Beispiel `azulejo`. Im kostenlosen Tarif muss es öffentlich sein (Public).
2. ZIP entpacken. Im Repository **Add file > Upload files** wählen und alle entpackten Dateien hineinziehen, dann **Commit changes**. Es gibt keine Unterordner.
3. **Settings > Pages** öffnen. Unter **Build and deployment** als Quelle **Deploy from a branch** wählen, darunter **main** und **/ (root)**, dann **Save**.
4. Nach ein bis zwei Minuten steht die App unter `https://DEIN-NAME.github.io/azulejo/`.

## Auf dem iPhone installieren

1. Die Adresse in Safari öffnen.
2. Teilen-Symbol antippen, dann **Zum Home-Bildschirm**.
3. Die App einmal vom Home-Bildschirm mit Internetverbindung starten. Danach funktioniert sie auch offline.

Beim PDF öffnet sich das Teilen-Menü. Mit **In Dateien sichern** landet die Liste auf dem iPhone.

Klingt die Vorlesestimme blechern, lässt sich in den iPhone-Einstellungen unter **Bedienungshilfen** bei den gesprochenen Inhalten eine bessere spanische Stimme laden.

## Dateien ändern

Texte stehen in `texte.js`, das Wörterbuch in `woerterbuch.js`. Nach jeder Änderung in `sw.js` die Nummer bei `VERSION` erhöhen, zum Beispiel auf `azulejo-2`. Sonst zeigt das iPhone weiter die alte Fassung.

## Daten

Fortschritt und Favoriten werden nur auf dem Gerät gespeichert. Die App überträgt nichts.
