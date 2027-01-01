/** Die neun Lernstufen. Inhalte sind Daten; die Prüfungen stehen in check.ts. */
import { changes, evenParityWithOneMove, oneInLayer, pieceTo, solved } from './check'
import type { Stage } from './types'

export const CORNERS = ["[R U R', D]", "[R' D R, U]"]
export const TWISTS = ["[R' D R D' R' D R D', U]"]
export const MIDGES = ["[U R U', M]", "[U R' U', M]"]
export const FLIPS = ["M' U M' U M' U2 M U M U M U2"]
export const WINGS = ["[R U R', 2D]"]
export const XCENTERS = ['[R, [2U: 2R]]']
export const PLUSCENTERS = ['[R, [2U: 3R]]']

export const STAGES: Stage[] = [
  {
    id: 1,
    title: 'Teile und Notation',
    aim: 'Ich sage voraus, wohin ein Teil wandert.',
    intro: [
      'Ein Würfel besteht nicht aus Farbfeldern, sondern aus Teilen. Ecken haben drei Farben, Kanten zwei, Zentren eine. Keine Drehung macht aus einer Ecke eine Kante.',
      'Plätze benennt man nach den Seiten, an denen sie liegen: UFR ist die Ecke oben, vorne, rechts. UF ist die Kante oben vorne.',
      'Ein Zug wie R dreht die rechte Seite im Uhrzeigersinn, so als würdest du direkt auf sie schauen. R\u2019 dreht zurück, R2 ist eine halbe Drehung.',
    ],
    demo: { size: 3, moves: "R U R' U'", caption: 'Beobachte die Ecke oben vorne rechts.' },
    tasks: [
      { type: 'choice', id: 's1-corners', title: 'Wie viele Ecken?', text: 'Wie viele Ecken hat ein 4×4?', options: ['8', '24', '16'], answer: 0, explanation: 'Jeder Würfel hat genau 8 Ecken, egal wie groß er ist.' },
      { type: 'choice', id: 's1-kind', title: 'Ecke bleibt Ecke', text: 'Kann eine Ecke durch Drehen auf einen Kantenplatz gelangen?', options: ['Ja, mit genug Zügen', 'Nein, nie'], answer: 1, explanation: 'Eine Drehung bewegt Ecken immer auf Eckplätze und Kanten auf Kantenplätze.' },
      { type: 'locate', id: 's1-locate-r', title: 'Wohin wandert die Ecke?', text: 'Stell dir den Zug R vor. Klicke den Platz an, an dem die markierte Ecke UFR danach liegt.', size: 3, moves: 'R', piece: 'UFR', hints: ['Bei R geht die Vorderseite der rechten Schicht nach oben.', 'Was vorne oben war, wandert nach oben hinten.'] },
      { type: 'locate', id: 's1-locate-2', title: 'Zwei Züge', text: 'Stell dir U R vor. Wo liegt danach die markierte Kante UF?', size: 3, moves: 'U R', piece: 'UF', hints: ['Erst U: Vorne geht nach links.', 'Liegt die Kante nach U noch in der rechten Schicht?'] },
      { type: 'trainer', id: 's1-quiz', title: 'Züge erkennen', text: 'Erkenne im Notations-Trainer (Modus „Erraten“) fünf Drehungen hintereinander richtig.' },
    ],
  },
  {
    id: 2,
    title: 'Zugfolgen umkehren',
    aim: 'Ich mache eine Folge selbst rückgängig.',
    intro: [
      'Jede Folge lässt sich rückgängig machen: von hinten nach vorne, und jeden Zug in die Gegenrichtung.',
      'Wie beim Anziehen: Erst Socken, dann Schuhe. Zurück geht es erst mit den Schuhen, dann mit den Socken.',
      'Aus R U wird also U\u2019 R\u2019. Ein halber Zug wie D2 bleibt D2.',
    ],
    tasks: [
      { type: 'moves', id: 's2-two', title: 'Zwei Züge zurück', text: 'Der Würfel wurde mit R U verdreht. Bringe ihn zurück.', size: 3, start: 'R U', goal: solved, solution: "U' R'", hints: ['Welcher Zug kam zuletzt?', "Beginne mit U'."] },
      { type: 'moves', id: 's2-four', title: 'Vier Züge zurück', text: "Der Würfel wurde mit F R' D2 L verdreht. Bringe ihn zurück.", size: 3, start: "F R' D2 L", goal: solved, solution: "L' D2 R F'", hints: ['Arbeite von hinten nach vorne.'] },
      { type: 'choice', id: 's2-inverse', title: 'Die Umkehrung', text: "Was ist die Umkehrung von R U R'?", options: ["R' U' R", "R U' R'", "R' U R"], answer: 1, explanation: "Von hinten gelesen und jeweils umgekehrt: R U' R'." },
    ],
  },
  {
    id: 3,
    title: 'Konjugation',
    aim: 'Ich bringe ein Teil gezielt an einen Platz.',
    intro: [
      'Konjugation heißt: vorbereiten, handeln, Vorbereitung zurücknehmen. Man schreibt [A: B] und meint A B A\u2019.',
      'Damit wendest du eine bekannte Wirkung an einer anderen Stelle an: Mit A holst du die Teile dorthin, wo B wirkt.',
      'Zum Rückgängigmachen von A B A\u2019 braucht man nur B umzukehren: A B\u2019 A\u2019.',
    ],
    demo: { size: 3, moves: "[F: U]", caption: 'F bereitet vor, U handelt, F\u2019 räumt auf.' },
    tasks: [
      { type: 'moves', id: 's3-bring', title: 'Ecke holen', text: 'Bringe die markierte Ecke von DBL nach UFR.', size: 3, start: '', mark: 'DBL', goal: pieceTo('DBL', 'UFR'), solution: 'D2 R', hints: ['Bringe die Ecke zuerst in eine Schicht, die auch UFR enthält.', 'D2 legt sie auf DFR.'] },
      { type: 'moves', id: 's3-undo', title: 'Muster umkehren', text: "Der Würfel wurde mit F U F' verdreht. Bringe ihn mit demselben Muster zurück.", size: 3, start: "F U F'", highlight: 'wrong', goal: solved, solution: "F U' F'", hints: ['Nur der mittlere Zug muss umgekehrt werden.'] },
      { type: 'moves', id: 's3-nested', title: 'Doppelte Vorbereitung', text: "Der Würfel wurde mit [R U: F2] verdreht, also R U F2 U' R'. Bringe ihn zurück.", size: 3, start: '[R U: F2]', highlight: 'wrong', goal: solved, solution: '[R U: F2]', hints: ['F2 ist seine eigene Umkehrung.'] },
    ],
  },
  {
    id: 4,
    title: 'Kommutator an Ecken',
    aim: 'Ich finde selbst einen Dreierzyklus.',
    intro: [
      'Ein Kommutator [A, B] bedeutet A B A\u2019 B\u2019. Würden A und B einander nicht stören, käme am Ende nichts heraus.',
      'Der Trick: A ändert in der Schicht, die B dreht, genau ein Teil. Dann tauschen am Ende genau drei Teile im Kreis, und alles andere ist wie vorher.',
      'Beispiel: R U R\u2019 ändert unten nur eine Ecke. D dreht eine andere an diese Stelle. Dann wird beides zurückgenommen.',
    ],
    demo: { size: 3, moves: "[R U R', D]", caption: 'Acht Züge, drei Ecken.' },
    tasks: [
      { type: 'moves', id: 's4-one', title: 'Nur eine Ecke unten', text: 'Finde eine kurze Folge, die in der unteren Schicht genau eine Ecke austauscht. Was oben passiert, ist egal.', size: 3, start: '', highlight: 'changed', goal: oneInLayer('D', 'corner'), solution: "R U R'", hints: ['Hole eine untere Ecke nach oben, verschiebe sie dort und bringe die Schicht zurück.', 'Beginne mit R und ende mit R\u2019.', "R U R'"] },
      { type: 'commutator', id: 's4-three', title: 'Dein erster Dreierzyklus', text: 'Wähle A und B so, dass sich genau drei Ecken ändern.', size: 3, goal: changes('corner', 3), solution: ["R U R'", 'D'], hints: ['A ist die Folge aus der vorigen Aufgabe.', 'B dreht die untere Schicht.'] },
      { type: 'commutator', id: 's4-up', title: 'Jetzt mit B = U', text: 'B ist U. Finde ein A, sodass sich genau drei Ecken ändern.', size: 3, goal: changes('corner', 3, 'U'), solution: ["R' D R", 'U'], hints: ['A soll in der oberen Schicht genau eine Ecke austauschen.', 'Spiegle die Idee: nach unten holen, unten drehen, zurück.', "A = R' D R"] },
      { type: 'restore', id: 's4-restore', title: 'Drei Ecken zurück', text: 'Drei Ecken sind im Kreis vertauscht. Löse sie, notfalls mit Vorbereitung: [S: [A, B]].', size: 3, kind: 'corner', formulas: CORNERS },
      { type: 'restore', id: 's4-twist', title: 'Verdrehte Ecken', text: "Zwei Ecken sind verdreht. Baustein: R' D R D' zweimal ändert oben nur die Drehung einer Ecke.", size: 3, kind: 'corner', formulas: TWISTS },
    ],
  },
  {
    id: 5,
    title: '2×2 komplett',
    aim: 'Ich löse ihn ohne Hilfe.',
    intro: [
      'Der 2×2 besteht nur aus Ecken. Du kannst ihn also schon lösen.',
      'Vorgehen: Erst prüfen, ob die Parität ungerade ist. Wenn ja, eine Vierteldrehung machen. Dann Ecken mit Dreierzyklen an ihre Plätze bringen, zum Schluss verdrehen.',
      'Der 2×2 hat keine festen Zentren. Ziel ist hier: Weiß oben, Grün vorne.',
    ],
    tasks: [
      { type: 'choice', id: 's5-parity', title: 'Wenn es nicht aufgeht', text: 'Am Ende sind genau zwei Ecken vertauscht. Was hilft?', options: ['Noch ein Kommutator', 'Eine Vierteldrehung, dann weiter mit Kommutatoren'], answer: 1, explanation: 'Ein Dreierzyklus sind zwei Vertauschungen. Eine einzelne Vertauschung braucht zuerst eine Vierteldrehung.' },
      { type: 'restore', id: 's5-cycle', title: 'Ein Zyklus', text: 'Löse die drei vertauschten Ecken.', size: 2, kind: 'corner', formulas: CORNERS },
      { type: 'solve', id: 's5-practice', title: 'Leicht verwürfelt', text: 'Mehrere Zyklen hintereinander. Parität ist gerade.', size: 2, cycles: [CORNERS, CORNERS, TWISTS] },
      { type: 'solve', id: 's5-full', title: 'Ganz verwürfelt', text: 'Löse den 2×2.', size: 2 },
    ],
  },
  {
    id: 6,
    title: 'Kanten und 3×3',
    aim: 'Ich löse ihn ohne Hilfe.',
    intro: [
      'Kanten löst man mit derselben Idee. B ist die mittlere Schicht M, und A ändert darin genau eine Kante.',
      'U R U\u2019 tut genau das. [U R U\u2019, M] tauscht drei Kanten im Kreis.',
      'Reihenfolge beim 3×3: Parität, Ecken, Kanten. Die sechs Zentren bewegen sich bei äußeren Zügen nicht.',
    ],
    demo: { size: 3, moves: "[U R U', M]", caption: 'Drei Mittelkanten.' },
    tasks: [
      { type: 'commutator', id: 's6-midges', title: 'Drei Kanten', text: 'Wähle A und B so, dass sich genau drei Kanten ändern.', size: 3, goal: changes('midge', 3), solution: ["U R U'", 'M'], hints: ['B ist die mittlere Schicht M.', 'A soll in M nur eine Kante austauschen.', "A = U R U'"] },
      { type: 'restore', id: 's6-cycle', title: 'Kanten zurück', text: 'Löse die drei vertauschten Kanten.', size: 3, kind: 'midge', formulas: MIDGES },
      { type: 'restore', id: 's6-flip', title: 'Gekippte Kanten', text: "Zwei Kanten sind gekippt. Das geht mit M' U M' U M' U2 M U M U M U2, eventuell mit Vorbereitung.", size: 3, kind: 'midge', formulas: FLIPS },
      { type: 'solve', id: 's6-practice', title: 'Leicht verwürfelt', text: 'Ecken und Kanten, Parität ist gerade.', size: 3, cycles: [CORNERS, CORNERS, MIDGES, MIDGES] },
      { type: 'solve', id: 's6-full', title: 'Ganz verwürfelt', text: 'Löse den 3×3.', size: 3 },
    ],
  },
  {
    id: 7,
    title: 'Parität',
    aim: 'Ich erkläre, warum manchmal eine Drehung nötig ist.',
    intro: [
      'Jede Anordnung lässt sich durch Vertauschungen von je zwei Teilen herstellen. Ob dafür eine gerade oder ungerade Zahl nötig ist, steht fest.',
      'Ein Dreierzyklus sind zwei Vertauschungen. Kommutatoren ändern also nie, ob etwas gerade oder ungerade ist.',
      'Eine Vierteldrehung bewegt vier Teile einer Art im Kreis, das sind drei Vertauschungen: Sie wechselt zwischen gerade und ungerade.',
      'Außen dreht R Ecken und Mittelkanten gemeinsam. Innen bewegt 2R nur einen Viererkreis von Flügelkanten.',
    ],
    tasks: [
      { type: 'choice', id: 's7-cycle', title: 'Dreierzyklus', text: 'Wie viele Vertauschungen ist ein Dreierzyklus?', options: ['Eine', 'Zwei', 'Drei'], answer: 1, explanation: 'Zwei. Deshalb sind Kommutatoren immer gerade.' },
      { type: 'moves', id: 's7-three', title: '3×3 gerade machen', text: 'Mache mit genau einem Zug alles gerade.', size: 3, start: "[R U R', D] F", goal: evenParityWithOneMove(), solution: "F'", hints: ['Jede äußere Vierteldrehung genügt.'] },
      { type: 'moves', id: 's7-four', title: '4×4: innen oder außen?', text: 'Beim 4×4 sind nur die Flügel ungerade. Mache sie mit einem Zug gerade.', size: 4, start: "[R U R', D] 2R", goal: evenParityWithOneMove(), solution: '2R', hints: ['Ein äußerer Zug bewegt zwei Viererkreise von Flügeln.', 'Nimm eine innere Schicht.'] },
      { type: 'choice', id: 's7-centers', title: 'Und die Zentren?', text: 'Warum muss man bei Zentren nicht auf Parität achten?', options: ['Zentren bewegen sich nie', 'Je vier haben dieselbe Farbe, man kann zwei gleiche unbemerkt tauschen'], answer: 1, explanation: 'Eine ungerade Zahl lässt sich durch Tauschen zweier gleichfarbiger Zentren ausgleichen.' },
    ],
  },
  {
    id: 8,
    title: '4×4: Flügel und Zentren',
    aim: 'Ich löse ihn ohne Hilfe.',
    intro: [
      'Der 4×4 hat Ecken, 24 Flügelkanten und 24 Zentren. Neu ist nur: B kann eine innere Schicht sein.',
      'Flügel: [R U R\u2019, 2D]. Zentren: [R, [2U: 2R]]. Hier ist B selbst eine Konjugation.',
      'Reihenfolge: Parität, Ecken, Flügel, Zentren. Die Zentren kommen zuletzt, weil eine Paritätsdrehung sie durcheinanderbringt.',
      'Ohne feste Zentren gilt: Weiß oben, Grün vorne. Die Ecken zeigen dir, welche Farbe auf welche Seite gehört.',
    ],
    demo: { size: 4, moves: '[R, [2U: 2R]]', caption: 'Drei Zentren, sonst nichts.' },
    tasks: [
      { type: 'commutator', id: 's8-wings', title: 'Drei Flügel', text: 'Wähle A und B so, dass sich genau drei Flügelkanten ändern.', size: 4, goal: changes('wing', 3), solution: ["R U R'", '2D'], hints: ['A kennst du von den Ecken.', 'B ist eine innere Schicht.'] },
      { type: 'commutator', id: 's8-centers', title: 'Drei Zentren', text: 'Wähle A und B so, dass sich genau drei X-Zentren ändern. Eingaben wie [2U: 2R] sind erlaubt.', size: 4, goal: changes('xCenter', 3), solution: ['R', '[2U: 2R]'], hints: ['A ist ein einziger äußerer Zug.', 'B soll in der rechten Schicht genau ein Zentrum austauschen.', 'B = [2U: 2R]'] },
      { type: 'restore', id: 's8-wing-cycle', title: 'Flügel zurück', text: 'Löse die drei vertauschten Flügel.', size: 4, kind: 'wing', formulas: WINGS },
      { type: 'restore', id: 's8-center-cycle', title: 'Zentren zurück', text: 'Bringe die Zentren zurück.', size: 4, kind: 'xCenter', formulas: XCENTERS },
      { type: 'solve', id: 's8-practice', title: 'Leicht verwürfelt', text: 'Ecken, Flügel und Zentren, Parität ist gerade.', size: 4, cycles: [CORNERS, WINGS, WINGS, XCENTERS, XCENTERS] },
      { type: 'solve', id: 's8-full', title: 'Ganz verwürfelt', text: 'Löse den 4×4. Der Stand wird gespeichert, du kannst später weitermachen.', size: 4 },
    ],
  },
  {
    id: 9,
    title: '5×5',
    aim: 'Ich wende alles ohne neue Regeln an.',
    intro: [
      'Der 5×5 hat alles zusammen: Ecken, Mittelkanten, Flügel, feste Zentren, X-Zentren und Plus-Zentren.',
      'Mittelkanten wie beim 3×3, Flügel und X-Zentren wie beim 4×4. Für die Plus-Zentren nimmst du in B die mittlere Schicht 3R.',
      'Reihenfolge: Parität, Ecken, Mittelkanten, Flügel, Zentren.',
    ],
    demo: { size: 5, moves: '[R, [2U: 3R]]', caption: 'Drei Plus-Zentren.' },
    tasks: [
      { type: 'commutator', id: 's9-plus', title: 'Drei Plus-Zentren', text: 'Wandle den Zentren-Baustein so ab, dass sich genau drei Plus-Zentren ändern.', size: 5, goal: changes('plusCenter', 3), solution: ['R', '[2U: 3R]'], hints: ['Beim X-Zentrum war B = [2U: 2R].', 'Ersetze die innere durch die mittlere Schicht.'] },
      { type: 'restore', id: 's9-midges', title: 'Mittelkanten am 5×5', text: 'Löse die drei Mittelkanten.', size: 5, kind: 'midge', formulas: MIDGES },
      { type: 'restore', id: 's9-plus-cycle', title: 'Plus-Zentren zurück', text: 'Bringe die Zentren zurück.', size: 5, kind: 'plusCenter', formulas: PLUSCENTERS },
      { type: 'solve', id: 's9-practice', title: 'Leicht verwürfelt', text: 'Von jeder Art etwas, Parität ist gerade.', size: 5, cycles: [CORNERS, MIDGES, WINGS, XCENTERS, PLUSCENTERS] },
      { type: 'solve', id: 's9-full', title: 'Ganz verwürfelt', text: 'Löse den 5×5. Der Stand wird gespeichert.', size: 5 },
    ],
  },
]
