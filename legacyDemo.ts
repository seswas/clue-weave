import type { Case } from "./game.ts";
export const demo: Case = {
  title: "The Empty Display Case",
  intro:
    "At 9:10 the velvet stand at Bellwick Museum is bare. The Moon Dial vanished during a seven-minute blackout. Did a guest steal it, or is it still inside? Establish who opened the case and where the dial went.",
  clues: [
    [
      "Brass key",
      "A key stamped C4, found under the curator’s desk. A drop of red enamel clings to the teeth.",
      "KeyRound",
    ],
    [
      "Display lock",
      "The lock is intact. The fresh red seal inside the keyway has split down the middle.",
      "LockKeyhole",
    ],
    [
      "Guest photo",
      "A flash photo at 9:04 shows a guest by the exit holding something round. Behind him a staff cart rolls east.",
      "Camera",
    ],
    [
      "Floor plan",
      "The east passage ends at the cold store. A mirror on the bend faces the main gallery.",
      "Map",
    ],
    [
      "Service note",
      "“If humidity exceeds 80%, move the dial in the blue tin. Record every transfer by weight.”",
      "NotebookPen",
    ],
    [
      "Curator’s access",
      "C4 fits the red lock. Only curator Inez holds this key. A mechanical counter records a turn at 9:03. Look for her in the gallery.",
      "Fingerprint",
    ],
    [
      "Mirror detail",
      "The passage mirror in the photo shows a blue tin on the cart. The guest holds a compact mirror with a visible hinge.",
      "ScanEye",
    ],
    [
      "Transfer log",
      "The cold store scale logged a blue tin at 9:06, exactly 340 g above tare. The Moon Dial weighs 340 g. Who moved it?",
      "Scale",
    ],
    [
      "Signed receipt",
      "Cross-checking C4 with the scale roll reveals a carbon copy signed by Inez. Humidity at 9:02 was 91%.",
      "ReceiptText",
    ],
  ].map(([title, text, icon], i) => ({
    title,
    text,
    icon,
    id: String(i + 1),
    start: i < 5,
  })),
  rules: [
    { a: "1", b: "2", out: "6" },
    { a: "3", b: "4", out: "7" },
    { a: "7", b: "5", out: "8" },
    { a: "6", b: "8", out: "9" },
  ],
  theories: [
    "A guest pocketed the dial during the blackout.",
    "Inez moved the dial to protect it from damp.",
  ],
  answer: 1,
  proof: ["6", "8", "9"],
  ending:
    "Inez unlocked the case at 9:03 and wheeled the dial east. The scale and her receipt place it safely in cold storage. When the power returned, the digital register had missed the transfer. The only thing the guest took home was a reflection.",
};
