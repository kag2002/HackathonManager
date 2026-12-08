export class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function normalizeRoomCode(raw) {
  return String(raw || '').replace(/^Phòng\s+/i, '').trim();
}

export function assertRoomAccess(auth, targetRoomCode) {
  const rk = auth.effectiveUser.roleKey;
  if (rk === 'admin') return;
  const userRoom = normalizeRoomCode(auth.effectiveUser.roomCode);
  const target = normalizeRoomCode(targetRoomCode);
  if (rk === 'room-lead' || rk === 'judge') {
    if (!userRoom || userRoom.toLowerCase() !== target.toLowerCase()) {
      throw new HttpError(403, 'FORBIDDEN_ROOM', `Tài khoản hiện tại chỉ có quyền thao tác trong Phòng ${userRoom || '(chưa gán)'}, không thể chỉnh sửa Phòng ${target}.`);
    }
  }
}

export function computeRoomCapacity(room, assignedTeamsCount) {
  const usableSeats = Math.max(0, Number(room.total_seats) - Number(room.buffer_seats));
  const studentsPerTeam = Math.max(1, Number(room.students_per_team) || 4);
  const neededSeats = assignedTeamsCount * studentsPerTeam;
  const maxTeamsSafe = Math.floor(usableSeats / studentsPerTeam);
  return {
    usableSeats,
    neededSeats,
    maxTeamsSafe,
    isOverloaded: neededSeats > usableSeats
  };
}

export function validateHttpUrl(val, label = 'Liên kết') {
  const s = String(val || '').trim();
  if (!s) return '';
  if (!/^https?:\/\/[^\s]+$/i.test(s)) {
    throw new HttpError(400, 'INVALID_URL', `${label} phải là đường dẫn hợp lệ bắt đầu bằng https:// hoặc http://.`);
  }
  return s;
}

export function parseMediaPreview(rawUrl) {
  const url = String(rawUrl || '').trim();
  if (!url || !/^https?:\/\//i.test(url)) {
    return {
      supported: false,
      provider: 'Chưa có liên kết',
      embedUrl: null,
      reason: 'Vui lòng dán đường dẫn bắt đầu bằng https:// để kiểm tra xem trước.'
    };
  }
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/);
  if (ytMatch) {
    return { supported: true, provider: 'YouTube Video', embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}`, reason: null };
  }
  const gsMatch = url.match(/docs\.google\.com\/presentation\/d\/([A-Za-z0-9_-]+)/);
  if (gsMatch) {
    return { supported: true, provider: 'Google Slides', embedUrl: `https://docs.google.com/presentation/d/${gsMatch[1]}/embed?start=false&loop=false`, reason: null };
  }
  const gdMatch = url.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);
  if (gdMatch) {
    return { supported: true, provider: 'Google Drive (Tài liệu / Video)', embedUrl: `https://drive.google.com/file/d/${gdMatch[1]}/preview`, reason: null };
  }
  return {
    supported: false,
    provider: url.includes('github.com') ? 'GitHub' : 'Liên kết ngoài',
    embedUrl: null,
    reason: 'Nguồn liên kết này không hỗ trợ khung xem trước trực tiếp. Bạn vẫn bấm mở xem đầy đủ ở cửa sổ mới bình thường.'
  };
}

export function validateTeamMembers(members) {
  if (!Array.isArray(members) || members.length !== 4) {
    throw new HttpError(400, 'INVALID_MEMBER_COUNT', 'Mỗi đội thi bắt buộc gồm đúng 4 thành viên (1 Nhóm trưởng và 3 Thành viên đội).');
  }
  const seen = new Set();
  const normalized = [];
  for (let i = 0; i < 4; i++) {
    const name = String(members[i]?.name || '').trim();
    const studentId = String(members[i]?.studentId || '').trim().toUpperCase();
    if (!name || !studentId) {
      throw new HttpError(400, 'MISSING_MEMBER_FIELD', `Vui lòng nhập đầy đủ Họ tên và Mã học viên cho vị trí số ${i + 1}.`);
    }
    if (!/^[A-Z0-9]{6,20}$/.test(studentId)) {
      throw new HttpError(400, 'INVALID_STUDENT_ID', `Mã học viên "${studentId}" không đúng định dạng (gồm 6–20 ký tự chữ và số, ví dụ 2A202603487).`);
    }
    if (seen.has(studentId)) {
      throw new HttpError(400, 'DUPLICATE_MEMBER_IN_TEAM', `Mã học viên "${studentId}" bị nhập trùng lặp trong cùng một đội.`);
    }
    seen.add(studentId);
    normalized.push({ name, studentId });
  }
  return normalized;
}

