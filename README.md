# Würfel verstehen

Eine Browser-App, um 2×2, 3×3, 4×4 und 5×5 zu **verstehen**, statt Zugfolgen auswendig zu lernen. Vier Ideen reichen: Teile statt Farben, Konjugation, Kommutator und Parität. Die Gedanken dahinter stehen in [KONZEPT.md](KONZEPT.md).

## Starten

```bash
npm install
```

```bash
npm run dev
```

## Was drin ist

- **Lernpfad** mit neun Stufen, Aufgaben mit Zielprüfung und gestuften Hinweisen
- **Notations-Trainer** zum Ansehen und Erraten von Zügen
- **Kommutator-Werkbank**: `A` und `B` wählen und sehen, was sich ändert
- **Würfellabor** zum freien Experimentieren
- 3D-Würfel mit Animation und Würfelnetz; der Fortschritt bleibt im Browser

## Entwicklung

```bash
npm test
```

```bash
npm run build
```

| Ordner | Inhalt |
|---|---|
| `src/engine` | Würfelmodell ohne Abhängigkeiten: Züge, Notation, Analyse |
| `src/view` | Darstellung mit Three.js |
| `src/app` | Vue-Oberfläche und Lektionen |
| `tests` | Tests für Engine und Lösbarkeit aller Aufgaben |

## Betrieb

Live unter <https://games.elmarhepp.de/games/wuerfel-verstehen/>. Jeder Push auf `main` rollt automatisch aus; Tests laufen dabei nicht, also vorher `npm test`.
