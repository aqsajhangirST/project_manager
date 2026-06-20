/* ═══════════════════════════════════════════
   PM Genius – script.js
   Navigation, generation logic, utilities
═══════════════════════════════════════════ */

// ── Page Navigation ───────────────────────
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + id).classList.add('active');

  document.querySelectorAll('.nav-link').forEach(l => {
    l.classList.toggle('active', l.dataset.page === id);
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── Mobile Menu ───────────────────────────
document.getElementById('hamburger').addEventListener('click', () => {
  document.getElementById('mobileMenu').classList.toggle('open');
});

function closeMobileMenu() {
  document.getElementById('mobileMenu').classList.remove('open');
}

// ── Utilities ─────────────────────────────
function val(id) {
  return (document.getElementById(id)?.value || '').trim();
}

function showOutput(outputId, placeholderId, html) {
  document.getElementById(placeholderId).classList.add('hidden');
  const out = document.getElementById(outputId);
  out.classList.remove('hidden');
  document.getElementById(outputId.replace('-output', '-text')).innerHTML = html;
}

function copyOutput(textId) {
  const el = document.getElementById(textId);
  const text = el.innerText || el.textContent;
  navigator.clipboard.writeText(text).then(() => showToast('✓ Copied to clipboard'));
}

function downloadOutput(textId, filename) {
  const el = document.getElementById(textId);
  const text = el.innerText || el.textContent;
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename + '-' + new Date().toISOString().slice(0, 10) + '.txt';
  a.click();
  URL.revokeObjectURL(url);
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  setTimeout(() => t.classList.add('hidden'), 2500);
}

function section(title, content) {
  return `<h3>${title}</h3><p>${content}</p>`;
}

function today() {
  return new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

// ── Deadline helpers ──────────────────────
function weeksUntil(dateStr) {
  if (!dateStr) return null;
  const diff = new Date(dateStr) - new Date();
  return Math.max(0, Math.round(diff / (1000 * 60 * 60 * 24 * 7)));
}

function formatDeadline(dateStr) {
  if (!dateStr) return 'Not specified';
  return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

// ══════════════════════════════════════════
//  PROJECT PLANNER GENERATOR
// ══════════════════════════════════════════
function generateProjectPlan() {
  const name     = val('p-name');
  const type     = val('p-type');
  const team     = val('p-team');
  const deadline = val('p-deadline');
  const budget   = val('p-budget');
  const goal     = val('p-goal');

  if (!name || !type || !team || !goal) {
    alert('Please fill in Project Name, Type, Team Size, and Main Goal before generating.');
    return;
  }

  const weeks    = weeksUntil(deadline);
  const teamNum  = parseInt(team) || 5;
  const deadlineStr = formatDeadline(deadline);
  const budgetStr = budget ? `$${budget}` : 'To be determined';

  // ── Scope ──
  const scope = `${name} is a ${type.toLowerCase()} initiative with a primary goal to ${goal.toLowerCase()}. The project will be executed by a team of ${teamNum} people over ${weeks ? weeks + ' weeks' : 'a defined timeline'}, with a budget of ${budgetStr}. Success is defined by delivering all agreed deliverables within scope, on schedule, and within budget.`;

  // ── WBS ──
  const wbsMap = {
    'Software Development':   ['1.0 Discovery & Requirements\n    1.1 Stakeholder interviews\n    1.2 Technical requirements document\n    1.3 System architecture review',
                               '2.0 Design\n    2.1 UX wireframes\n    2.2 UI mockups & prototypes\n    2.3 Design approval',
                               '3.0 Development\n    3.1 Backend API\n    3.2 Frontend implementation\n    3.3 Integrations',
                               '4.0 Quality Assurance\n    4.1 Unit & integration testing\n    4.2 UAT\n    4.3 Performance testing',
                               '5.0 Deployment & Handover\n    5.1 Staging release\n    5.2 Production rollout\n    5.3 Documentation & training'],
    'Marketing Campaign':     ['1.0 Strategy & Research\n    1.1 Audience analysis\n    1.2 Competitive benchmarking\n    1.3 Campaign brief',
                               '2.0 Creative Production\n    2.1 Messaging framework\n    2.2 Asset creation\n    2.3 Channel-specific content',
                               '3.0 Campaign Execution\n    3.1 Channel setup\n    3.2 Launch & activation\n    3.3 Paid media management',
                               '4.0 Monitoring & Optimisation\n    4.1 KPI tracking\n    4.2 A/B testing\n    4.3 Weekly reports',
                               '5.0 Wrap-up & Learnings\n    5.1 Final performance report\n    5.2 Retrospective'],
    'Product Launch':         ['1.0 Market Validation\n    1.1 Customer research\n    1.2 Competitive analysis\n    1.3 Positioning',
                               '2.0 Product Readiness\n    2.1 Feature freeze\n    2.2 QA sign-off\n    2.3 Pricing & packaging',
                               '3.0 Go-to-Market Prep\n    3.1 Launch collateral\n    3.2 Sales enablement\n    3.3 PR & communications plan',
                               '4.0 Launch Execution\n    4.1 Soft launch\n    4.2 Public launch event\n    4.3 Press outreach',
                               '5.0 Post-Launch\n    5.1 Customer feedback loop\n    5.2 KPI review\n    5.3 Iteration roadmap'],
    default:                  ['1.0 Initiation\n    1.1 Kick-off meeting\n    1.2 Scope definition\n    1.3 Resource plan',
                               '2.0 Planning\n    2.1 Detailed schedule\n    2.2 Risk register\n    2.3 Communication plan',
                               '3.0 Execution\n    3.1 Core deliverables\n    3.2 Weekly progress reviews\n    3.3 Stakeholder updates',
                               '4.0 Monitoring\n    4.1 KPI tracking\n    4.2 Issue management\n    4.3 Change control',
                               '5.0 Closure\n    5.1 Final delivery\n    5.2 Post-project review\n    5.3 Lessons learned'],
  };

  const wbsItems = wbsMap[type] || wbsMap.default;
  const wbs = wbsItems.join('\n\n');

  // ── Timeline ──
  const totalWeeks = weeks || Math.max(12, teamNum * 2);
  const ph1 = Math.round(totalWeeks * 0.20);
  const ph2 = Math.round(totalWeeks * 0.20);
  const ph3 = Math.round(totalWeeks * 0.35);
  const ph4 = Math.round(totalWeeks * 0.15);
  const ph5 = totalWeeks - ph1 - ph2 - ph3 - ph4;

  const timeline = `Phase 1 – Initiation & Planning:    Weeks 1–${ph1}
Phase 2 – Design & Architecture:    Weeks ${ph1 + 1}–${ph1 + ph2}
Phase 3 – Core Execution:           Weeks ${ph1 + ph2 + 1}–${ph1 + ph2 + ph3}
Phase 4 – Testing & Review:         Weeks ${ph1 + ph2 + ph3 + 1}–${ph1 + ph2 + ph3 + ph4}
Phase 5 – Launch & Handover:        Weeks ${ph1 + ph2 + ph3 + ph4 + 1}–${totalWeeks}
──────────────────────────────────────
Total Duration: ${totalWeeks} weeks${deadline ? '\nTarget Deadline: ' + deadlineStr : ''}`;

  // ── Milestones ──
  const ms = [
    { w: ph1,                             label: 'Project Kick-off & Charter Signed' },
    { w: ph1 + ph2,                       label: 'Design & Architecture Complete' },
    { w: ph1 + ph2 + Math.round(ph3/2),  label: 'Mid-execution Review & Demo' },
    { w: ph1 + ph2 + ph3,                 label: 'Core Deliverables Complete' },
    { w: ph1 + ph2 + ph3 + ph4,           label: 'QA Sign-off & Stakeholder Approval' },
    { w: totalWeeks,                      label: '🚀 Project Launch / Final Handover' },
  ];

  const milestones = ms.map(m => `◆ Week ${m.w.toString().padStart(2, ' ')}  —  ${m.label}`).join('\n');

  // ── Risks ──
  const riskMap = {
    'Software Development': [
      ['HIGH',   'Scope creep due to evolving requirements',                   'Lock requirements early; formal change control process'],
      ['HIGH',   'Integration failures with third-party systems',              'Spike integrations in Phase 1; build fallback patterns'],
      ['MEDIUM', 'Key developer unavailability',                               'Cross-train team members; maintain onboarding docs'],
      ['MEDIUM', 'Performance bottlenecks under production load',              'Load test in staging before launch'],
      ['LOW',    'Design iteration delays',                                    'Set hard design freeze dates in the schedule'],
    ],
    'Marketing Campaign': [
      ['HIGH',   'Campaign messaging misaligned with audience',                'Run focus groups before creative production'],
      ['HIGH',   'Ad platform policy rejection',                               'Pre-screen creatives against platform policies'],
      ['MEDIUM', 'Budget overrun on paid media',                               'Set daily spend caps; weekly budget reviews'],
      ['MEDIUM', 'Creative production delays',                                 'Build a 1-week buffer in the production schedule'],
      ['LOW',    'Competitor counter-campaign',                                'Monitor competitive activity weekly'],
    ],
    default: [
      ['HIGH',   'Timeline overrun due to scope additions',                    'Implement change control; weekly schedule reviews'],
      ['HIGH',   'Budget overrun',                                             'Monthly budget reviews; 10% contingency reserve'],
      ['MEDIUM', 'Key resource unavailability',                                'Identify backup resources for critical roles'],
      ['MEDIUM', 'Stakeholder misalignment',                                   'Weekly updates; formal sign-off at each phase gate'],
      ['LOW',    'External dependency delays',                                 'Track all dependencies in project register'],
    ],
  };

  const riskRows = (riskMap[type] || riskMap.default)
    .map(([level, risk, mitigation]) =>
      `[${level.padEnd(6)}] ${risk}\n           Mitigation: ${mitigation}`)
    .join('\n\n');

  // ── Team Roles ──
  const roleMap = {
    'Software Development': ['Project Manager', 'Tech Lead', 'Backend Developer(s)', 'Frontend Developer(s)', 'UX/UI Designer', 'QA Engineer', 'DevOps Engineer', 'Product Owner'],
    'Marketing Campaign':   ['Project Manager', 'Marketing Strategist', 'Creative Director', 'Copywriter', 'Graphic Designer', 'Paid Media Specialist', 'Analytics Lead'],
    'Product Launch':       ['Project Manager', 'Product Manager', 'Marketing Lead', 'Sales Enablement', 'Technical Writer', 'QA Lead', 'PR/Comms Manager'],
    default:                ['Project Manager', 'Business Analyst', 'Subject Matter Expert(s)', 'Technical Lead', 'Change Manager', 'QA/Testing Lead', 'Stakeholder Liaison'],
  };

  const allRoles = roleMap[type] || roleMap.default;
  const roles = allRoles.slice(0, Math.min(teamNum, allRoles.length))
    .map((r, i) => `${(i + 1).toString().padStart(2, '0')}. ${r}`)
    .join('\n');

  // ── Deliverables ──
  const deliverableMap = {
    'Software Development': ['Signed project charter & requirements document', 'System architecture diagram', 'Functional application (all agreed features)', 'Test reports & QA sign-off documentation', 'Technical documentation & user guides', 'Post-launch support plan'],
    'Marketing Campaign':   ['Campaign strategy & brief', 'Full creative asset library', 'Launched campaigns across all agreed channels', 'Weekly performance dashboards', 'End-of-campaign report with ROI analysis'],
    'Product Launch':       ['Go-to-market strategy document', 'Sales & marketing collateral', 'Launched product (GA)', 'Press coverage & PR report', 'Post-launch metrics dashboard'],
    default:                ['Project charter & scope document', 'Detailed project schedule', 'Core deliverables per phase', 'Stakeholder progress reports', 'Final delivery & sign-off', 'Lessons-learned report'],
  };

  const deliverables = (deliverableMap[type] || deliverableMap.default)
    .map((d, i) => `${(i + 1).toString().padStart(2, '0')}. ${d}`)
    .join('\n');

  // ── Build HTML ──
  const html = `
<h3>📋 PROJECT OVERVIEW</h3>
<p><strong>Project:</strong> ${name}
<strong>Type:</strong> ${type}
<strong>Team Size:</strong> ${teamNum} people
<strong>Deadline:</strong> ${deadlineStr}
<strong>Budget:</strong> ${budgetStr}
<strong>Generated:</strong> ${today()}</p>

<h3>🎯 Project Scope</h3>
<p>${scope}</p>

<h3>🗂️ Work Breakdown Structure</h3>
<p>${wbs}</p>

<h3>📅 Timeline</h3>
<p>${timeline}</p>

<h3>🏁 Key Milestones</h3>
<p>${milestones}</p>

<h3>⚠️ Risk Register</h3>
<p>${riskRows}</p>

<h3>👥 Team Roles</h3>
<p>${roles}</p>

<h3>📦 Deliverables</h3>
<p>${deliverables}</p>

<h3>✅ Next Steps</h3>
<p>1. Schedule project kick-off meeting with all stakeholders
2. Circulate and sign project charter
3. Set up project tracking tool and communication channels
4. Confirm resource availability and onboarding
5. Begin Phase 1: Initiation & Planning</p>`;

  showOutput('planner-output', 'planner-placeholder', html);
}

// ══════════════════════════════════════════
//  STATUS REPORT GENERATOR
// ══════════════════════════════════════════
function generateStatusReport() {
  const name      = val('s-name');
  const completed = val('s-completed');
  const inprog    = val('s-inprogress');
  const blockers  = val('s-blockers');
  const nextweek  = val('s-nextweek');
  const progress  = parseInt(document.getElementById('s-progress')?.value || 50);

  if (!name || !completed || !inprog) {
    alert('Please fill in Project Name, Completed Tasks, and In-Progress Tasks before generating.');
    return;
  }

  // ── Health calculation ──
  const hasBlockers = blockers.length > 10;
  let health, healthClass, healthIcon;

  if (progress >= 70 && !hasBlockers) {
    health = 'GREEN';
    healthClass = 'health-green';
    healthIcon = '🟢';
  } else if (progress >= 40 && !hasBlockers) {
    health = 'YELLOW';
    healthClass = 'health-yellow';
    healthIcon = '🟡';
  } else if (hasBlockers && progress < 60) {
    health = 'RED';
    healthClass = 'health-red';
    healthIcon = '🔴';
  } else {
    health = 'YELLOW';
    healthClass = 'health-yellow';
    healthIcon = '🟡';
  }

  // ── Progress bar (text) ──
  const filled = Math.round(progress / 5);
  const bar = '█'.repeat(filled) + '░'.repeat(20 - filled);

  // ── Recommendations ──
  const recs = [];
  if (progress < 40)   recs.push('⚡ Progress is below expectations — schedule an immediate team sync to unblock.');
  if (hasBlockers)     recs.push('🚧 Active blockers detected — escalate to sponsor or senior stakeholder this week.');
  if (progress >= 80)  recs.push('✅ Project is in strong shape — prepare launch/handover checklist.');
  if (progress >= 50 && progress < 80) recs.push('📊 Continue momentum — ensure next week tasks are clearly assigned.');
  if (!hasBlockers)    recs.push('👍 No critical blockers — maintain current cadence.');
  recs.push('📅 Confirm all next-week tasks have owners and due dates before the week begins.');

  const recsText = recs.map((r, i) => `${i + 1}. ${r}`).join('\n');

  // ── Format task lists ──
  function formatTasks(raw) {
    return raw.split(/\n|,|;/)
      .map(t => t.trim())
      .filter(t => t.length > 2)
      .map(t => `  • ${t}`)
      .join('\n') || `  • ${raw}`;
  }

  const html = `
<h3>📊 WEEKLY STATUS REPORT</h3>
<p><strong>Project:</strong> ${name}
<strong>Report Date:</strong> ${today()}
<strong>Overall Progress:</strong> ${progress}%
<strong>[${bar}] ${progress}%</strong></p>

<h3>${healthIcon} Project Health</h3>
<p>Status: <span class="${healthClass}">${health}</span>

${health === 'GREEN'  ? '✅ Project is on track. Team is performing well and blockers are under control.' : ''}
${health === 'YELLOW' ? '⚠️ Project needs attention. Some risks or pace concerns should be addressed this week.' : ''}
${health === 'RED'    ? '🚨 Project is at risk. Immediate action required to unblock progress and recover schedule.' : ''}</p>

<h3>✅ Completed This Week</h3>
<p>${formatTasks(completed)}</p>

<h3>🔄 In Progress</h3>
<p>${formatTasks(inprog)}</p>

<h3>🚧 Blockers & Risks</h3>
<p>${blockers ? formatTasks(blockers) : '  • No critical blockers reported this week.'}</p>

<h3>📅 Next Week Plan</h3>
<p>${nextweek ? formatTasks(nextweek) : '  • To be confirmed in planning session.'}</p>

<h3>💡 Recommendations</h3>
<p>${recsText}</p>

<h3>📌 Summary</h3>
<p>This report covers the weekly status of the <strong>${name}</strong> project. Overall progress stands at <strong>${progress}%</strong>. Project health is assessed as <span class="${healthClass}">${health}</span>. ${hasBlockers ? 'There are active blockers that require immediate attention.' : 'No critical blockers are currently impacting delivery.'} The team should focus on the next-week plan and address any open risks before the next reporting cycle.</p>`;

  showOutput('status-output', 'status-placeholder', html);
}

// ══════════════════════════════════════════
//  RISK ASSESSMENT GENERATOR
// ══════════════════════════════════════════
function generateRiskAssessment() {
  const name       = val('r-name');
  const type       = val('r-type');
  const team       = val('r-team');
  const timeline   = val('r-timeline');
  const budget     = val('r-budget');
  const concerns   = val('r-concerns');
  const complexity = val('r-complexity') || 'medium';

  if (!name || !type) {
    alert('Please fill in Project Name and Project Type before generating.');
    return;
  }

  const teamNum     = parseInt(team) || 5;
  const timelineNum = parseInt(timeline) || 12;

  // ── Scoring model ──
  const complexScore  = complexity === 'high' ? 3 : complexity === 'medium' ? 2 : 1;
  const teamScore     = teamNum > 15 ? 3 : teamNum > 7 ? 2 : 1;
  const timelineScore = timelineNum > 24 ? 3 : timelineNum > 10 ? 2 : 1;
  const totalScore    = complexScore + teamScore + timelineScore;

  let overallRisk, overallClass;
  if (totalScore >= 7) { overallRisk = 'HIGH';   overallClass = 'risk-high'; }
  else if (totalScore >= 5) { overallRisk = 'MEDIUM'; overallClass = 'risk-med'; }
  else { overallRisk = 'LOW';    overallClass = 'risk-low'; }

  // ── Risk matrix ──
  const risks = [
    {
      category: 'Scope Risk',
      level: complexity === 'high' ? 'HIGH' : 'MEDIUM',
      cls: complexity === 'high' ? 'risk-high' : 'risk-med',
      desc: complexity === 'high'
        ? 'High technical complexity introduces significant scope uncertainty. Requirements may shift during execution.'
        : 'Some scope ambiguity exists. Requirements should be baselined in the planning phase.',
      mitigation: 'Conduct a formal scope baseline session. Implement a change control process with documented approvals.',
    },
    {
      category: 'Schedule Risk',
      level: timelineNum < 8 ? 'HIGH' : timelineNum < 16 ? 'MEDIUM' : 'LOW',
      cls: timelineNum < 8 ? 'risk-high' : timelineNum < 16 ? 'risk-med' : 'risk-low',
      desc: timelineNum < 8
        ? 'The timeline is aggressive. There is limited buffer for unexpected delays or rework.'
        : timelineNum < 16
        ? 'Timeline is tight but achievable with good execution discipline.'
        : 'Timeline is reasonable for the scope of work.',
      mitigation: 'Set phase-gate milestones. Build a schedule buffer of 10–15%. Review critical path weekly.',
    },
    {
      category: 'Budget Risk',
      level: budget ? 'LOW' : 'MEDIUM',
      cls: budget ? 'risk-low' : 'risk-med',
      desc: budget
        ? `Budget of $${budget} has been identified. Monitor burn rate against planned spend at each phase.`
        : 'No budget has been defined yet. Undefined budgets are a leading cause of project failure.',
      mitigation: 'Establish a formal budget with 10% contingency. Track actuals vs. plan monthly. Require approval for overruns.',
    },
    {
      category: 'Resource Risk',
      level: teamNum > 12 ? 'HIGH' : teamNum > 5 ? 'MEDIUM' : 'LOW',
      cls: teamNum > 12 ? 'risk-high' : teamNum > 5 ? 'risk-med' : 'risk-low',
      desc: teamNum > 12
        ? `Large team of ${teamNum} introduces coordination overhead, communication risk, and dependency on key individuals.`
        : teamNum > 5
        ? `Team of ${teamNum} is manageable. Ensure clear role definitions and availability confirmations.`
        : `Small focused team of ${teamNum}. Risk is key-person dependency if critical members are unavailable.`,
      mitigation: 'Document RACI matrix. Cross-train on critical functions. Confirm resource availability per phase.',
    },
    {
      category: 'Technical Risk',
      level: complexity === 'high' ? 'HIGH' : complexity === 'medium' ? 'MEDIUM' : 'LOW',
      cls: complexity === 'high' ? 'risk-high' : complexity === 'medium' ? 'risk-med' : 'risk-low',
      desc: complexity === 'high'
        ? 'High complexity signals significant technical uncertainty. New technologies or unclear architecture introduce delivery risk.'
        : complexity === 'medium'
        ? 'Moderate complexity. Some technical decisions are still to be made during execution.'
        : 'Low complexity with a familiar, well-understood technical approach.',
      mitigation: 'Run technical spikes early. Conduct architecture review with senior engineers. Document key decisions.',
    },
    {
      category: 'Stakeholder Risk',
      level: concerns.length > 50 ? 'MEDIUM' : 'LOW',
      cls: concerns.length > 50 ? 'risk-med' : 'risk-low',
      desc: concerns.length > 50
        ? `Known concerns have been identified: "${concerns.slice(0, 80)}${concerns.length > 80 ? '…' : ''}". Stakeholder alignment will need active management.`
        : 'No major stakeholder concerns flagged. Maintain regular updates to prevent misalignment.',
      mitigation: 'Schedule bi-weekly stakeholder check-ins. Distribute written status reports at each milestone.',
    },
  ];

  const riskTable = risks.map(r =>
    `┌─ ${r.category.toUpperCase()} ─────────────────────
│ Level:      <span class="${r.cls}">${r.level}</span>
│ Assessment: ${r.desc}
│ Mitigation: ${r.mitigation}
└──────────────────────────────────────────`
  ).join('\n\n');

  // ── Prioritized actions ──
  const highRisks = risks.filter(r => r.level === 'HIGH').map(r => r.category);
  const medRisks  = risks.filter(r => r.level === 'MEDIUM').map(r => r.category);

  const actions = [
    ...highRisks.map(r => `🔴 IMMEDIATE: Address ${r} before project initiation`),
    ...medRisks.map(r => `🟡 THIS WEEK: Review and plan mitigation for ${r}`),
    `🟢 ONGOING: Track all risks weekly in your project risk register`,
    `📋 Schedule a risk review meeting with the project team within 5 days`,
  ].map((a, i) => `${i + 1}. ${a}`).join('\n');

  const html = `
<h3>⚠️ RISK ASSESSMENT REPORT</h3>
<p><strong>Project:</strong> ${name}
<strong>Type:</strong> ${type}
<strong>Team:</strong> ${teamNum} people | <strong>Timeline:</strong> ${timelineNum} weeks
<strong>Generated:</strong> ${today()}</p>

<h3>📊 Overall Risk Rating</h3>
<p>Risk Score: <strong>${totalScore}/9</strong>
Overall Project Risk: <span class="${overallClass}"><strong>${overallRisk}</strong></span>

Complexity Factor: ${complexity.charAt(0).toUpperCase() + complexity.slice(1)} (${complexScore}/3)
Team Size Factor:  ${teamNum > 15 ? 'Large' : teamNum > 7 ? 'Medium' : 'Small'} (${teamScore}/3)
Timeline Factor:   ${timelineNum > 24 ? 'Long' : timelineNum > 10 ? 'Standard' : 'Short'} (${timelineScore}/3)</p>

<h3>🗂️ Risk Register</h3>
<p>${riskTable}</p>

<h3>🎯 Prioritised Action Plan</h3>
<p>${actions}</p>

<h3>📌 Risk Management Recommendations</h3>
<p>1. Create a formal Risk Register and review it at every project status meeting
2. Assign a risk owner to each identified risk
3. Define trigger conditions for each HIGH risk — what signals that the risk is materialising?
4. Establish an escalation path: who gets notified when a HIGH risk becomes an issue?
5. Review and update this assessment at each major phase gate</p>`;

  showOutput('risk-output', 'risk-placeholder', html);
}

// ══════════════════════════════════════════
//  TIMESHEET TRACKER
// ══════════════════════════════════════════

const TS_KEY = 'pmgenius_timesheet';

function tsLoad() {
  try { return JSON.parse(localStorage.getItem(TS_KEY)) || []; }
  catch { return []; }
}

function tsSave(entries) {
  localStorage.setItem(TS_KEY, JSON.stringify(entries));
}

function tsInitDate() {
  const d = document.getElementById('ts-date');
  if (d && !d.value) d.value = new Date().toISOString().slice(0, 10);
}

function addTimesheetEntry() {
  const member  = (document.getElementById('ts-member')?.value  || '').trim();
  const date    = (document.getElementById('ts-date')?.value    || '').trim();
  const project = (document.getElementById('ts-project')?.value || '').trim();
  const task    = (document.getElementById('ts-task')?.value    || '').trim();
  const hours   = parseFloat(document.getElementById('ts-hours')?.value || '0');
  const desc    = (document.getElementById('ts-desc')?.value    || '').trim();

  if (!member || !date || !project || !task || !hours) {
    alert('Please fill in: Team Member, Date, Project, Task, and Hours.');
    return;
  }
  if (hours <= 0 || hours > 24) {
    alert('Hours must be between 0.5 and 24.');
    return;
  }

  const entries = tsLoad();
  entries.push({ id: Date.now(), member, date, project, task, hours, desc });
  tsSave(entries);

  // Clear task-level fields; keep member + date for quick re-entry
  document.getElementById('ts-project').value = '';
  document.getElementById('ts-task').value    = '';
  document.getElementById('ts-hours').value   = '';
  document.getElementById('ts-desc').value    = '';

  renderTimesheet();
  showToast('✓ Timesheet entry added');
}

function deleteTimesheetEntry(id) {
  tsSave(tsLoad().filter(e => e.id !== id));
  renderTimesheet();
  showToast('Entry deleted');
}

function tsFiltered() {
  const month   = (document.getElementById('ts-filter-month')?.value   || '').trim();
  const project = (document.getElementById('ts-filter-project')?.value || '').trim();
  let entries   = tsLoad();
  if (month)   entries = entries.filter(e => e.date.startsWith(month));
  if (project) entries = entries.filter(e => e.project === project);
  return entries;
}

function renderTimesheet() {
  const all      = tsLoad();
  const filtered = tsFiltered();

  // Refresh project filter dropdown
  const projects = [...new Set(all.map(e => e.project))].sort();
  const sel = document.getElementById('ts-filter-project');
  if (sel) {
    const cur = sel.value;
    sel.innerHTML = '<option value="">All Projects</option>';
    projects.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p; opt.textContent = p;
      if (p === cur) opt.selected = true;
      sel.appendChild(opt);
    });
  }

  const totalHours = filtered.reduce((s, e) => s + e.hours, 0);
  const members    = new Set(filtered.map(e => e.member));
  const projSet    = new Set(filtered.map(e => e.project));

  const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setTxt('stat-total',    totalHours % 1 === 0 ? totalHours : totalHours.toFixed(1));
  setTxt('stat-entries',  filtered.length);
  setTxt('stat-members',  members.size);
  setTxt('stat-projects', projSet.size);

  const byMember  = {};
  const byProject = {};
  filtered.forEach(e => {
    byMember[e.member]   = (byMember[e.member]   || 0) + e.hours;
    byProject[e.project] = (byProject[e.project] || 0) + e.hours;
  });

  renderBars('ts-by-member',  byMember,  totalHours);
  renderBars('ts-by-project', byProject, totalHours);

  const tbody = document.getElementById('ts-tbody');
  const empty = document.getElementById('ts-empty');
  const table = document.getElementById('ts-table');
  if (!tbody) return;

  tbody.innerHTML = '';

  if (filtered.length === 0) {
    empty?.classList.remove('hidden');
    table?.classList.add('hidden');
    document.getElementById('ts-summary-card')?.classList.add('hidden');
    return;
  }

  empty?.classList.add('hidden');
  table?.classList.remove('hidden');

  // Daily totals for badge
  const dailyTotals = {};
  filtered.forEach(e => { dailyTotals[e.date] = (dailyTotals[e.date] || 0) + e.hours; });

  const sorted = [...filtered].sort((a, b) => b.date.localeCompare(a.date));
  let lastDate = '';
  sorted.forEach(e => {
    const tr = document.createElement('tr');
    const badge = (e.date !== lastDate)
      ? `<span class="ts-daily-badge" title="Total hours that day">${dailyTotals[e.date]}h/day</span>`
      : '';
    lastDate = e.date;
    tr.innerHTML = `
      <td class="date-cell">${formatDate(e.date)}${badge}</td>
      <td>${esc(e.member)}</td>
      <td>${esc(e.project)}</td>
      <td>${esc(e.task)}</td>
      <td class="hours-cell">${e.hours}h</td>
      <td class="desc-cell">${esc(e.desc) || '—'}</td>
      <td><button class="btn-delete" onclick="deleteTimesheetEntry(${e.id})">✕ Delete</button></td>`;
    tbody.appendChild(tr);
  });

  renderAISummary(filtered, byMember, byProject, totalHours);
}

function renderBars(containerId, data, total) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const sorted = Object.entries(data).sort((a, b) => b[1] - a[1]);
  if (sorted.length === 0) {
    el.innerHTML = '<p style="color:var(--text-muted);font-size:.82rem;margin-top:.5rem;">No data for this filter.</p>';
    return;
  }
  const max = sorted[0][1];
  el.innerHTML = sorted.map(([label, hrs]) => `
    <div class="ts-bar-row">
      <span class="ts-bar-label" title="${esc(label)}">${esc(label)}</span>
      <div class="ts-bar-track">
        <div class="ts-bar-fill" style="width:${Math.round((hrs / max) * 100)}%"></div>
      </div>
      <span class="ts-bar-val">${hrs % 1 === 0 ? hrs : hrs.toFixed(1)}h</span>
    </div>`).join('');
}

function renderAISummary(entries, byMember, byProject, total) {
  const card = document.getElementById('ts-summary-card');
  const text = document.getElementById('ts-summary-text');
  if (!card || !text || entries.length === 0) { card?.classList.add('hidden'); return; }

  const topMember  = Object.entries(byMember).sort((a, b) => b[1] - a[1])[0];
  const topProject = Object.entries(byProject).sort((a, b) => b[1] - a[1])[0];
  const days       = new Set(entries.map(e => e.date));
  const avgPerDay  = days.size ? (total / days.size).toFixed(1) : 0;
  const mCount     = Object.keys(byMember).length;
  const pCount     = Object.keys(byProject).length;

  const filterMonth = document.getElementById('ts-filter-month')?.value;
  const period = filterMonth
    ? new Date(filterMonth + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : 'the selected period';

  const flags = [];
  if (total > 160) flags.push('🔥 High-output period — consider monitoring for team burnout.');
  if (total < 40 && entries.length > 2) flags.push('⚠️ Low hours logged — verify all time has been recorded.');

  text.innerHTML = `
    <strong>✦ AI Summary — ${period}</strong><br>
    The team logged <strong>${total % 1 === 0 ? total : total.toFixed(1)} total hours</strong> across 
    <strong>${pCount} project${pCount !== 1 ? 's' : ''}</strong> and 
    <strong>${mCount} team member${mCount !== 1 ? 's' : ''}</strong>.
    ${topProject ? `The highest time was spent on <strong>${esc(topProject[0])}</strong> (${topProject[1]}h).` : ''}
    ${topMember  ? `<strong>${esc(topMember[0])}</strong> contributed the most hours with <strong>${topMember[1]}h</strong>.` : ''}
    The team averaged <strong>${avgPerDay} hours per active day</strong>.
    ${flags.length ? '<br>' + flags.join(' ') : ''}`;

  card.classList.remove('hidden');
}

function exportCSV() {
  const entries = tsFiltered();
  if (entries.length === 0) { alert('No entries to export for the current filter.'); return; }

  const month  = document.getElementById('ts-filter-month')?.value || 'all';
  const header = ['Date', 'Team Member', 'Project', 'Task', 'Hours', 'Description'];
  const csvRows = entries
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(e => [e.date, e.member, e.project, e.task, e.hours, e.desc]
      .map(v => `"${String(v || '').replace(/"/g, '""')}"`).join(','));

  const totalHours = entries.reduce((s, e) => s + e.hours, 0);
  csvRows.push([]);
  csvRows.push(['"TOTAL HOURS","","","","' + (totalHours % 1 === 0 ? totalHours : totalHours.toFixed(1)) + '",""']);

  const csv  = [header.join(','), ...csvRows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url;
  a.download = `timesheet-${month}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('✓ CSV exported');
}

function clearFilters() {
  const m = document.getElementById('ts-filter-month');
  const p = document.getElementById('ts-filter-project');
  if (m) m.value = '';
  if (p) p.value = '';
  renderTimesheet();
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// Hook into showPage to init timesheet when its tab is opened
const _origShowPage = showPage;
window.showPage = function(id) {
  _origShowPage(id);
  if (id === 'timesheet') {
    tsInitDate();
    renderTimesheet();
  }
};
