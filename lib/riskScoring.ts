export function calculateRisk(patient: any) {
  const { age, blood_pressure, temperature } = patient;
  let bpScore = 0, tempScore = 0, ageScore = 0;

  // --- Blood Pressure Risk ---
  if (!blood_pressure || blood_pressure.includes("INVALID") || blood_pressure === "N/A") {
    bpScore = 0;
  } else {
    const [sys, dia] = blood_pressure.split("/").map(Number);
    if (isNaN(sys) || isNaN(dia)) bpScore = 0;
    else if (sys < 120 && dia < 80) bpScore = 0;
    else if (sys >= 120 && sys < 130 && dia < 80) bpScore = 1;
    else if ((sys >= 130 && sys < 140) || (dia >= 80 && dia < 90)) bpScore = 2;
    else if (sys >= 140 || dia >= 90) bpScore = 3;
  }

  // --- Temperature Risk ---
  const temp = parseFloat(temperature);
  if (isNaN(temp)) tempScore = 0;
  else if (temp >= 99.6 && temp <= 101.0) tempScore = 1;
  else if (temp > 101.0) tempScore = 2;
  else tempScore = 0;

  // --- Age Risk ---
  if (isNaN(age)) ageScore = 0;
  else if (age < 40) ageScore = 0;
  else if (age >= 40 && age <= 65) ageScore = 1;
  else if (age > 65) ageScore = 2;

  return bpScore + tempScore + ageScore;
}