export function validateClusterBallot(allocations, ownKey, validKeys = null) {
  if (!allocations || typeof allocations !== 'object' || Array.isArray(allocations)) {
    throw new HttpError(400, 'INVALID_BALLOT', 'Dữ liệu phiếu Quỹ Đầu Tư 100 điểm không hợp lệ.');
  }
  const validSet = validKeys ? new Set(validKeys) : null;
  let sum = 0;
  for (const [k, rawVal] of Object.entries(allocations)) {
    if (validSet && !validSet.has(k)) {
      throw new HttpError(400, 'INVALID_BALLOT_TEAM', `Đội "${k}" không thuộc cùng Cụm thi với đội của bạn.`);
    }
    const v = Number(rawVal);
    if (!Number.isInteger(v) || v < 0 || v > 100) {
      throw new HttpError(400, 'INVALID_BALLOT_VALUE', `Điểm phân bổ cho ${k} phải là số nguyên từ 0 đến 100.`);
    }
    if (k === ownKey && v !== 0) {
      throw new HttpError(400, 'SELF_VOTE_FORBIDDEN', 'Không thể chia điểm cho chính đội của bạn (đội nhà khóa cứng ở 0 điểm).');
    }
    sum += v;
  }
  if (sum !== 100) {
    throw new HttpError(400, 'BALLOT_SUM_NOT_100', `Tổng Quỹ Đầu Tư phải đúng bằng 100 điểm (hiện tại là ${sum} điểm).`);
  }
  return sum;
}

export function validateJudgeScore({ pain, ai, evalScore, pitch }) {
  const p = Number(pain);
  const a = Number(ai);
  const e = Number(evalScore);
  const pi = Number(pitch);
  if (!Number.isInteger(p) || p < 0 || p > 25) throw new HttpError(400, 'INVALID_RUBRIC', 'Tiêu chí 1 (Bài toán & Bằng chứng) phải nằm trong khoảng 0–25 điểm.');
  if (!Number.isInteger(a) || a < 0 || a > 30) throw new HttpError(400, 'INVALID_RUBRIC', 'Tiêu chí 2 (Chạy AI thật & Xử lý tình huống khó) phải nằm trong khoảng 0–30 điểm.');
  if (!Number.isInteger(e) || e < 0 || e > 25) throw new HttpError(400, 'INVALID_RUBRIC', 'Tiêu chí 3 (Kiểm thử Lượt 1→2 & Chi phí) phải nằm trong khoảng 0–25 điểm.');
  if (!Number.isInteger(pi) || pi < 0 || pi > 20) throw new HttpError(400, 'INVALID_RUBRIC', 'Tiêu chí 4 (Thuyết trình & Hỏi đáp) phải nằm trong khoảng 0–20 điểm.');
  return { pain: p, ai: a, eval: e, pitch: pi, total: p + a + e + pi };
}

export function computeFinalsAuditScores(ballots) {
  const active = ballots.filter(b => !b.excluded);
  const judges = active.filter(b => b.is_judge === 1);
  const peers = active.filter(b => b.is_judge === 0);
  const avg = (arr, col) => {
    const vals = arr.map(r => r[col]).filter(v => v !== null && v !== undefined);
    return vals.length ? vals.reduce((s, x) => s + Number(x), 0) / vals.length : 0;
  };
  const team1 = Number((0.6 * avg(judges, 'score_team1') + 0.4 * avg(peers, 'score_team1')).toFixed(2));
  const team2 = Number((0.6 * avg(judges, 'score_team2') + 0.4 * avg(peers, 'score_team2')).toFixed(2));
  return { team1, team2, leader: team2 >= team1 ? 'LE' : 'Vinyl' };
}

export function computeOverallQualityScore(pillars) {
  if (!pillars || !pillars.length) return 4.3;
  const avg = pillars.reduce((s, p) => s + Number(p.score || 0), 0) / pillars.length;
  return Number(avg.toFixed(1));
}

export function computeContributionTier(points) {
  if (points >= 5) return 'Đóng góp tích cực';
  if (points >= 3) return 'Hoàn thành chuẩn';
  return 'Cần nhắc hoàn thành';
}

