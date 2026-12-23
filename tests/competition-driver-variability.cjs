// Report individual drivers in the five matched Parkway races per difficulty.
// Usage: node tests/competition-driver-variability.cjs <results path>... [--baseline=path] [--out=folder]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const difficulties = ['Easy', 'Normal', 'Hard'];
const skills = {Easy: 'Beginner', Normal: 'Intermediate', Hard: 'Advanced'};
const seeds = [20261218, 123456, 470317, 836491, 190733];
const ids = Array.from({length: 40}, (_, id) => id);
const positions = ids.map(id => id + 1);
const playerId = 39;
const key = (difficulty, seed) => difficulty + '/' + seed;
const sorted = values => values.slice().sort((a, b) => a - b);
const range = values => Math.max(...values) - Math.min(...values);
const driverName = row => '#' + row.number + ' ' + row.name;

function resultPath(input) {
  const resolved = path.resolve(input);
  return fs.statSync(resolved).isDirectory() ? path.join(resolved, 'results.json') : resolved;
}

function indexResults(inputs) {
  const runs = new Map();
  let roster;
  for (const input of inputs) {
    const file = resultPath(input);
    const result = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const run of result.runs) {
      const race = key(run.difficulty, run.seed);
      assert(difficulties.includes(run.difficulty) && seeds.includes(run.seed), 'Unexpected race ' + race);
      assert(!runs.has(race), 'Duplicate race ' + race);
      assert.equal(run.track, 'parkway', race + ' track');
      assert.equal(run.realism, .65, race + ' realism');
      assert.equal(run.laps, 8, race + ' lap count');
      assert.equal(run.skill, skills[run.difficulty], race + ' player skill');
      assert.equal(run.gridControl, 'original', race + ' qualifying grid');
      assert(Number.isInteger(run.driverSeed), race + ' missing driver seed');
      assert.deepEqual(sorted(run.rows.map(row => row.id)), ids, race + ' roster IDs');
      assert.deepEqual(sorted(run.rows.map(row => row.startPosition)), positions, race + ' starting order');
      assert.deepEqual(sorted(run.rows.map(row => row.finishPosition)), positions, race + ' finishing order');
      const byId = new Map(run.rows.map(row => [row.id, row]));
      const identity = ids.map(id => {
        const row = byId.get(id);
        return [row.id, row.number, row.name];
      });
      if (roster) assert.deepEqual(identity, roster, race + ' roster changed');
      else roster = identity;
      const made = Array(40).fill(0);
      const lost = Array(40).fill(0);
      for (const pass of run.passes) {
        assert(byId.has(pass.passer) && byId.has(pass.passed), race + ' unknown passing driver');
        made[pass.passer]++;
        lost[pass.passed]++;
      }
      for (const row of run.rows) {
        assert.equal(row.passes, made[row.id], race + ' passes for ' + row.id);
        assert.equal(row.passedBy, lost[row.id], race + ' passes lost for ' + row.id);
      }
      runs.set(race, {run, byId});
    }
  }
  assert.equal(runs.size, 15, 'Expected five races at each of three difficulties');
  for (const difficulty of difficulties) {
    for (const seed of seeds) assert(runs.has(key(difficulty, seed)), 'Missing ' + key(difficulty, seed));
  }
  return {runs, roster};
}

function verifyPairing(candidate, baseline) {
  assert.deepEqual(candidate.roster, baseline.roster, 'Candidate and reference rosters differ');
  for (const [race, {run}] of candidate.runs) {
    const prior = baseline.runs.get(race).run;
    assert.equal(run.driverSeed, prior.driverSeed, race + ' unmatched driver seed');
  }
}

