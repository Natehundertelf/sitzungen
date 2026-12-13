# sitzungen

Ein Mod für die Claude-Desktop-App: ein Panel neben dem Chat, das alle deine Claude-Code-Sitzungen live zeigt. Laufende Sitzungen stehen oben mit grünem Punkt, bereite darunter, jeweils mit letzter Aktivität und Gruppe oder Ordner. Das Panel aktualisiert sich alle 15 Sekunden selbst, die Statuszeile zeigt, wie viele Sitzungen gerade laufen. Öffnen mit `/sitzungen`.

## Installieren

In einer Terminal-Sitzung von Claude Code:

```
/plugin install sitzungen --marketplace Natehundertelf/sitzungen
```

Die Frage „Add marketplace?“ mit `y` beantworten, dann den Scope wählen.

Aus einer Shell:

```bash
claude plugin install sitzungen --marketplace Natehundertelf/sitzungen
```

In der Desktop-App (dort läuft `/plugin` nicht): auf + neben dem Eingabefeld klicken, dann Plugins, „Add marketplace“ mit `Natehundertelf/sitzungen`, dann „Add plugin“.

## Hinweis

Die Sitzungsliste kommt aus der Sitzungsverwaltung der Desktop-App. In einer reinen Terminal-Sitzung ohne Desktop-App zeigt das Panel eine Fehlerzeile.

Lizenz: MIT
