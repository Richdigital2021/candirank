const requiredSkills = ["python","javascript","data analysis","ai","ml","react","node"];

export const extractSkills = (text) => {
  const s = text.toLowerCase();
  return requiredSkills.filter(skill => s.includes(skill));
};

export const calculateScore = (text) => {
  const lc = text.toLowerCase();
  let score = 0;
  // skills: +10 each (cap as you like)
  const skillsFound = extractSkills(text);
  score += skillsFound.length * 10;

  // education
  if (lc.includes("phd") || lc.includes("doctor")) score += 10;
  else if (lc.includes("msc") || lc.includes("master")) score += 7;
  else if (lc.includes("bsc") || lc.includes("bachelor")) score += 5;

  // rough experience detection: "3 years", "5+ years"
  const expMatch = text.match(/(\d+)\s*\+?\s*years?/i);
  if (expMatch) {
    const years = parseInt(expMatch[1], 10);
    score += Math.min(years, 10); // 1 point per year up to 10
  }

  return { score, skills: skillsFound };
};