function fieldFor(result, difficulty) {
  const races = seeds.map(seed => result.runs.get(key(difficulty, seed)));
  return ids.map(id => {
    const rows = races.map(race => race.byId.get(id));
    const starts = rows.map(row => row.startPosition);
    const finishes = rows.map(row => row.finishPosition);
    const passes = rows.map(row => row.passes);
    const losses = rows.map(row => row.passedBy);
    return {
      id, number: rows[0].number, name: rows[0].name, rows,
      minStart: Math.min(...starts), maxStart: Math.max(...starts), startRange: range(starts),
      minFinish: Math.min(...finishes), maxFinish: Math.max(...finishes), finishRange: range(finishes),
      minPasses: Math.min(...passes), maxPasses: Math.max(...passes),
      minPassedBy: Math.min(...losses), maxPassedBy: Math.max(...losses),
      wins: finishes.filter(position => position === 1).length,
      top5s: finishes.filter(position => position <= 5).length
    };
  });
}

const csvEscape = value => {
  const string = String(value ?? '');
  return /[",\r\n]/.test(string) ? '"' + string.replace(/"/g, '""') + '"' : string;
};

function writeCsv(file, rows) {
  const columns = Object.keys(rows[0]);
  const lines = [columns.join(','), ...rows.map(row => columns.map(column => csvEscape(row[column])).join(','))];
  fs.writeFileSync(file, lines.join('\r\n') + '\r\n');
}

function csvDriver(difficulty, driver, prior) {
  const record = {difficulty, driverId: driver.id, carNumber: driver.number, driver: driver.name};
  for (const trait of ['qualifyingBias', 'racePhaseBias', 'tireCare', 'consistency', 'lateRace']) {
    if (driver.rows[0][trait] !== undefined) record[trait] = driver.rows[0][trait];
  }
  for (const [index, row] of driver.rows.entries()) {
    const prefix = 'R' + (index + 1) + '_' + seeds[index] + '_';
    record[prefix + 'start'] = row.startPosition;
    record[prefix + 'finish'] = row.finishPosition;
    record[prefix + 'netGain'] = row.startPosition - row.finishPosition;
    record[prefix + 'passesMade'] = row.passes;
    record[prefix + 'passesLost'] = row.passedBy;
    record[prefix + 'slingshots'] = row.boosts;
    for (const field of ['halfwayPosition', 'latePosition', 'firstHalfGain', 'secondHalfGain',
      'firstHalfFlyingLap', 'secondHalfFlyingLap', 'latePasses', 'latePassedBy', 'aggressiveLatePasses',
      'wrecks', 'lateWrecks', 'aggressiveLateWrecks', 'aiContacts', 'aiLateContacts', 'lateAggressionSeconds']) {
      if (row[field] !== undefined) record[prefix + field] = row[field];
    }
  }
  for (const column of ['minStart', 'maxStart', 'startRange', 'minFinish', 'maxFinish', 'finishRange',
    'minPasses', 'maxPasses', 'minPassedBy', 'maxPassedBy', 'wins', 'top5s']) {
    record[column] = driver[column];
  }
  if (prior) {
    record.priorStartRange = prior.startRange;
    record.priorFinishRange = prior.finishRange;
    record.priorPassesMadeRange = prior.maxPasses - prior.minPasses;
    record.priorWins = prior.wins;
  }
  return record;
}

const markdownCell = value => String(value).replace(/\|/g, '\\|');
const table = (headers, rows) => [
  '| ' + headers.map(markdownCell).join(' | ') + ' |',
  '| ' + headers.map(() => '---').join(' | ') + ' |',
  ...rows.map(row => '| ' + row.map(markdownCell).join(' | ') + ' |')
];
const describeRace = row => row.startPosition + '→' +
  (row.halfwayPosition == null ? '' : row.halfwayPosition + '→') +
  row.finishPosition + ' (+' + row.passes + '/−' + row.passedBy + ')';
const phaseAvailable = fields => fields.some(({field}) => field.some(driver => driver.rows.some(row => row.halfwayPosition != null)));
const raceSummaries = (result, difficulty) => seeds.map(seed => result.runs.get(key(difficulty, seed)).run.summary);
const nearWreckTarget = incidents => incidents >= 4 && incidents <= 6;
const finishSequence = driver => driver.rows.map(row => row.finishPosition).join(', ');
const startSequence = driver => driver.rows.map(row => row.startPosition).join(', ');
const countChanged = (field, column) => field.filter(driver => driver.id !== playerId && driver[column] > 0).length;
const winners = field => seeds.map((_, index) => field.find(driver => driver.rows[index].finishPosition === 1));
const winnerCount = field => new Set(winners(field).map(driver => driver.id)).size;
const largest = (field, column) => field.slice().sort((a, b) => b[column] - a[column] || a.id - b.id)[0];
const finishRangeCounts = field => field.filter(driver => driver.id !== playerId && driver.finishRange >= 10).length;

function biggestMover(field) {
  let result = null;
  for (const driver of field) {
    if (driver.id === playerId) continue;
    for (const [index, row] of driver.rows.entries()) {
      const gain = row.startPosition - row.finishPosition;
      if (!result || gain > result.gain) result = {driver, row, index, gain};
    }
  }
  return result;
}

// A broad passing or draft count is observable evidence of activity. Grid
// position and traffic affect opportunity, so these spot checks cannot alone
// identify the cause or prove specific tactical behaviors.
function styleChecks(field) {
  const aggression = field.find(driver => driver.number === 44);
  const patient = field.find(driver => driver.number === 24);
  const draft = field.find(driver => driver.number === 71);
  const saver = field.find(driver => driver.number === 5);
  const made = driver => driver.rows.map(row => row.passes).join('/');
  const boosts = driver => driver.rows.map(row => row.boosts ?? '–').join('/');
  const moreActive = (first, second, metric) => first.rows.filter((row, index) =>
    row[metric] > second.rows[index][metric]).length;
  return [
    driverName(aggression) + ' (aggressive) made more passes than ' + driverName(patient) +
      ' (patient defender) in ' + moreActive(aggression, patient, 'passes') +
      '/5 races (' + made(aggression) + ' vs ' + made(patient) + ').',
    driverName(draft) + ' (draft specialist) activated more slingshots than ' + driverName(saver) +
      ' (tire saver) in ' + moreActive(draft, saver, 'boosts') +
      '/5 races (' + boosts(draft) + ' vs ' + boosts(saver) + ').'
  ];
}

function reportMarkdown(fields, priorFields) {
  const lines = ['# Parkway driver variability', '',
    '65% realism, eight laps, five races per difficulty. Races follow seeds ' + seeds.join(', ') + '.', '',
    'Each driver cell shows ' + (phaseAvailable(fields) ? 'start→halfway→finish' : 'start→finish') +
    ' and committed passes made/lost. Positions include the player.', '',
    ...table(['Difficulty', ...seeds.map((_, i) => 'R' + (i + 1)), 'Distinct winners'],
      fields.map(({difficulty, field}) => {
        const previous = priorFields?.get(difficulty);
        return [difficulty, ...winners(field).map(driverName),
          previous ? winnerCount(previous) + ' → ' + winnerCount(field) : winnerCount(field)];
      })), '',
    ...table(['Difficulty', 'AI with varied starts', 'AI with varied finishes', 'AI with finish span ≥10'],
      fields.map(({difficulty, field}) => {
        const previous = priorFields?.get(difficulty);
        const label = metric => previous ? metric(previous) + ' → ' + metric(field) : metric(field);
        return [difficulty, label(drivers => countChanged(drivers, 'startRange')),
          label(drivers => countChanged(drivers, 'finishRange')), label(finishRangeCounts)];
      })), ''];
  if (priorFields) lines.push('Arrows in these two summary tables show reference → candidate.', '');
  if (fields.some(({summaries}) => summaries.some(summary => summary?.wreckIncidents !== undefined))) {
    lines.push('## Wreck and late-race counts', '',
      'Each cell lists distinct wreck incidents / crashed cars. Four to six incidents is close to the target of roughly five per race.', '',
      ...table(['Difficulty', ...seeds.map((_, i) => 'R' + (i + 1)), 'Races near five'],
        fields.map(({difficulty, summaries}) => [difficulty,
          ...summaries.map(summary => summary?.wreckIncidents === undefined ? '—' :
            summary.wreckIncidents + '/' + summary.fieldWrecks),
          summaries.filter(summary => nearWreckTarget(summary?.wreckIncidents)).length + '/5'])), '',
      'Passes made with late-aggression active', '',
      ...table(['Difficulty', ...seeds.map((_, i) => 'R' + (i + 1))],
        fields.map(({difficulty, summaries}) => [difficulty,
          ...summaries.map(summary => summary?.fieldAggressiveLatePasses ?? '—')])), '');
  }

  for (const {difficulty, field} of fields) {
    const ai = field.filter(driver => driver.id !== playerId);
    const prior = priorFields?.get(difficulty);
    const grid = largest(ai, 'startRange');
    const finish = largest(ai, 'finishRange');
    const gain = biggestMover(ai);
    const selected = new Map();
    for (const driver of [field[playerId], ...(grid.startRange > 0 ? [grid] : []), finish, gain.driver, ...winners(field),
      ...[44, 71, 5, 24, 99].map(number => field.find(driver => driver.number === number))]) {
      selected.set(driver.id, driver);
    }
    lines.push('## ' + difficulty, '',
      grid.startRange > 0
        ? '- Largest qualifying span, ' + driverName(grid) + ' (' + grid.startRange + ' places). Starts ' + startSequence(grid) + '.'
        : '- Every AI driver had the same qualifying position in all five races.',
      '- Largest finishing span, ' + driverName(finish) + ' (' + finish.finishRange + ' places). Finishes ' + finishSequence(finish) + '.',
      '- Biggest gain, ' + driverName(gain.driver) + ' in R' + (gain.index + 1) + ', ' + describeRace(gain.row) + '.', '',
      ...table(['Driver', ...seeds.map((_, i) => 'R' + (i + 1)), prior ? 'Prior → new finish span' : 'Finish span', 'Wins'],
        [...selected.values()].map(driver => [driverName(driver), ...driver.rows.map(describeRace),
          prior ? prior[driver.id].finishRange + ' → ' + driver.finishRange : driver.finishRange, driver.wins])), '',
      ...styleChecks(field).map(line => '- ' + line), '');
  }
  lines.push('The passing and slingshot counts indicate activity. Traffic and starting position also affect opportunities, so these figures alone cannot establish whether aggression, defense, line choice or tire management caused it.', '',
    'All 40 drivers appear in each difficulty CSV with race-specific positions, pass counts, slingshots, extrema and wins.');
  return lines.join('\n') + '\n';
}

const htmlEscape = value => String(value).replace(/[&<>"']/g, character =>
  ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[character]);

function dashboardPanel(difficulty, field, prior, summaries) {
  const winnerCards = winners(field).map((driver, index) => {
    const summary = summaries[index];
    const incidents = summary?.wreckIncidents;
    const wreckLine = incidents === undefined ? '' :
      '<span class="' + (nearWreckTarget(incidents) ? 'target-near' : 'target-outside') +
      '">' + incidents + ' wreck incidents · ' + summary.fieldWrecks + ' cars</span>';
    const lateLine = summary?.fieldAggressiveLatePasses === undefined ? '' :
      '<span>Late aggression: ' + summary.fieldAggressiveLatePasses + ' passes</span>';
    return '<div class="winner-card"><small>Race ' + (index + 1) + '</small><strong>' +
      htmlEscape(driverName(driver)) + '</strong><span>Started ' + driver.rows[index].startPosition + '</span>' +
      wreckLine + lateLine + '</div>';
  }).join('');
  const metrics = [
    ['Different winners', winnerCount],
    ['AI with varied starts', drivers => countChanged(drivers, 'startRange')],
    ['AI with finish span ≥10', finishRangeCounts]
  ].map(([label, measure]) => '<div><small>' + htmlEscape(label) + '</small><strong>' +
    (prior ? measure(prior) + '<span class="subtle"> → </span>' : '') + measure(field) + '</strong></div>').join('');
  const body = field.slice().sort((a, b) => b.finishRange - a.finishRange || a.number - b.number).map(driver => {
    const previous = prior?.[driver.id];
    const profile = driver.rows[0];
    const hasProfile = driver.id !== playerId && Number.isFinite(profile.qualifyingBias) && Number.isFinite(profile.racePhaseBias);
    const profileLabel = hasProfile
      ? (profile.qualifyingBias>.2?'Qualifying':profile.qualifyingBias<-.2?'Racing':'Balanced') + ' · ' +
        (profile.racePhaseBias>.2?'Second half':profile.racePhaseBias<-.2?'First half':'Even pace')
      : '';
    const profileDetail = hasProfile
      ? 'Qualifying bias ' + profile.qualifyingBias.toFixed(2) + ', race phase bias ' + profile.racePhaseBias.toFixed(2) +
        ', tire care ' + profile.tireCare.toFixed(2) + ', consistency ' + profile.consistency.toFixed(2) +
        ', late aggression ' + profile.lateRace.toFixed(2)
      : '';
    const raceCells = driver.rows.map(row => {
      const won = row.finishPosition === 1;
      const hasPhase = row.halfwayPosition != null;
      const formatLap = lap => Number.isFinite(lap) ? lap.toFixed(3) + 's' : '—';
      let tooltip = 'Start ' + row.startPosition + ', finish ' + row.finishPosition + ', ' +
        row.passes + ' passes made, ' + row.passedBy + ' passes lost, ' + row.boosts + ' slingshots';
      if (hasPhase) tooltip += ', halfway ' + row.halfwayPosition + ', at 80% ' + row.latePosition +
        ', first-half flying lap ' + formatLap(row.firstHalfFlyingLap) +
        ', second-half flying lap ' + formatLap(row.secondHalfFlyingLap) +
        ', last-fifth passes ' + row.latePasses + ', aggression contacts ' + (row.aiLateContacts ?? '—') +
        ', wrecks ' + row.wrecks;
      const checkpoint = hasPhase ? row.halfwayPosition + '<span class="subtle"> → </span>' : '';
      const phaseActivity = hasPhase ? '<div class="phase-activity">Late +' + row.latePasses +
        ' · Wrecks ' + row.wrecks + '</div>' : '';
      return '<td class="race-cell' + (won ? ' won' : '') + '" title="' + htmlEscape(tooltip) + '">' +
        '<div class="positions">' + row.startPosition + '<span class="subtle"> → </span>' + checkpoint + row.finishPosition + '</div>' +
        '<div class="passes"><span class="made">+' + row.passes + '</span> <span class="lost">−' + row.passedBy + '</span></div>' +
        phaseActivity + '</td>';
    }).join('');
    const spanCell = '<td><div class="span-value">' + (previous ? '<span class="subtle">' + previous.finishRange + ' → </span>' : '') +
      '<strong>' + driver.finishRange + '</strong></div><div class="meter"><span style="width:' +
      (driver.finishRange / 39 * 100) + '%"></span></div></td>';
    return '<tr data-number="' + driver.number + '" data-range="' + driver.finishRange + '" data-wins="' + driver.wins +
      '"' + (driver.id === playerId ? ' class="player"' : '') + '><th scope="row"><span class="car">#' +
      driver.number + '</span> ' + htmlEscape(driver.name) + (driver.id === playerId ? '<small> (player)</small>' : '') +
      (hasProfile ? '<span class="profile" title="' + htmlEscape(profileDetail) + '">' + profileLabel + '</span>' : '') +
      '</th>' + raceCells + '<td>' + driver.startRange + '</td>' + spanCell + '<td class="wins">' +
      driver.wins + '</td></tr>';
  }).join('\n');
  return '<section id="' + difficulty + '"' + (difficulty === 'Normal' ? '' : ' hidden') +
    '><div class="metrics">' + metrics + '</div><div class="winner-grid">' + winnerCards +
    '</div><div class="table-wrap" tabindex="0"><table><thead><tr><th scope="col">Driver</th>' +
    seeds.map((seed, index) => '<th scope="col">Race ' + (index + 1) + '<small>' + seed + '</small></th>').join('') +
    '<th scope="col">Start<br>span</th><th scope="col">Finish span' + (prior ? '<small>Prior → new</small>' : '') +
    '</th><th scope="col">Wins</th></tr></thead><tbody>' + body + '</tbody></table></div></section>';
}

function reportDashboard(fields, priorFields) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Parkway driver comparison</title>
<style>
:root {color-scheme:dark; font-family:Arial,sans-serif; background:#10151e; color:#eaf0f8; font-size:14px;}
* {box-sizing:border-box;}
body {margin:0 auto; max-width:1500px; padding:22px 24px 32px;}
h1 {font-size:26px; margin:0 0 6px; letter-spacing:-.5px;}
p {color:#a9b7cb; margin:0 0 16px; line-height:1.5;}
button,select {font:inherit; color:inherit; background:#1d2938; border:1px solid #42546a; border-radius:5px; padding:9px 16px;}
button {cursor:pointer;}
button[aria-selected="true"] {background:#2058a0; border-color:#83b6f7;}
button:focus-visible,select:focus-visible,.table-wrap:focus-visible {outline:2px solid #8dc7ff; outline-offset:2px;}
.controls {display:flex; justify-content:space-between; align-items:center; gap:15px; flex-wrap:wrap; margin-bottom:16px;}
.controls div {display:flex; gap:7px;}
.controls label {display:flex; align-items:center; gap:8px; color:#c3d0e2;}
.metrics {display:grid; grid-template-columns:repeat(3,1fr); gap:8px; margin-bottom:12px;}
.metrics div,.winner-card {padding:10px 13px; background:#182231; border:1px solid #35465c; border-radius:6px;}
.metrics small,.winner-card small {display:block; color:#a9b7cb; font-size:11px; margin-bottom:5px;}
.metrics strong {font-size:23px; font-variant-numeric:tabular-nums;}
.winner-grid {display:grid; grid-template-columns:repeat(5,1fr); gap:7px; margin-bottom:16px;}
.winner-card {border-left:3px solid #cfad5b;}
.winner-card strong {display:block; color:#f1d58b; margin-bottom:4px; font-size:13px;}
.winner-card span {display:block; font-size:11px; color:#a9b7cb;}
.winner-card span.target-near {color:#91ddad; margin-top:4px;}
.winner-card span.target-outside {color:#d4bd95; margin-top:4px;}
.table-wrap {max-height:68vh; overflow:auto; border:1px solid #3a4a5f; border-radius:6px;}
table {width:100%; border-collapse:separate; border-spacing:0; min-width:970px; font-variant-numeric:tabular-nums;}
thead th {position:sticky; top:0; background:#25354a; color:#d0deef; box-shadow:0 1px #42566f; z-index:2; font-weight:600;}
th,td {padding:8px 10px; text-align:center; border-bottom:1px solid #293648;}
th:first-child {text-align:left;}
thead th small {display:block; color:#b2c0d0; font-weight:400; font-size:10px; margin-top:3px;}
tbody tr:nth-child(even) {background:#17212e;}
tbody tr:hover {background:#23354b;}
tbody th {font-weight:500; white-space:nowrap;}
.car {display:inline-block; width:32px; color:#85b9f2; font-weight:700;}
tbody th small {color:#88c4ff; font-size:11px;}
.profile {display:block; font-size:10px; color:#b1c2d8; font-weight:400; margin-top:4px; padding-left:32px;}
.player {background:#1e3a58 !important;}
.race-cell {white-space:nowrap; line-height:1.25;}
.positions {font-weight:700; font-size:14px;}
.passes {font-size:11px; margin-top:3px; word-spacing:3px;}
.phase-activity {font-size:10px; color:#b1c2d8; margin-top:4px;}
.made {color:#91ddad;}
.lost {color:#f2a3a3;}
.subtle {color:#9babbe;}
.won {background:#4a3e22; color:#ffe0a1; box-shadow:inset 0 2px #c5a352;}
.span-value {white-space:nowrap;}
.meter {height:5px; margin-top:5px; background:#29394c; border-radius:4px; overflow:hidden;}
.meter span {display:block; height:100%; background:#79adee;}
.wins {font-weight:700;}
.legend {margin-top:12px;}
@media(max-width:700px) {body{padding:12px;}.winner-grid{grid-template-columns:repeat(3,1fr);}.metrics strong{font-size:18px;}}
</style>
</head>
<body>
<h1>Parkway driver comparison</h1>
<p>65% realism · 8 laps · 40 drivers · Five races at each difficulty</p>
<div class="controls"><div role="tablist" aria-label="Race difficulty">
${difficulties.map(difficulty => '<button role="tab" aria-controls="' + difficulty + '" aria-selected="' +
  (difficulty === 'Normal') + '" data-difficulty="' + difficulty + '">' + difficulty + '</button>').join('')}
</div><label>Sort by <select id="sort"><option value="range">Finish variability</option><option value="number">Car number</option><option value="wins">Race wins</option></select></label></div>
${fields.map(({difficulty, field, summaries}) => dashboardPanel(difficulty, field, priorFields?.get(difficulty), summaries)).join('\n')}
<p class="legend">Each race cell shows ${phaseAvailable(fields) ? 'starting → halfway → finishing position' : 'starting → finishing position'},
<span class="made">+passes made</span>, <span class="lost">−passes lost</span>. Gold highlights the race winner. Span is the difference between the best and worst positions over the five races.
${phaseAvailable(fields) ? 'Late passes occur after 80% of that driver’s race distance. Wrecks count individual car launches; related launches can share one incident. Green incident counts are near the target of five (four to six). Hover for lap pace and contacts.' : 'Hover over race cells for slingshots.'}</p>
<script>
const tabs = document.querySelectorAll('[data-difficulty]');
for (const tab of tabs) tab.addEventListener('click', () => {
  for (const button of tabs) {
    const selected = button === tab;
    button.setAttribute('aria-selected', String(selected));
    document.getElementById(button.dataset.difficulty).hidden = !selected;
  }
});
document.getElementById('sort').addEventListener('change', event => {
  const key = event.target.value;
  for (const body of document.querySelectorAll('tbody')) {
    const rows = Array.from(body.rows);
    rows.sort((a, b) => {
      const delta = Number(a.dataset[key]) - Number(b.dataset[key]);
      return (key === 'number' ? delta : -delta) || Number(a.dataset.number) - Number(b.dataset.number);
    });
    body.append(...rows);
  }
});
</script>
</body>
</html>`;
}

function main(args) {
  const candidates = args.filter(arg => !arg.startsWith('--'));
  if (!candidates.length) throw Error('Provide candidate results.json or its directory');
  const option = name => args.find(arg => arg.startsWith('--' + name + '='))?.slice(name.length + 3);
  const output = option('out') ?? path.dirname(resultPath(candidates[0]));
  const reference = option('baseline');
  const candidate = indexResults(candidates);
  const baseline = reference && indexResults([reference]);
  if (baseline) verifyPairing(candidate, baseline);
  const fields = difficulties.map(difficulty => ({difficulty, field: fieldFor(candidate, difficulty), summaries: raceSummaries(candidate, difficulty)}));
  const priorFields = baseline && new Map(difficulties.map(difficulty => [difficulty, fieldFor(baseline, difficulty)]));
  fs.mkdirSync(output, {recursive: true});
  const allRecords = [];
  for (const {difficulty, field} of fields) {
    const records = field.slice().sort((a, b) => a.number - b.number).map(driver =>
      csvDriver(difficulty, driver, priorFields?.get(difficulty)[driver.id]));
    writeCsv(path.join(output, difficulty.toLowerCase() + '-driver-races.csv'), records);
    allRecords.push(...records);
  }
  writeCsv(path.join(output, 'drivers-by-race.csv'), allRecords);
  const markdown = reportMarkdown(fields, priorFields);
  fs.writeFileSync(path.join(output, 'driver-variability.md'), markdown);
  fs.writeFileSync(path.join(output, 'driver-comparison.html'), reportDashboard(fields, priorFields));
  console.log(markdown);
}

if (require.main === module) main(process.argv.slice(2));