export function csvEscape(val) {
  let s = String(val ?? '');
  if (/^[=+\-@\t\r]/.test(s)) {
    s = "'" + s;
  }
  if (s.includes(',') || s.includes('"') || s.includes('\n') || s.includes('\r')) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

export function buildPresetLayout(shape, zoneCountInput) {
  const zCount = Math.max(1, Math.min(10, parseInt(zoneCountInput, 10) || 4));
  const cells = [];
  const makeGrid = (rows, cols, frame = 'rect') => {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        cells.push({ r, c, type: 'empty' });
      }
    }
    return { rows, cols, frame, cells };
  };
  const setCell = (layout, r, c, patch) => {
    const idx = r * layout.cols + c;
    if (layout.cells[idx]) Object.assign(layout.cells[idx], patch);
  };

  if (shape === 'circle') {
    const layout = makeGrid(4, 5, 'round');
    // 4 cut corners for circular / octagonal arena
    setCell(layout, 1, 2, { type: 'stage', label: 'Sân khấu trung tâm' });
    setCell(layout, 2, 2, { type: 'judge', label: 'Ban Giám Khảo' });
    const ring = [
      [0, 1], [0, 2], [0, 3],
      [1, 4], [2, 4],
      [3, 3], [3, 2], [3, 1],
      [2, 0], [1, 0]
    ];
    for (let i = 0; i < ring.length; i++) {
      const [r, c] = ring[i];
      if (i < zCount) setCell(layout, r, c, { type: 'zone', zoneIdx: i });
      else setCell(layout, r, c, { type: 'aisle', label: 'Lối đi vòng ngoài' });
    }
    setCell(layout, 1, 1, { type: 'aisle', label: 'Lối đi' });
    setCell(layout, 1, 3, { type: 'aisle', label: 'Lối đi' });
    setCell(layout, 2, 1, { type: 'aisle', label: 'Lối đi' });
    setCell(layout, 2, 3, { type: 'aisle', label: 'Lối đi' });
    return layout;
  }

  if (shape === 'ushape') {
    const rows = Math.max(3, Math.ceil((zCount + 1) / 3) + 1);
    const layout = makeGrid(Math.min(5, rows), 3, 'rect');
    setCell(layout, 0, 0, { type: 'stage', label: 'Bục thuyết trình' });
    setCell(layout, 0, 1, { type: 'stage', label: 'Màn chiếu chính' });
    setCell(layout, 0, 2, { type: 'judge', label: 'Ban Giám Khảo' });
    const uOrder = [[1, 0], [1, 2], [2, 0], [2, 1], [2, 2], [3, 0], [3, 1], [3, 2], [4, 0], [4, 2]];
    setCell(layout, 1, 1, { type: 'aisle', label: 'Khu trình diễn trung tâm' });
    let placed = 0;
    for (const [r, c] of uOrder) {
      if (r >= layout.rows || c >= layout.cols) continue;
      if (placed < zCount) setCell(layout, r, c, { type: 'zone', zoneIdx: placed++ });
    }
    return layout;
  }

  if (shape === 'square2') {
    const zRows = Math.max(1, Math.ceil(zCount / 2));
    const layout = makeGrid(Math.min(6, zRows + 1), 2, 'rect');
    setCell(layout, 0, 0, { type: 'stage', label: 'Bục thuyết trình & Máy chiếu' });
    setCell(layout, 0, 1, { type: 'judge', label: 'Ban Giám Khảo' });
    let placed = 0;
    for (let r = 1; r < layout.rows && placed < zCount; r++) {
      for (let c = 0; c < 2 && placed < zCount; c++) {
        setCell(layout, r, c, { type: 'zone', zoneIdx: placed++ });
      }
    }
    return layout;
  }

  if (shape === 'auditorium') {
    const zRows = Math.max(2, Math.ceil(zCount / 2));
    const layout = makeGrid(Math.min(6, zRows + 1), 3, 'rect');
    setCell(layout, 0, 0, { type: 'stage', label: 'Bục thuyết trình' });
    setCell(layout, 0, 1, { type: 'stage', label: 'Màn chiếu lớn' });
    setCell(layout, 0, 2, { type: 'judge', label: 'Ban Giám Khảo' });
    let placed = 0;
    for (let r = 1; r < layout.rows; r++) {
      setCell(layout, r, 1, { type: 'aisle', label: 'Lối đi bậc thang' });
      if (placed < zCount) setCell(layout, r, 0, { type: 'zone', zoneIdx: placed++ });
      if (placed < zCount) setCell(layout, r, 2, { type: 'zone', zoneIdx: placed++ });
    }
    return layout;
  }

  // Default: clusters (3 columns)
  const cols = zCount <= 2 ? 2 : zCount >= 8 ? 4 : 3;
  const zRows = Math.max(1, Math.ceil(zCount / cols));
  const layout = makeGrid(Math.min(6, zRows + 1), cols, 'rect');
  for (let c = 0; c < cols - 1; c++) {
    setCell(layout, 0, c, { type: 'stage', label: c === 0 ? 'Bục thuyết trình & Máy chiếu' : 'Màn chiếu phụ' });
  }
  setCell(layout, 0, cols - 1, { type: 'judge', label: 'Ban Giám Khảo' });
  let placed = 0;
  for (let r = 1; r < layout.rows && placed < zCount; r++) {
    for (let c = 0; c < cols && placed < zCount; c++) {
      setCell(layout, r, c, { type: 'zone', zoneIdx: placed++ });
    }
  }
  return layout;
}

