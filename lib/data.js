export const COUNTRIES = ["Англия", "Қытай", "Сингапур", "Эстония", "Малайзия"];
export const LETTERS = ["А", "Б", "В", "Г", "Д"];

// correct = index in COUNTRIES
export const QUESTIONS = [
  { text: "ЖИ 5 миллион оқушының ішінен мектептен шығып кету қаупі барларды алдын ала болжайды", correct: 4 },
  { text: "Мұғалімдердің 87%-ы әкімшілік жұмысқа көмек сұрады. Мемлекет рутинаны азайтатын ЖИ-көмекші жасады", correct: 2 },
  { text: "Мектептер мақұлданған ЖИ құралдарының «ақ тізімімен» жұмыс істейді", correct: 1 },
  { text: "Ұлттық ЖИ бағдарламасы оқушылардан емес, мұғалімдерді оқытудан басталды", correct: 3 },
  { text: "Мұғалімдердің 80%-ы ЖИ қолданады, бірақ көпшілігінің жұмыс уақыты қысқарған жоқ", correct: 0 },
];

export const GROUPS = [
  { n: 1, country: "Сингапур", app: "AI Planner", flight: "MNU 101", gate: "A1", code: "SIN", pain: "Ауыстыру (замена) және жүктемені бөлу", color: "#C4B0FF" },
  { n: 2, country: "Малайзия", app: "AI Monitor", flight: "MNU 102", gate: "A2", code: "KUL", pain: "Қиындыққа тап болған оқушыны кеш байқаймыз", color: "#8EE3C8" },
  { n: 3, country: "Қытай", app: "AI Guard", flight: "MNU 103", gate: "B1", code: "PEK", pain: "Деректерді ЖИ-ге жүктеуге қорқамыз", color: "#FFC98B" },
  { n: 4, country: "Эстония", app: "AI Teacher", flight: "MNU 104", gate: "B2", code: "TLL", pain: "Ұжым ЖИ-ді қолдана алмайды", color: "#F5A3C7" },
];

export function seatClass(score) {
  if (score >= 5) return "Бизнес-класс";
  if (score >= 3) return "Комфорт";
  return "Эконом";
}
