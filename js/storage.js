/* ============================================================
   storage.js
   Thin wrapper around localStorage so the rest of the app never
   touches the browser API directly. Swap this file out for a
   real backend/API later without touching app.js's call sites.
   ============================================================ */

const STORAGE_KEY = 'jobhunt_pro_applications_v1';

const Storage = {

  getAll(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    }catch(e){
      console.error('JobHunt Pro: failed to read localStorage', e);
      return [];
    }
  },

  saveAll(applications){
    try{
      localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
    }catch(e){
      console.error('JobHunt Pro: failed to write localStorage', e);
    }
  },

  add(app){
    const all = this.getAll();
    app.id = 'app_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    app.createdAt = new Date().toISOString();
    all.push(app);
    this.saveAll(all);
    return app;
  },

  update(id, updates){
    const all = this.getAll();
    const idx = all.findIndex(a => a.id === id);
    if(idx === -1) return null;
    all[idx] = { ...all[idx], ...updates };
    this.saveAll(all);
    return all[idx];
  },

  remove(id){
    const all = this.getAll().filter(a => a.id !== id);
    this.saveAll(all);
  },

  getById(id){
    return this.getAll().find(a => a.id === id) || null;
  },

  seedSampleData(){
    const sample = [
      { company:'TCS', role:'Systems Engineer (Analytics)', status:'Interview', source:'Campus drive',
        appliedDate:'2026-07-02', nextDate:'2026-08-18',
        jd:'SQL joins window functions Power BI DAX Excel communication stakeholder',
        notes:'Round 2 case study — practice guesstimates.' },
      { company:'Infosys', role:'Digital Specialist Engineer', status:'Screening', source:'Off-campus',
        appliedDate:'2026-07-10', nextDate:'2026-08-20',
        jd:'Python pandas SQL data visualization Power BI Tableau communication',
        notes:'Online assessment scheduled.' },
      { company:'PolicyBazaar', role:'Business Analyst', status:'Applied', source:'LinkedIn',
        appliedDate:'2026-07-20', nextDate:'',
        jd:'SQL Excel dashboard reporting stakeholder management insurance domain',
        notes:'Referral via alumni.' },
      { company:'Wipro', role:'Data Analyst - GenC', status:'Rejected', source:'Campus drive',
        appliedDate:'2026-06-15', nextDate:'',
        jd:'SQL Python statistics Excel reporting',
        notes:'Rejected after aptitude round — revisit weak areas.' },
      { company:'HashedIn (Deloitte)', role:'Associate Data Analyst', status:'Offer', source:'Campus drive',
        appliedDate:'2026-06-01', nextDate:'2026-08-25',
        jd:'SQL Python Power BI machine learning random forest EDA communication',
        notes:'Offer received — decide by month end.' },
      { company:'Incedo', role:'Business Technology Analyst', status:'Applied', source:'Off-campus',
        appliedDate:'2026-08-01', nextDate:'',
        jd:'SQL data warehousing Power BI Python ETL communication',
        notes:'' },
    ];
    this.saveAll(sample.map(s => ({ ...s, id: 'app_' + Date.now() + '_' + Math.random().toString(16).slice(2), createdAt: new Date().toISOString() })));
  }
};
