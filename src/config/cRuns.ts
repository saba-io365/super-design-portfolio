// Captured on Android with clang after the one-line nprintf correction.
export const cRuns = [
  {
    name: "Pass sample",
    command: "./STDGRADE Sabareesh 90 85 78 88 92",
    output: `---- STUDENT REPORT ----
Student Name : Sabareesh
Mark 1       : 90
Mark 2       : 85
Mark 3       : 78
Mark 4       : 88
Mark 5       : 92
Total        : 433
Average      : 86.60
Result       : PASS
Grade        : A`,
  },
  {
    name: "Fail sample",
    command: "./STDGRADE Sabareesh 90 32 78 88 92",
    output: `---- STUDENT REPORT ----
Student Name : Sabareesh
Mark 1       : 90
Mark 2       : 32
Mark 3       : 78
Mark 4       : 88
Mark 5       : 92
Total        : 380
Average      : 76.00
Result       : FAIL`,
  },
] as const;