export function validateRoomLayout(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new HttpError(400, 'INVALID_LAYOUT', 'Dữ liệu lưới bố cục phòng không hợp lệ.');
  }
  const rows = Number(raw.rows);
  const cols = Number(raw.cols);
  if (!Number.isInteger(rows) || rows < 2 || rows > 15 || !Number.isInteger(cols) || cols < 2 || cols > 15) {
    throw new HttpError(400, 'INVALID_GRID_SIZE', 'Kích thước lưới phòng phải từ 2×2 đến 15×15 ô.');
  }
  const frame = raw.frame === 'round' ? 'round' : 'rect';
  const validTypes = new Set(['zone', 'stage', 'judge', 'aisle', 'empty']);
  const cellMap = new Map();
  if (Array.isArray(raw.cells)) {
    for (const item of raw.cells) {
      if (!item || typeof item !== 'object') continue;
      const r = Number(item.r);
      const c = Number(item.c);
      if (!Number.isInteger(r) || r < 0 || r >= rows || !Number.isInteger(c) || c < 0 || c >= cols) continue;
      const type = validTypes.has(item.type) ? item.type : 'empty';
      const entry = { r, c, type };
      if (type === 'zone') {
        const zVal = Number(item.zoneIdx);
        entry.zoneIdx = (Number.isInteger(zVal) && zVal >= 0 && zVal < 20) ? zVal : -1;
      } else if (item.label) {
        entry.label = String(item.label).trim().slice(0, 40);
      }
      cellMap.set(`${r},${c}`, entry);
    }
  }
  // R2-LUOI-01 P0: Preserve existing stable zoneIdx values; only assign lowest unused index to brand-new zone cells!
  const usedZoneIdx = new Set();
  for (const entry of cellMap.values()) {
    if (entry.type === 'zone' && entry.zoneIdx >= 0) usedZoneIdx.add(entry.zoneIdx);
  }
  const allocNextZoneIdx = () => {
    for (let i = 0; i < 20; i++) {
      if (!usedZoneIdx.has(i)) { usedZoneIdx.add(i); return i; }
    }
    throw new HttpError(400, 'TOO_MANY_ZONES', 'Mỗi phòng hỗ trợ tối đa 20 Cụm thi.');
  };

  const cells = [];
  const distinctZones = new Set();
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = cellMap.get(`${r},${c}`) || { r, c, type: 'empty' };
      if (cell.type === 'zone') {
        if (cell.zoneIdx < 0) cell.zoneIdx = allocNextZoneIdx();
        distinctZones.add(cell.zoneIdx);
        if (distinctZones.size > 20) {
          throw new HttpError(400, 'TOO_MANY_ZONES', 'Mỗi phòng hỗ trợ tối đa 20 Cụm thi.');
        }
      }
      cells.push(cell);
    }
  }
  if (distinctZones.size < 1) {
    throw new HttpError(400, 'NO_ZONE_IN_LAYOUT', 'Cần đặt ít nhất 1 ô Cụm thi trên lưới bố cục phòng.');
  }
  const maxZoneIdx = Math.max(...distinctZones);
  return { rows, cols, frame, cells, zoneCount: Math.max(distinctZones.size, maxZoneIdx + 1), activeZones: distinctZones.size };
}
