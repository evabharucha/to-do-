/* Published test facts. Sources are listed in ACT.SOURCES. Checked 2026-12-22. */
window.ACT = window.ACT || {};
ACT.FACTS = {
  checked: '2026-12-22',
  sections: {
    E: { id: 'E', name: 'English', questions: 50, minutes: 35, scored: 40, composite: true },
    M: { id: 'M', name: 'Math', questions: 45, minutes: 50, scored: 41, composite: true },
    R: { id: 'R', name: 'Reading', questions: 36, minutes: 40, scored: 27, composite: true },
    S: { id: 'S', name: 'Science', questions: 40, minutes: 40, scored: 34, composite: false, optional: true }
  },
  /* share = midpoint of ACT's published range, scaled so each section totals 1 */
  categories: {
    POW: { sec: 'E', name: 'Production of Writing', range: '38–43%', mid: 40.5 },
    KLA: { sec: 'E', name: 'Knowledge of Language', range: '18–23%', mid: 20.5 },
    CSE: { sec: 'E', name: 'Conventions of Standard English', range: '38–43%', mid: 40.5 },
    IES: { sec: 'M', name: 'Integrating Essential Skills', range: '20%', mid: 20 },
    N: { sec: 'M', name: 'Number and Quantity', range: '10–12%', mid: 11 },
    A: { sec: 'M', name: 'Algebra', range: '17–20%', mid: 18.5 },
    F: { sec: 'M', name: 'Functions', range: '17–20%', mid: 18.5 },
    G: { sec: 'M', name: 'Geometry', range: '17–20%', mid: 18.5 },
    ST: { sec: 'M', name: 'Statistics and Probability', range: '12–15%', mid: 13.5 },
    KID: { sec: 'R', name: 'Key Ideas and Details', range: '44–52%', mid: 48 },
    CS: { sec: 'R', name: 'Craft and Structure', range: '26–33%', mid: 29.5 },
    IKI: { sec: 'R', name: 'Integration of Knowledge and Ideas', range: '19–26%', mid: 22.5 },
    IOD: { sec: 'S', name: 'Interpretation of Data', range: '38–50%', mid: 44 },
    SIN: { sec: 'S', name: 'Scientific Investigation', range: '18–32%', mid: 25 },
    EMI: { sec: 'S', name: 'Evaluating Arguments and Models', range: '24–38%', mid: 31 }
  },
  /* National dates from act.org. Past dates are filtered out in the app. */
  testDates: [
    { date: '2027-02-27', register: '2027-01-22', late: '2027-02-09' },
    { date: '2027-04-10', register: '2027-03-05', late: '2027-03-23' },
    { date: '2027-06-12', register: '2027-05-07', late: '2027-05-25' },
    { date: '2027-07-10', register: '2027-06-04', late: '2027-06-22' }
  ]
};
/* Order of trust: the official practice tests first, then act.org. */
ACT.SOURCES = [
  { t: 'Practice Test 1, inside Preparing for the ACT Test, 2026–2027 (official guide)', u: 'https://www.act.org/content/dam/act/unsecured/documents/Preparing-for-the-ACT.pdf' },
  { t: 'Practice Test 2 (official)', u: 'https://www.act.org/content/dam/act/unsecured/documents/ACT-Test-Prep-ACT-Practice-Test-2-Form.pdf' },
  { t: 'ACT exam sections and structure', u: 'https://www.act.org/content/act/en/products-and-services/the-act/test-preparation/act-exam-sections-and-structure.html' },
  { t: 'ACT national test dates', u: 'https://www.act.org/content/act/en/products-and-services/the-act/registration/test-dates.html' },
  { t: 'Design Framework for the ACT Enhancements', u: 'https://www.act.org/content/dam/act/unsecured/documents/R2519-Design-Framework-for-the-ACT-Enhancements-2026-02.pdf' },
  { t: 'Desmos: ACT calculator differences', u: 'https://www.desmos.com/assessment-pdfs/ACT_Desmos_Calculator.pdf' }
];
