import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, verifyPassword } from '../src/auth/auth.js';
import {
  computeFinalsAuditScores,
  computeOverallQualityScore,
  computeRoomCapacity,
  csvEscape,
  normalizeRoomCode,
  parseMediaPreview,
  validateClusterBallot,
  validateHttpUrl,
  validateJudgeScore,
  validateTeamMembers
} from '../src/services/validation.js';

test('AUTH password hashing uses salted scrypt and verifies accurately', () => {
  const h1 = hashPassword('HK5-ADMIN');
  const h2 = hashPassword('HK5-ADMIN');
  assert.notEqual(h1, h2, 'Two hashes of the same password must use distinct random salts');
  assert.equal(verifyPassword('HK5-ADMIN', h1), true);
  assert.equal(verifyPassword('WRONG-PASS', h1), false);
});

test('ROOM-01 room capacity detects safe vs overloaded rooms', () => {
  const safe = computeRoomCapacity({ total_seats: 152, buffer_seats: 20, students_per_team: 4 }, 33);
  assert.equal(safe.usableSeats, 132);
  assert.equal(safe.neededSeats, 132);
  assert.equal(safe.maxTeamsSafe, 33);
  assert.equal(safe.isOverloaded, false);

  const over = computeRoomCapacity({ total_seats: 140, buffer_seats: 20, students_per_team: 4 }, 33);
  assert.equal(over.isOverloaded, true);
});

test('Media embed parser handles YouTube, Google Slides, Google Drive, and GitHub fallback', () => {
  assert.equal(parseMediaPreview('https://youtu.be/dQw4w9WgXcQ').embedUrl, 'https://www.youtube.com/embed/dQw4w9WgXcQ');
  assert.equal(parseMediaPreview('https://docs.google.com/presentation/d/abc123XYZ/edit').supported, true);
  assert.equal(parseMediaPreview('https://drive.google.com/file/d/1SZc-haDy7nWcT_7-LfFIf2wxEJCFO_zd/view').embedUrl, 'https://drive.google.com/file/d/1SZc-haDy7nWcT_7-LfFIf2wxEJCFO_zd/preview');
  const gh = parseMediaPreview('https://github.com/org/repo/blob/main/slides.pdf');
  assert.equal(gh.supported, false);
  assert.equal(gh.provider, 'GitHub');
});

test('TEAM-01 member validator rejects duplicates and invalid student IDs', () => {
  assert.throws(() => validateTeamMembers([
    { name: 'A', studentId: '2A202603487' },
    { name: 'B', studentId: '2A202603487' },
    { name: 'C', studentId: '2A202603705' },
    { name: 'D', studentId: '2A202603451' }
  ]), { code: 'DUPLICATE_MEMBER_IN_TEAM' });

  assert.throws(() => validateTeamMembers([
    { name: 'A', studentId: '123' },
    { name: 'B', studentId: '2A202603668' },
    { name: 'C', studentId: '2A202603705' },
    { name: 'D', studentId: '2A202603451' }
  ]), { code: 'INVALID_STUDENT_ID' });
});

test('BALLOT-01 & JUDGE-01 enforce exact 100-point sum, own-team=0, and rubric caps', () => {
  assert.equal(validateClusterBallot({ T1: 0, T2: 40, T3: 60 }, 'T1'), 100);
  assert.throws(() => validateClusterBallot({ T1: 20, T2: 80 }, 'T1'), { code: 'SELF_VOTE_FORBIDDEN' });
  assert.throws(() => validateClusterBallot({ T1: 0, T2: 50, T3: 30 }, 'T1'), { code: 'BALLOT_SUM_NOT_100' });

  const j = validateJudgeScore({ pain: 25, ai: 30, evalScore: 25, pitch: 20 });
  assert.equal(j.total, 100);
  assert.throws(() => validateJudgeScore({ pain: 26, ai: 20, evalScore: 20, pitch: 15 }), { code: 'INVALID_RUBRIC' });
});

test('FINALS-01 computes 60/40 finals audit accurately while ignoring nulls and excluded rows', () => {
  const ballots = [
    { is_judge: 1, score_team1: 20, score_team2: 23, excluded: 0 },
    { is_judge: 0, score_team1: null, score_team2: 25, excluded: 0 },
    { is_judge: 0, score_team1: 0, score_team2: null, excluded: 0 },
    { is_judge: 0, score_team1: 24, score_team2: 26, excluded: 0 },
    { is_judge: 0, score_team1: 30, score_team2: 0, excluded: 0 },
    { is_judge: 0, score_team1: 95, score_team2: 90, excluded: 1 }
  ];
  const res = computeFinalsAuditScores(ballots);
  // Judge: 20 vs 23; Peers avg team1=(0+24+30)/3=18, team2=(25+26+0)/3=17
  // 0.6*20 + 0.4*18 = 19.20; 0.6*23 + 0.4*17 = 20.60
  assert.equal(res.team1, 19.2);
  assert.equal(res.team2, 20.6);
  assert.equal(res.leader, 'LE');
});

test('QC-REGRESSION: URL scheme validation, CSV formula escaping, room normalization & ballot whitelist', () => {
  assert.equal(validateHttpUrl('https://docs.google.com/presentation/d/abc/edit'), 'https://docs.google.com/presentation/d/abc/edit');
  assert.equal(validateHttpUrl(''), '');
  assert.throws(() => validateHttpUrl('javascript:alert(1)', 'Slide'), { code: 'INVALID_URL' });
  assert.throws(() => validateHttpUrl('data:text/html,hi', 'Video'), { code: 'INVALID_URL' });

  assert.equal(csvEscape('=SUM(A1:A5)'), "'=SUM(A1:A5)");
  assert.equal(csvEscape('+1+1'), "'+1+1");
  assert.equal(csvEscape('-2+3'), "'-2+3");
  assert.equal(csvEscape('@cmd'), "'@cmd");
  assert.equal(csvEscape('A, "B"'), '"A, ""B"""');

  assert.equal(normalizeRoomCode('Phòng H209'), 'H209');
  assert.equal(normalizeRoomCode('C401'), 'C401');

  assert.equal(computeOverallQualityScore([{ score: 4.5 }, { score: 4.1 }]), 4.3);
  assert.throws(() => validateClusterBallot({ T1: 0, UNKNOWN_TEAM: 100 }, 'T1', ['T1', 'T3']), { code: 'INVALID_BALLOT_TEAM' });
});
