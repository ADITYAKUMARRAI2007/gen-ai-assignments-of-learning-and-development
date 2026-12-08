// Fictional university data supplied with the assignment.
export const universityInformation = [
  { topic: "attendance", information: "Students must maintain a minimum attendance of 75%." },
  { topic: "examination", information: "End-term examinations begin on December 15." },
  { topic: "fees", information: "The semester fee payment deadline is December 5." },
  { topic: "library", information: "The library is open from 8 AM to 10 PM." },
  { topic: "assignments", information: "Late submissions carry a penalty of 10% per day." },
  { topic: "scholarship", information: "Students with a CGPA above 9 are eligible to apply for a merit scholarship." },
];

const ALIASES = {
  exam: "examination", exams: "examination", examinations: "examination", "end-term": "examination",
  fee: "fees", payment: "fees", tuition: "fees",
  assignment: "assignments", submission: "assignments", "late submission": "assignments",
  scholarships: "scholarship", "merit scholarship": "scholarship",
  attendence: "attendance",
};

/** Plain JavaScript lookup: case/space-insensitive with a few synonyms. */
export function getUniversityInformation(topic) {
  const key = String(topic).trim().toLowerCase().replace(/\s+/g, " ");
  const normalized = ALIASES[key] ?? key;
  const match = universityInformation.find((item) => item.topic === normalized);
  if (match) return { found: true, topic: match.topic, information: match.information };
  return {
    found: false,
    topic: key,
    information: `No university information is recorded for "${key}". Available topics: ${universityInformation.map((i) => i.topic).join(", ")}.`,
  };
}
