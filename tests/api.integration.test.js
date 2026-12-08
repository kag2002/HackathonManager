import test from 'node:test';
import assert from 'node:assert/strict';
import { createHackosServer } from '../src/server.js';
import { seedDatabase } from '../src/db/seed.js';

class TestClient {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
    this.cookie = '';
  }
  async req(method, path, body) {
    const headers = {};
    if (this.cookie) headers.Cookie = this.cookie;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const resp = await fetch(this.baseUrl + path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
    const setCookie = resp.headers.get('set-cookie');
    if (setCookie) {
      const pair = setCookie.split(';')[0];
      this.cookie = pair.endsWith('=') ? '' : pair;
    }
    const contentType = resp.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await resp.json() : await resp.text();
    return { status: resp.status, headers: resp.headers, data };
  }
  async login(loginId, password) {
    return this.req('POST', '/api/auth/login', { loginId, password });
  }
}

let app;
let baseUrl;

test.before(async () => {
  app = createHackosServer({ dbPath: ':memory:' });
  seedDatabase(app.db, { reset: true, includeRealK5Csv: false });
  await new Promise(resolve => app.server.listen(0, '127.0.0.1', resolve));
  const { port } = app.server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

test.after(async () => {
  await app.close();
});

test('AUTH-01: unauthenticated access returns 401; login/logout works with HttpOnly cookie', async () => {
  const c = new TestClient(baseUrl);
  const unauth = await c.req('GET', '/api/overview');
  assert.equal(unauth.status, 401);

  const bad = await c.login('khang.le@vinuni.edu.vn', 'WRONG');
  assert.equal(bad.status, 401);

  const ok = await c.login('khang.le@vinuni.edu.vn', 'HK5-ADMIN');
  assert.equal(ok.status, 200);
  assert.equal(ok.data.effectiveUser.roleKey, 'admin');

  const ov = await c.req('GET', '/api/overview');
  assert.equal(ov.status, 200);
  assert.ok(ov.data.roomsTotal >= 7);

  await c.req('POST', '/api/auth/logout');
  const afterOut = await c.req('GET', '/api/overview');
  assert.equal(afterOut.status, 401);
});

test('RBAC-01, RBAC-02, RBAC-03: strict role isolation & Admin-only View-As impersonation', async () => {
  const member = new TestClient(baseUrl);
  await member.login('2A202603668', 'HK5-8492'); // Hồ Quốc Toản (member)

  // Member cannot read internal coach-judge channel
  const chDeny = await member.req('GET', '/api/comms/messages?channel=coach-judge');
  assert.equal(chDeny.status, 403);

  // Member cannot impersonate
  const impDeny = await member.req('POST', '/api/auth/impersonate', { targetUserId: 'A1' });
  assert.equal(impDeny.status, 403);

  // Member cannot edit milestones, register team, submit cluster ballot, or create FAQs
  assert.equal((await member.req('PUT', '/api/milestones/M1', { data: { slice: 'Hack' } })).status, 403);
  assert.equal((await member.req('POST', '/api/voting/cluster-ballot', { allocations: { T1: 0, T2: 100 } })).status, 403);
  assert.equal((await member.req('POST', '/api/faqs', { category: 'Test', q: 'Q?', a: 'A!' })).status, 403);

  // Admin can impersonate member -> effectiveUser switches -> restricted endpoints enforce member's RBAC!
  const admin = new TestClient(baseUrl);
  await admin.login('khang.le@vinuni.edu.vn', 'HK5-ADMIN');
  const impOn = await admin.req('POST', '/api/auth/impersonate', { targetUserId: 'A9' });
  assert.equal(impOn.status, 200);
  assert.equal(impOn.data.impersonating, true);
  assert.equal(impOn.data.effectiveUser.id, 'A9');
  assert.equal((await admin.req('GET', '/api/comms/messages?channel=coach-judge')).status, 403);

  // Exit impersonation back to admin
  const impOff = await admin.req('POST', '/api/auth/impersonate', { targetUserId: null });
  assert.equal(impOff.data.impersonating, false);
  assert.equal(impOff.data.effectiveUser.roleKey, 'admin');
  assert.equal((await admin.req('GET', '/api/comms/messages?channel=coach-judge')).status, 200);
});

test('TEAM-01: team registration rejects conflicts and auto-creates 4 loginable accounts', async () => {
  const admin = new TestClient(baseUrl);
  await admin.login('khang.le@vinuni.edu.vn', 'HK5-ADMIN');

  // Cross-team conflict with T2 leader (2A202603683)
  const conflict = await admin.req('POST', '/api/teams/register', {
    teamId: 'T_NEW_TEST',
    teamName: 'NewSquad',
    cohort: 'Khối L3A',
    members: [
      { name: 'Leader New', studentId: '2A202603683' },
      { name: 'M2', studentId: '2A202699002' },
      { name: 'M3', studentId: '2A202699003' },
      { name: 'M4', studentId: '2A202699004' }
    ]
  });
  assert.equal(conflict.status, 400);
  assert.equal(conflict.data.code, 'CROSS_TEAM_CONFLICT');

  // Valid 4 distinct members -> returns 4 accounts, member 2 can immediately log in!
  const reg = await admin.req('POST', '/api/teams/register', {
    teamId: 'T_NEW_OK',
    teamName: 'SpecSquad',
    cohort: 'Khối L3A',
    members: [
      { name: 'Nguyễn Văn Nhất', studentId: '2A202699101' },
      { name: 'Trần Thị Nhì', studentId: '2A202699102' },
      { name: 'Lê Văn Ba', studentId: '2A202699103' },
      { name: 'Phạm Thị Tư', studentId: '2A202699104' }
    ]
  });
  assert.equal(reg.status, 200);
  assert.equal(reg.data.generatedAccounts.length, 4);

  const mem2Cred = reg.data.generatedAccounts[1];
  const mem2Client = new TestClient(baseUrl);
  const memLogin = await mem2Client.login(mem2Cred.loginId, mem2Cred.password);
  assert.equal(memLogin.status, 200);
  assert.equal(memLogin.data.effectiveUser.roleKey, 'member');
});

test('M2-LOCK-01: M2 passCriteria is hard-locked (409), unlocked fields create revision v2', async () => {
  const leader = new TestClient(baseUrl);
  await leader.login('2A202603487', 'HK5-4870');

  const lockedAttempt = await leader.req('PUT', '/api/milestones/M2', {
    data: { passCriteria: 'Cố tình hạ chuẩn xuống 10%' }
  });
  assert.equal(lockedAttempt.status, 409);
  assert.equal(lockedAttempt.data.code, 'LOCKED_FIELD');

  const unlockedOk = await leader.req('PUT', '/api/milestones/M2', {
    data: { evidencePlan: 'Khảo sát 25 giáo viên và phỏng vấn sâu 5 người ngoài nhóm.' },
    note: 'Bổ sung số lượng giáo viên khảo sát'
  });
  assert.equal(unlockedOk.status, 200);
  assert.equal(unlockedOk.data.version, 2);

  const ms = await leader.req('GET', '/api/milestones');
  assert.equal(ms.data.milestones.M2.version, 2);
  assert.equal(ms.data.milestones.M2.history.length, 2);
});

test('VOTE-01 & BALLOT-01: self-vote forbidden on People\'s Choice & Cluster Ballot sum=100 enforced', async () => {
  const leader = new TestClient(baseUrl);
  await leader.login('2A202603487', 'HK5-4870'); // Team T1 (4Changlinhngựlâm = PC1)

  const selfVote = await leader.req('POST', '/api/voting/peoples-choice', { candidateId: 'PC1' });
  assert.equal(selfVote.status, 400);
  assert.equal(selfVote.data.code, 'SELF_VOTE_FORBIDDEN');

  const okVote = await leader.req('POST', '/api/voting/peoples-choice', { candidateId: 'PC2' });
  assert.equal(okVote.status, 200);
  const changeVote = await leader.req('POST', '/api/voting/peoples-choice', { candidateId: 'PC4' });
  assert.equal(changeVote.status, 200);

  const summary = await leader.req('GET', '/api/voting/summary');
  assert.equal(summary.data.myPeoplesChoiceId, 'PC4');

  // Cluster ballot checks (dynamic real cluster teams for T1)
  const ballotMeta = await leader.req('GET', '/api/voting/cluster-ballot');
  assert.equal(ballotMeta.status, 200);
  const peers = ballotMeta.data.teams.filter(t => !t.isSelf);
  assert.ok(peers.length >= 2, 'T1 must have at least 2 peer teams in its cluster');
  const p1 = peers[0].key;
  const p2 = peers[1].key;

  assert.equal((await leader.req('POST', '/api/voting/cluster-ballot', { allocations: { [p1]: 50, T1: 0, [p2]: 20 } })).status, 400);
  assert.equal((await leader.req('POST', '/api/voting/cluster-ballot', { allocations: { [p1]: 50, T1: 50 } })).status, 400);
  assert.equal((await leader.req('POST', '/api/voting/cluster-ballot', { allocations: { FAKE_TEAM: 100, T1: 0 } })).status, 400);
  assert.equal((await leader.req('POST', '/api/voting/cluster-ballot', { allocations: { [p1]: 60, [p2]: 40, T1: 0 } })).status, 200);
});

test('SURVEY-01: survey submission awards contribution points and blocks duplicates (409)', async () => {
  const leader = new TestClient(baseUrl);
  await leader.login('2A202603487', 'HK5-4870');

  const before = (await leader.req('GET', '/api/contributions')).data.contributions.find(c => c.loginId === '2A202603487').points;

  const missingReq = await leader.req('POST', '/api/surveys/S1/submit', { answers: { S1_q1: 5 } });
  assert.equal(missingReq.status, 400);

  const ok = await leader.req('POST', '/api/surveys/S1/submit', {
    answers: { S1_q1: 5, S1_q2: 'Cổng nộp bài & Kiểm tra liên kết', S1_q3: 'Rất hữu ích!' }
  });
  assert.equal(ok.status, 201);
  assert.equal(ok.data.pointsAwarded, 2);

  const dup = await leader.req('POST', '/api/surveys/S1/submit', {
    answers: { S1_q1: 4, S1_q2: 'Chia phòng & Sơ đồ chỗ ngồi' }
  });
  assert.equal(dup.status, 409);

  const after = (await leader.req('GET', '/api/contributions')).data.contributions.find(c => c.loginId === '2A202603487').points;
  assert.equal(after, before + 2);
});

test('ACK-01: mandatory read-receipt updates user badge and Admin Unread Radar + reminder counter', async () => {
  const admin = new TestClient(baseUrl);
  await admin.login('khang.le@vinuni.edu.vn', 'HK5-ADMIN');

  // Admin sends reminder to A9 (Hồ Quốc Toản)
  const rem = await admin.req('POST', '/api/announcements/mandatory/MA1/remind', { userId: 'A9' });
  assert.equal(rem.status, 200);
  assert.equal(rem.data.remindedCount, 1);

  const member = new TestClient(baseUrl);
  await member.login('2A202603668', 'HK5-8492');
  const meBefore = await member.req('GET', '/api/auth/me');
  assert.equal(meBefore.data.unreadMandatoryCount, 1);

  // Member clicks "Tôi đã đọc & nắm rõ"
  const ack = await member.req('POST', '/api/announcements/mandatory/MA1/ack');
  assert.equal(ack.status, 200);

  const meAfter = await member.req('GET', '/api/auth/me');
  assert.equal(meAfter.data.unreadMandatoryCount, 0);

  // Verify A9 moved to readUsers in Admin's Unread Radar
  const radar = await admin.req('GET', '/api/announcements/mandatory');
  const ma1 = radar.data.announcements.find(a => a.id === 'MA1');
  assert.ok(ma1.readUsers.some(u => u.id === 'A9'));
  assert.ok(!ma1.unreadUsers.some(u => u.id === 'A9'));
});

test('CHECKLIST-01, ROOM-01, JUDGE-01, FINALS-01 & EXPORT-01 persistence & accuracy', async () => {
  const judge = new TestClient(baseUrl);
  await judge.login('duc.nm@vinuni.edu.vn', 'BGK-7721');

  // Judge rubric cap check + save
  assert.equal((await judge.req('POST', '/api/judge/scores', { teamName: 'Spiritup', pain: 99, ai: 20, eval: 20, pitch: 15 })).status, 400);
  assert.equal((await judge.req('POST', '/api/judge/scores', { teamName: 'Spiritup', pain: 22, ai: 26, eval: 21, pitch: 18 })).status, 200);

  // Checklist isolation: judge ticks jg2 -> judge sees done, another judge A7 still sees undone
  await judge.req('PATCH', '/api/checklists/jg2', { done: true });
  const jCl = await judge.req('GET', '/api/checklists');
  assert.equal(jCl.data.items.find(i => i.id === 'jg2').done, true);

  const judge2 = new TestClient(baseUrl);
  await judge2.login('anh.pl@vinuni.edu.vn', 'BGK-9015');
  const j2Cl = await judge2.req('GET', '/api/checklists');
  assert.equal(j2Cl.data.items.find(i => i.id === 'jg2').done, false);

  // Room config persistence & Export UTF-8 BOM CSV
  const admin = new TestClient(baseUrl);
  await admin.login('khang.le@vinuni.edu.vn', 'HK5-ADMIN');
  const rmPatch = await admin.req('PATCH', '/api/rooms/H209', { shape: 'ushape', totalSeats: 160, bufferSeats: 20, zoneCount: 6 });
  assert.equal(rmPatch.status, 200);
  assert.equal(rmPatch.data.room.shape, 'ushape');

  const csvRawResp = await fetch(baseUrl + '/api/exports/contributions.csv', { headers: { Cookie: admin.cookie } });
  assert.equal(csvRawResp.status, 200);
  assert.ok((csvRawResp.headers.get('content-type') || '').includes('text/csv'));
  const csvBytes = new Uint8Array(await csvRawResp.arrayBuffer());
  assert.deepEqual(Array.from(csvBytes.slice(0, 3)), [0xEF, 0xBB, 0xBF], 'CSV must begin with UTF-8 BOM for Vietnamese Excel compatibility');
  assert.ok(Buffer.from(csvBytes.slice(3)).toString('utf8').startsWith('Mã học viên'));

  const jsonRep = await admin.req('GET', '/api/exports/winners-report.json');
  assert.equal(jsonRep.status, 200);
  assert.equal(jsonRep.data.event, 'Mini Hackathon AI Khóa 5');
});

test('QC-P0-1 & P0-2: credential masking, strict /api/accounts admin-only, team register IDOR & auto-milestones', async () => {
  const judge = new TestClient(baseUrl);
  await judge.login('duc.nm@vinuni.edu.vn', 'BGK-7721');
  assert.equal((await judge.req('GET', '/api/accounts')).status, 403);

  const admin = new TestClient(baseUrl);
  await admin.login('khang.le@vinuni.edu.vn', 'HK5-ADMIN');
  const accList = await admin.req('GET', '/api/accounts');
  assert.equal(accList.status, 200);
  const adminRow = accList.data.accounts.find(a => a.id === 'A1');
  assert.notEqual(adminRow.tempPass, 'HK5-ADMIN', 'Admin password must never leak in API payload');

  // Member viewing /api/teams/my must NOT see other teammates' passwords
  const member = new TestClient(baseUrl);
  await member.login('2A202603668', 'HK5-8492');
  const myTeam = await member.req('GET', '/api/teams/my');
  assert.equal(myTeam.status, 200);
  const leaderCard = myTeam.data.team.generatedAccounts.find(m => m.role === 'Nhóm trưởng');
  assert.equal(leaderCard.password, 'Đã cấp riêng cho thành viên');

  // Leader of T1 cannot overwrite T2 (IDOR blocked with 403)
  const leaderT1 = new TestClient(baseUrl);
  await leaderT1.login('2A202603487', 'HK5-4870');
  const idorReg = await leaderT1.req('POST', '/api/teams/register', {
    teamId: 'T2',
    teamName: 'Hijacked',
    cohort: 'Khối L3A',
    members: [
      { name: 'A', studentId: '2A202603487' },
      { name: 'B', studentId: '2A202688002' },
      { name: 'C', studentId: '2A202688003' },
      { name: 'D', studentId: '2A202688004' }
    ]
  });
  assert.equal(idorReg.status, 403);

  // Leader of T2 (A12) has 4 auto-seeded milestones and can fetch them cleanly
  const leaderT2 = new TestClient(baseUrl);
  await leaderT2.login('2A202603683', 'HK5-6830');
  const t2Ms = await leaderT2.req('GET', '/api/milestones');
  assert.equal(t2Ms.status, 200);
  assert.ok(t2Ms.data.milestones.M1 && t2Ms.data.milestones.M4);
  // Leader T2 cannot read T1's milestones (IDOR blocked)
  assert.equal((await leaderT2.req('GET', '/api/milestones?teamId=T1')).status, 403);
});

test('QC-P0-3 & P0-5: room-scoped RBAC on rooms/warroom/finals & malformed cookie/JSON safety', async () => {
  const rlH209 = new TestClient(baseUrl);
  const rlLogin = await rlH209.login('ha.tran@vinuni.edu.vn', 'HLV-2091');
  assert.equal(rlLogin.status, 200);

  // Room Lead H209 CANNOT modify C401 room, C401 warroom, or D305 finals audit
  assert.equal((await rlH209.req('PATCH', '/api/rooms/C401', { shape: 'theater', totalSeats: 200, bufferSeats: 20, zoneCount: 7 })).status, 403);
  assert.equal((await rlH209.req('PATCH', '/api/warroom', { roomCode: 'C401', tieBreakStep: 2 })).status, 403);
  assert.equal((await rlH209.req('PATCH', '/api/finals/audit/1', { excluded: true })).status, 403);

  // Malformed percent-encoded cookie must NOT crash server (returns clean 401)
  const badCookieResp = await fetch(baseUrl + '/api/overview', { headers: { Cookie: 'hackos_sid=%ZZ%E0%A4%A' } });
  assert.equal(badCookieResp.status, 401);

  // Non-object JSON body (array / null) must return clean 400 INVALID_JSON
  const arrBodyResp = await fetch(baseUrl + '/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '[1,2,3]'
  });
  assert.equal(arrBodyResp.status, 400);
});

test('QC-P1-1, P1-3 & P1-4: survey RBAC & anti-farming, milestone URL scheme check & unified quality score', async () => {
  const member = new TestClient(baseUrl);
  await member.login('2A202603668', 'HK5-8492');
  // Member cannot create surveys
  assert.equal((await member.req('POST', '/api/surveys', {
    title: 'Spam Survey', target: 'Tất cả', questions: [{ type: 'text', label: 'Q?' }]
  })).status, 403);

  // Leader creates survey -> cannot self-submit to farm contribution points
  const leader = new TestClient(baseUrl);
  await leader.login('2A202603487', 'HK5-4870');
  const created = await leader.req('POST', '/api/surveys', {
    title: 'Khảo sát UX đội nhà',
    audience: 'Học viên',
    questions: [{ type: 'text', text: 'Nhận xét?', required: true }]
  });
  assert.equal(created.status, 201);
  const sid = created.data.id;
  const qid = `${sid}_q1`;
  const selfSub = await leader.req('POST', `/api/surveys/${sid}/submit`, { answers: { [qid]: 'Tự điền' } });
  assert.equal(selfSub.status, 400);
  assert.equal(selfSub.data.code, 'SELF_SURVEY_FORBIDDEN');

  // Milestone M4 rejects javascript: URL
  const badUrl = await leader.req('PUT', '/api/milestones/M4', {
    data: { slideUrl: 'javascript:alert(1)' }
  });
  assert.equal(badUrl.status, 400);
  assert.equal(badUrl.data.code, 'INVALID_URL');

  // Unified qualityScore between /api/overview and /api/quality/insights
  const admin = new TestClient(baseUrl);
  await admin.login('khang.le@vinuni.edu.vn', 'HK5-ADMIN');
  const ov = await admin.req('GET', '/api/overview');
  const qi = await admin.req('GET', '/api/quality/insights');
  assert.equal(ov.data.qualityScore, qi.data.kpis.overallScore);
});

test('UX-Wave1-P0: masked credentials + audited reveal, read-only impersonation guard, blind voting, 0-init ballot, blank judge desk, finals lock, clean stage & ranked search', async () => {
  const admin = new TestClient(baseUrl);
  await admin.login('khang.le@vinuni.edu.vn', 'HK5-ADMIN');

  // 1. TK-01 P0: All accounts mask tempPass in GET /api/accounts; audited reveal endpoint returns real temp password
  const accs = await admin.req('GET', '/api/accounts');
  assert.equal(accs.status, 200);
  const stuAcc = accs.data.accounts.find(a => a.loginId === '2A202603487');
  assert.equal(stuAcc.tempPass, 'Đã bảo mật');
  const revealed = await admin.req('POST', `/api/accounts/${stuAcc.id}/reveal-password`, {});
  assert.equal(revealed.status, 200);
  assert.equal(revealed.data.password, 'HK5-4870');

  // 2. XN-01 P0: Read-only impersonation blocks mutating requests until allowWrite is explicitly toggled
  const imp = await admin.req('POST', '/api/auth/impersonate', { targetUserId: stuAcc.id });
  assert.equal(imp.status, 200);
  assert.equal(imp.data.impersonating, true);
  assert.equal(imp.data.allowImpersonateWrite, false);
  const blockedWrite = await admin.req('POST', '/api/comms/messages', { channel: 'student-coach', text: 'Should be blocked' });
  assert.equal(blockedWrite.status, 403);
  assert.equal(blockedWrite.data.code, 'IMPERSONATE_READONLY');
  const enableW = await admin.req('POST', '/api/auth/impersonate', { toggleWrite: true, allowWrite: true });
  assert.equal(enableW.status, 200);
  assert.equal(enableW.data.allowImpersonateWrite, true);
  const allowedWrite = await admin.req('POST', '/api/comms/messages', { channel: 'student-coach', text: 'Allowed after explicit toggle' });
  assert.equal(allowedWrite.status, 201);
  const disableW = await admin.req('POST', '/api/auth/impersonate', { toggleWrite: true, allowWrite: false });
  assert.equal(disableW.data.allowImpersonateWrite, false);
  assert.equal((await admin.req('POST', '/api/comms/messages', { channel: 'student-coach', text: 'Blocked again' })).status, 403);
  await admin.req('POST', '/api/auth/impersonate', { targetUserId: null });

  // 3. BC-01 P0: Blind People's Choice hides live vote counts from students until Admin reveals
  const student = new TestClient(baseUrl);
  await student.login('2A202603668', 'HK5-8492');
  const blindSummary = await student.req('GET', '/api/voting/summary');
  assert.equal(blindSummary.status, 200);
  assert.equal(blindSummary.data.hideLiveCounts, true);
  assert.ok(blindSummary.data.peoplesChoice.every(c => c.votes === null));
  const adminVoting = await admin.req('GET', '/api/voting/summary');
  assert.equal(adminVoting.data.hideLiveCounts, false);
  assert.ok(adminVoting.data.peoplesChoice.every(c => typeof c.votes === 'number'));

  // 4. PV-01 P0: Unsubmitted cluster ballot starts at 0 (no equal-split bias)
  const leaderT2 = new TestClient(baseUrl);
  await leaderT2.login('2A202603683', 'HK5-6830');
  const cb = await leaderT2.req('GET', '/api/voting/cluster-ballot');
  assert.equal(cb.status, 200);
  assert.equal(cb.data.submitted, false);
  const initSum = Object.values(cb.data.allocations).reduce((a, b) => a + Number(b), 0);
  assert.equal(initSum, 0, 'Unsubmitted cluster ballot must start at 0 points');

  // 5. BG-01 P0: Un-scored finalist starts BLANK (null) on Judge Desk
  const judge2 = new TestClient(baseUrl);
  await judge2.login('anh.pl@vinuni.edu.vn', 'BGK-9015');
  const jd = await judge2.req('GET', '/api/judge/scores');
  assert.equal(jd.status, 200);
  const unscored = jd.data.finalists.find(f => !f.score.saved);
  assert.ok(unscored, 'Expected at least one un-scored finalist');
  assert.equal(unscored.score.pain, null);
  assert.equal(unscored.score.ai, null);
  assert.equal(unscored.score.eval, null);
  assert.equal(unscored.score.pitch, null);

  // 6. KT-01 P0: Multi-room Finals Audit + Lock room blocks further PATCH with 409 FINALS_LOCKED
  const faC401 = await admin.req('GET', '/api/finals/audit?room=C401');
  assert.equal(faC401.status, 200);
  assert.equal(faC401.data.locked, true);
  const lockedPatch = await admin.req('PATCH', `/api/finals/audit/${faC401.data.ballots[0].id}`, { excluded: true, reason: 'Try after lock' });
  assert.equal(lockedPatch.status, 409);
  assert.equal(lockedPatch.data.code, 'FINALS_LOCKED');

  // 7. MC-01 P0: Stage winners contain clean public product & never leak internal diagnostic_note
  const wr = await admin.req('GET', '/api/warroom?room=H209');
  assert.equal(wr.status, 200);
  assert.ok(wr.data.winners.length === 3);
  for (const w of wr.data.winners) {
    assert.ok(!/Quá tải|Hòa điểm|Trùng Mã|Trùng tên|diagnostic|Cần xử lý/i.test(w.product), `Stage winner leaked internal note: ${w.product}`);
  }

  // 8. TN-01: Global Search ranks exact room match H209 first
  const sr = await admin.req('GET', '/api/search?q=H209');
  assert.equal(sr.status, 200);
  assert.ok(sr.data.results.length > 0);
  assert.equal(sr.data.results[0].kind, 'Phòng thi');
  assert.ok(sr.data.results[0].title.includes('H209'));
});

test('ROOM-GRID-01: custom Word-style grid floor-plan & circular room persistence + validation', async () => {
  const admin = new TestClient(baseUrl);
  await admin.login('khang.le@vinuni.edu.vn', 'HK5-ADMIN');

  // 1. Preset "circle" generates 5x4 round arena layout with cut corners
  const circleRes = await admin.req('PATCH', '/api/rooms/H201', { shape: 'circle', zoneCount: 6 });
  assert.equal(circleRes.status, 200);
  assert.equal(circleRes.data.room.shape, 'circle');
  assert.equal(circleRes.data.room.layout.frame, 'round');
  assert.equal(circleRes.data.room.layout.cols, 5);
  assert.equal(circleRes.data.room.layout.rows, 4);

  // 2. Custom painted grid layout persists & auto-syncs zoneCount
  const customCells = [
    { r: 0, c: 0, type: 'empty' }, { r: 0, c: 1, type: 'zone' }, { r: 0, c: 2, type: 'empty' },
    { r: 1, c: 0, type: 'zone' },  { r: 1, c: 1, type: 'stage', label: 'Sân khấu giữa' }, { r: 1, c: 2, type: 'zone' },
    { r: 2, c: 0, type: 'empty' }, { r: 2, c: 1, type: 'judge', label: 'Ban Giám Khảo' }, { r: 2, c: 2, type: 'empty' }
  ];
  const customRes = await admin.req('PATCH', '/api/rooms/H201', {
    shape: 'custom',
    layout: { rows: 3, cols: 3, frame: 'round', cells: customCells }
  });
  assert.equal(customRes.status, 200);
  assert.equal(customRes.data.room.zoneCount, 3);
  assert.equal(customRes.data.room.layout.cells.filter(c => c.type === 'zone').length, 3);

  // 3. Supports up to 15x15 large circular/arena grid
  const bigRes = await admin.req('PATCH', '/api/rooms/H201', {
    shape: 'custom',
    layout: {
      rows: 15, cols: 15, frame: 'round',
      cells: [
        { r: 0, c: 7, type: 'zone' },
        { r: 7, c: 7, type: 'stage', label: 'Sân khấu trung tâm' },
        { r: 14, c: 7, type: 'zone' }
      ]
    }
  });
  assert.equal(bigRes.status, 200);
  assert.equal(bigRes.data.room.layout.rows, 15);
  assert.equal(bigRes.data.room.layout.cols, 15);
  assert.equal(bigRes.data.room.zoneCount, 2);

  // 4. Rejects invalid grid (0 zones or > 15x15)
  const noZone = await admin.req('PATCH', '/api/rooms/H201', {
    layout: { rows: 2, cols: 2, frame: 'rect', cells: [{ r: 0, c: 0, type: 'stage' }] }
  });
  assert.equal(noZone.status, 400);
  assert.equal(noZone.data.code, 'NO_ZONE_IN_LAYOUT');

  const tooBig = await admin.req('PATCH', '/api/rooms/H201', {
    layout: { rows: 16, cols: 16, frame: 'rect', cells: [{ r: 0, c: 0, type: 'zone' }] }
  });
  assert.equal(tooBig.status, 400);
  assert.equal(tooBig.data.code, 'INVALID_GRID_SIZE');
});

test('R2-UX-OVERHAUL: activation flow, change-password, lookup-room, stable zoneIdx, survey stats, personal checklist, warroom incident resolve & finals lock guard', async () => {
  const admin = new TestClient(baseUrl);
  await admin.login('khang.le@vinuni.edu.vn', 'HK5-ADMIN');

  // 1. Public quick room lookup without login (R2-DN-04)
  const pubClient = new TestClient(baseUrl);
  const lookupOk = await pubClient.req('GET', '/api/public/lookup-room?studentId=2A202603487');
  assert.equal(lookupOk.status, 200);
  assert.equal(lookupOk.data.roomCode, 'H209');
  assert.ok(lookupOk.data.teamName);

  // 2. Stable zoneIdx preservation when adding a new zone above an existing zone (R2-LUOI-01)
  const stableRes = await admin.req('PATCH', '/api/rooms/H201', {
    shape: 'custom',
    layout: {
      rows: 3, cols: 3, frame: 'rect',
      cells: [
        { r: 0, c: 0, type: 'zone' },            // brand-new -> should get lowest unused idx (0)
        { r: 2, c: 2, type: 'zone', zoneIdx: 2 } // existing zoneIdx=2 -> MUST stay 2!
      ]
    }
  });
  assert.equal(stableRes.status, 200);
  const z2Cell = stableRes.data.room.layout.cells.find(c => c.r === 2 && c.c === 2);
  const z0Cell = stableRes.data.room.layout.cells.find(c => c.r === 0 && c.c === 0);
  assert.equal(z2Cell.zoneIdx, 2, 'Existing zoneIdx=2 must be preserved');
  assert.equal(z0Cell.zoneIdx, 0, 'New zone cell should receive lowest unused zoneIdx=0');

  // 3. Real activation link & password activation flow (R2-KH-01..02)
  const leaderT1 = new TestClient(baseUrl);
  await leaderT1.login('2A202603487', 'HK5-4870');
  const myTeam = await leaderT1.req('GET', '/api/teams/my');
  assert.equal(myTeam.status, 200);
  const unactCard = myTeam.data.team.generatedAccounts.find(a => !a.activated && a.activationUrl && a.activationUrl.includes('?activate='));
  assert.ok(unactCard, 'Expected an unactivated teammate with real ?activate=<token> URL');
  const token = new URL('http://localhost' + unactCard.activationUrl).searchParams.get('activate');
  const checkTok = await pubClient.req('GET', '/api/auth/activation?token=' + encodeURIComponent(token));
  assert.equal(checkTok.status, 200);
  assert.equal(checkTok.data.valid, true);
  assert.equal(checkTok.data.loginId, unactCard.loginId);
  const actDone = await pubClient.req('POST', '/api/auth/activate', { token, password: 'NewSafePassword123' });
  assert.equal(actDone.status, 200);
  assert.equal(actDone.data.effectiveUser.loginId, unactCard.loginId);

  // 4. Personal checklist CRUD (R2-CK-05)
  const addPt = await leaderT1.req('POST', '/api/checklists/personal', { title: 'Mang dây chuyển HDMI' });
  assert.equal(addPt.status, 201);
  const ptId = addPt.data.id;
  const clAfterAdd = await leaderT1.req('GET', '/api/checklists');
  assert.ok(clAfterAdd.data.personalTasks.some(t => t.id === ptId));
  assert.equal((await leaderT1.req('PATCH', '/api/checklists/personal/' + ptId, { done: true })).status, 200);
  assert.equal((await leaderT1.req('DELETE', '/api/checklists/personal/' + ptId)).status, 200);

  // 5. Surveys return per-question stats & availableRooms in voting summary (R2-KS-01, R2-BC-08)
  const surv = await admin.req('GET', '/api/surveys');
  assert.equal(surv.status, 200);
  const s1 = surv.data.surveys.find(s => s.id === 'S1');
  assert.ok(s1 && s1.questions.some(q => q.ratingDist || q.stats));
  const voteSum = await admin.req('GET', '/api/voting/summary');
  assert.equal(voteSum.status, 200);
  assert.ok(Array.isArray(voteSum.data.availableRooms) && voteSum.data.availableRooms.includes('D305') && !voteSum.data.availableRooms.includes('B102'));

  // 6. Warroom incident resolve (R2-DH-11)
  const incAdd = await admin.req('POST', '/api/warroom/incidents', { roomCode: 'H209', severity: 'Cao', note: 'Mất tín hiệu máy chiếu' });
  assert.equal(incAdd.status, 201);
  const incResolve = await admin.req('PATCH', '/api/warroom/incidents/' + incAdd.data.incident.id, { status: 'Đã xử lý' });
  assert.equal(incResolve.status, 200);

  // 7. Finals audit supports all 7 rooms & blocks lock when 0 active judge ballots (R2-KT-01, R2-KT-06)
  const faH210 = await admin.req('GET', '/api/finals/audit?room=H210');
  assert.equal(faH210.status, 200);
  assert.equal(faH210.data.roomsSummary.length, 7);
  const blockEmptyLock = await admin.req('POST', '/api/finals/audit/lock', { roomCode: 'H210', locked: true });
  assert.equal(blockEmptyLock.status, 400);
  assert.equal(blockEmptyLock.data.code, 'NO_ACTIVE_JUDGE_BALLOT');

  // 8. Cohort backup & Launch New Cohort with CSV import (resets to Stage 1 & clears old teams)
  const backup = await admin.req('GET', '/api/exports/cohort-backup.json');
  assert.equal(backup.status, 200);
  assert.ok(Array.isArray(backup.data.teams) && backup.data.teams.length > 0);

  const newCohort = await admin.req('POST', '/api/event/new-cohort', {
    eventName: 'Mini Hackathon AI Khóa 6',
    eventDates: '12–13/04/2027',
    demoMode: false,
    keepRoomLayouts: true,
    keepFaqs: true,
    csvText: 'Tên đội,Khối lớp,Chủ đề,Phòng,Cụm,Nhóm trưởng,Mã HV\nK6Alpha,Khối L3A,Chủ đề A · Giáo dục,H209,Cụm 1,Nguyễn Văn K6,2A202700001'
  });
  assert.equal(newCohort.status, 200);
  assert.equal(newCohort.data.importedTeams, 1);
  assert.equal(newCohort.data.eventConfig.currentStage, 1);
  assert.equal(newCohort.data.eventConfig.eventName, 'Mini Hackathon AI Khóa 6');
  const teamsAfter = await admin.req('GET', '/api/teams');
  assert.equal(teamsAfter.data.teams.length, 1);
  assert.equal(teamsAfter.data.teams[0].name, 'K6Alpha');
});
