/* ============================================================
   charts.js
   Two Chart.js visuals: a status-split donut and an
   applications-over-time line chart. Kept separate from app.js
   so chart config can be tuned independently of app logic.
   ============================================================ */

const Charts = {
  statusChart: null,
  timeChart: null,

  colors: {
    Applied:'#64708A', Screening:'#C97F1E', Interview:'#1F6F78', Offer:'#2F9E5B', Rejected:'#C4544A'
  },

  renderStatusChart(applications){
    const ctx = document.getElementById('statusChart');
    if(!ctx) return;
    const statuses = ['Applied','Screening','Interview','Offer','Rejected'];
    const counts = statuses.map(s => applications.filter(a => a.status === s).length);

    if(this.statusChart) this.statusChart.destroy();
    this.statusChart = new Chart(ctx, {
      type:'doughnut',
      data:{
        labels: statuses,
        datasets:[{
          data: counts,
          backgroundColor: statuses.map(s => this.colors[s]),
          borderWidth: 2,
          borderColor: '#fff'
        }]
      },
      options:{
        cutout:'68%',
        plugins:{ legend:{ position:'bottom', labels:{ boxWidth:10, font:{ size:11 } } } }
      }
    });
  },

  renderTimeChart(applications){
    const ctx = document.getElementById('timeChart');
    if(!ctx) return;

    // Group applications by week (ISO-ish) using applied date
    const byWeek = {};
    applications.forEach(a => {
      if(!a.appliedDate) return;
      const d = new Date(a.appliedDate);
      if(isNaN(d)) return;
      const weekStart = new Date(d);
      weekStart.setDate(d.getDate() - d.getDay());
      const key = weekStart.toISOString().slice(0,10);
      byWeek[key] = (byWeek[key] || 0) + 1;
    });

    const keys = Object.keys(byWeek).sort();
    const labels = keys.map(k => new Date(k).toLocaleDateString(undefined, { month:'short', day:'numeric' }));
    const data = keys.map(k => byWeek[k]);

    if(this.timeChart) this.timeChart.destroy();
    this.timeChart = new Chart(ctx, {
      type:'line',
      data:{
        labels,
        datasets:[{
          label:'Applications submitted',
          data,
          borderColor:'#1F6F78',
          backgroundColor:'rgba(31,111,120,0.12)',
          tension:0.35,
          fill:true,
          pointRadius:3
        }]
      },
      options:{
        plugins:{ legend:{ display:false } },
        scales:{ y:{ beginAtZero:true, ticks:{ stepSize:1 } } }
      }
    });
  }
};
