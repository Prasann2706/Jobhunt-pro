/* ============================================================
   matcher.js
   Lightweight, dependency-free resume <-> JD skill matcher.
   Approach: maintain a curated dictionary of common data/tech
   skill keywords (so we match "power bi" as one token, not two
   separate words), extract which of those appear in the JD,
   then check which of those also appear in the resume text.
   This is intentionally explainable — good for an interview
   walkthrough ("how did you build the matching logic?").
   ============================================================ */

const SKILL_DICTIONARY = [
  'sql','mysql','postgresql','nosql','mongodb',
  'python','pandas','numpy','scikit-learn','sklearn','machine learning','deep learning',
  'random forest','regression','classification','clustering','xgboost','nlp',
  'power bi','powerbi','dax','power query','tableau','excel','vba','looker',
  'data visualization','data analysis','data analytics','data cleaning','etl','data warehousing',
  'statistics','probability','a/b testing','hypothesis testing',
  'communication','stakeholder management','presentation','teamwork','leadership','problem solving',
  'git','github','jira','agile','scrum',
  'aws','azure','gcp','cloud',
  'r programming',' r ','java','javascript','html','css',
  'business analysis','business intelligence','reporting','dashboard','kpi',
  'window functions','joins','stored procedures','indexing','normalization','query optimization',
  'time series','forecasting','anomaly detection','eda','exploratory data analysis'
];

const Matcher = {

  extractSkills(text){
    const lower = ' ' + (text || '').toLowerCase().replace(/\s+/g, ' ') + ' ';
    const found = new Set();
    SKILL_DICTIONARY.forEach(skill => {
      const needle = skill.trim();
      if(needle && lower.includes(needle)){
        found.add(needle);
      }
    });
    return Array.from(found);
  },

  analyze(jdText, resumeText){
    const jdSkills = this.extractSkills(jdText);
    const resumeSkills = new Set(this.extractSkills(resumeText));

    const matched = jdSkills.filter(s => resumeSkills.has(s));
    const missing = jdSkills.filter(s => !resumeSkills.has(s));

    const score = jdSkills.length
      ? Math.round((matched.length / jdSkills.length) * 100)
      : 0;

    return { score, matched, missing, jdSkillCount: jdSkills.length };
  }
};
