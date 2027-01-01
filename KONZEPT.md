# Würfel verstehen: Konzept

## Ziel

Eine Browser-App, hauptsächlich für mich, mit der ich **verstehe**, wie sich 2×2, 3×3, 4×4 und 5×5 lösen lassen. Möglichst wenig Auswendiglernen: Jede Zugfolge soll sich aus wenigen Ideen selbst herleiten lassen.

Nicht Ziel: Geschwindigkeit, Eingabe oder Foto eines echten Würfels, automatischer Solver, Benutzerkonten.

## Der Ansatz: wenige Ideen für alle vier Würfel

Statt Anfängermethode oder CFOP mit ihren Algorithmenlisten lernt man vier Dinge.

### 1. Teile statt Farben

Ein Würfel besteht aus Teilen, die ihre Art nie wechseln. Eine Ecke bleibt immer eine Ecke.

| Teileart | 2×2 | 3×3 | 4×4 | 5×5 |
|---|---|---|---|---|
| Ecken | 8 | 8 | 8 | 8 |
| Mittelkanten | | 12 | | 12 |
| Flügelkanten | | | 24 | 24 |
| Feste Zentren | | 6 | | 6 |
| X-Zentren (diagonal) | | | 24 | 24 |
| Plus-Zentren (gerade) | | | | 24 |

### 2. Konjugation: "vorbereiten, handeln, zurück"

`A B A'`: Mit `A` bringe ich Teile dorthin, wo `B` wirken kann, und mache die Vorbereitung danach rückgängig.

### 3. Kommutator: "nur drei Teile tauschen"

`[A, B] = A B A' B'`. Wenn sich die Wirkungen von `A` und `B` in genau einem Teil überschneiden, tauschen genau drei Teile im Kreis die Plätze. Alles andere bleibt, wie es war.

Beispiele, jeweils per Simulation nachgerechnet. `2R` bedeutet: nur die zweite Schicht von rechts.

| Ziel | Aufbau | Züge | Würfel |
|---|---|---|---|
| 3 Ecken | `[R U R', D]` | `R U R' D R U' R' D'` | 2×2 bis 5×5 |
| 3 Mittelkanten | `[U R U', M]` | `U R U' M U R' U' M'` | 3×3 |
| 3 Flügelkanten | `[R U R', 2D]` | `R U R' 2D R U' R' 2D'` | 4×4, 5×5 |
| 3 X-Zentren | `[R, 2U 2R 2U']` | `R 2U 2R 2U' R' 2U 2R' 2U'` | 4×4, 5×5 |
| 3 Plus-Zentren | `[R, 2U 3R 2U']` | `R 2U 3R 2U' R' 2U 3R' 2U'` | 5×5 |

Diese Folgen muss man nicht behalten. Man soll sie aus dem Aufbau selbst bauen können. Verdrehte Ecken und gekippte Kanten entstehen als Ergebnis zweier passender Dreierzyklen.

### 4. Parität: "gerade oder ungerade"

Ein Dreierzyklus entspricht immer zwei Vertauschungen, also einer geraden Anzahl. Ist die Anzahl der nötigen Vertauschungen ungerade, reichen Kommutatoren nicht. Dann hilft eine einzelne Vierteldrehung:

| Würfel | Betroffen | Abhilfe |
|---|---|---|
| 2×2 | Ecken | eine äußere Vierteldrehung |
| 3×3 | Ecken und Kanten, immer gemeinsam | eine äußere Vierteldrehung |
| 4×4 | Ecken und Flügel, unabhängig voneinander | Ecken: äußere Drehung. Flügel: eine innere Drehung wie `2R` |
| 5×5 | Ecken und Mittelkanten gemeinsam, Flügel unabhängig | wie oben |

Damit braucht man für 4×4 und 5×5 keine auswendig gelernten Paritäts-Algorithmen.

## Lösungsweg

1. Parität prüfen und bei Bedarf eine Vierteldrehung machen.
2. Ecken lösen.
3. Kanten lösen (Mittelkanten, dann Flügel).
4. Zentren zuletzt (die Paritätsdrehung bringt sie durcheinander).

Bei geraden Würfeln gibt es keine festen Zentren. Man muss sich die Farbanordnung selbst erschließen, etwa anhand der Ecken. Das ist eine eigene Lektion.

**Preis dieses Ansatzes:** Die Lösungen sind lang, besonders bei 4×4 und 5×5, und für Wettkampfzeiten ungeeignet.

## Lernpfad

| Stufe | Inhalt | Geschafft, wenn ich |
|---|---|---|
| 1 | Teile und Notation | vorhersage, wohin ein Teil wandert |
| 2 | Zugfolgen und Umkehrung | eine Folge selbst rückgängig mache |
| 3 | Konjugation | ein Teil gezielt an einen Platz bringe |
| 4 | Kommutator an Ecken | selbst einen Dreierzyklus finde |
| 5 | 2×2 komplett | ihn ohne Hilfe löse |
| 6 | Kanten, 3×3 komplett | ihn ohne Hilfe löse |
| 7 | Parität | erkläre, warum manchmal eine Drehung nötig ist |
| 8 | Flügel und Zentren, 4×4 | ihn ohne Hilfe löse |
| 9 | 5×5 | das Gelernte ohne neue Regeln anwende |

## Funktionen

- **3D-Würfel** in allen vier Größen: ansehen, drehen, Züge eingeben, rückgängig machen.
- **Veränderungen anzeigen:** Alle Teile, die eine Zugfolge bewegt hat, werden hervorgehoben, der Rest abgedunkelt.
- **Teil verfolgen:** ein Teil anklicken und seinen Weg durch eine Folge sehen.
- **Kommutator-Werkbank:** `A` und `B` selbst wählen und sofort sehen, wie viele Teile sich ändern und wo sich beide überschneiden. Das ist das Herzstück.
- **Aufgaben** mit Zielprüfung: Es zählt das Ergebnis, nicht eine bestimmte Zugfolge.
- **Gestufte Hinweise:** erst die Idee, dann der Ansatz, zuletzt die Züge.

## Technik

- Vue 3, TypeScript, Three.js, Vitest.
- Kein Server. Lektionen liegen als Dateien im Projekt, der Fortschritt im Browser.
- **Engine** als reines TypeScript-Modul: Jeder Sticker hat eine 3D-Position und eine Richtung. Eine Drehung betrifft alle Sticker einer Schicht. Dasselbe Modell gilt für alle vier Größen.

## Meilensteine

1. **Engine** für N = 2 bis 5 mit Notation, Kommutator-Schreibweise und Erkennung der veränderten Teile. Die Beispiele oben werden zu Tests.
2. **3D-Ansicht** mit Animation, Zugeingabe und Hervorhebung.
3. **Kommutator-Werkbank.** Ab hier ist die App zum Experimentieren nutzbar.
4. **Stufen 1 bis 5** mit Aufgaben (2×2 komplett).
5. **Stufen 6 und 7** (3×3 und Parität).
6. **Stufen 8 und 9** (4×4 und 5×5).
