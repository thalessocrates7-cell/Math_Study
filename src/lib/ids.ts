/**
 * Shapes of ids the server actions accept from forms and the browser.
 * A problem id is its section and its OpenStax number (or an original's tag): "5.3-144" in an
 * Integration Review section, "T5-p14" in an Exam 4 Test section, "2-208" in a Final Exam chapter,
 * "F6-v3" in a Final Exam Test section.
 */
export const PROBLEM_ID_RE = /^(?:[0-9]+(?:\.[0-9]+)?|T[0-9]|F(?:[1-9]|10))-[A-Za-z0-9]+$/;
export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
