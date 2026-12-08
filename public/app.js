/* ==========================================================================
   HackOS 4.0 — Full-Stack Client Connected to Real Node.js + SQLite REST API
   Safe DOM construction only | Crisp inline SVG icons | Plain readable Vietnamese
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- SAFE DOM BUILDER (ZERO innerHTML) ---------- */
  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === undefined || v === null || v === false) continue;
        if (k === 'className') node.className = v;
        else if (k === 'style' && typeof v === 'object') {
          for (const [sk, sv] of Object.entries(v)) {
            if (sk.startsWith('--')) node.style.setProperty(sk, String(sv));
            else node.style[sk] = sv;
          }
        }
        else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
        else if (k === 'checked' || k === 'disabled' || k === 'selected' || k === 'open') node[k] = Boolean(v);
        else if (k === 'value') node.value = v;
        else node.setAttribute(k, v === true ? '' : String(v));
      }
    }
    if (children !== undefined && children !== null) {
      const list = Array.isArray(children) ? children : [children];
      for (const item of list) {
        if (item === undefined || item === null || item === false) continue;
        if (item instanceof Node) node.appendChild(item);
        else node.appendChild(document.createTextNode(String(item)));
      }
    }
    return node;
  }

  /* ---------- CRISP INLINE SVG ICON LIBRARY (ZERO EMOJI) ---------- */
  const ICON_PATHS = {
    grid: ['M3 3h6v6H3zM11 3h6v6h-6zM3 11h6v6H3zM11 11h6v6h-6z'],
    key: ['M12.5 7.5a3.5 3.5 0 10-3 3.46V16l2-1.5 1.5 1.5V11a3.5 3.5 0 00-.5-3.5z'],
    layout: ['M3 4h14v12H3z', 'M3 8.5h14M9.5 8.5V16'],
    users: ['M14 16v-1.5a3 3 0 00-3-3H6a3 3 0 00-3 3V16', 'M8.5 8.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z', 'M17 16v-1.5a2.5 2.5 0 00-2-2.45M13.5 3.6a2.5 2.5 0 010 4.8'],
    checkSq: ['M4 4h12v12H4z', 'M7.5 10l2 2 3.5-4'],
    clock: ['M10 17a7 7 0 100-14 7 7 0 000 14z', 'M10 6v4l2.5 1.5'],
    scale: ['M10 3v14M5 17h10M4 7h12', 'M6 7l-2 5h4l-2-5zM14 7l-2 5h4l-2-5z'],
    video: ['M3 5.5h10v9H3z', 'M13 8.5l4-2v7l-4-2'],
    fileText: ['M5 3h7l3 3v11H5z', 'M12 3v3h3M7.5 10h5M7.5 13h5'],
    tv: ['M2.5 4h15v10h-15z', 'M7 17h6M10 14v3'],
    ballot: ['M4 3h12v14H4z', 'M7 7h6M7 10.5h6M7 14h3.5'],
    userPlus: ['M11.5 16v-1.5a3 3 0 00-3-3H5.5a3 3 0 00-3 3V16', 'M7 8.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z', 'M15 7v5M12.5 9.5h5'],
    message: ['M3.5 4.5h13v9h-8l-3.5 3v-3h-1.5z'],
    clipboard: ['M6 4h8v2H6z', 'M5 5H4v12h12V5h-1', 'M7.5 10h5M7.5 13h3.5'],
    help: ['M10 17a7 7 0 100-14 7 7 0 000 14z', 'M8 8a2 2 0 113.5 1.3c-.6.5-1.5 1-1.5 2.2M10 14.3h.01'],
    eye: ['M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10z', 'M10 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z'],
    plus: ['M10 4v12M4 10h12'],
    trash: ['M4 6h12M8 6V4h4v2M6 6l.8 10h6.4L14 6'],
    edit: ['M13.5 3.5l3 3L7 16H4v-3l9.5-9.5z'],
    check: ['M4.5 10.5l3.5 3.5 7.5-8'],
    warn: ['M10 3L2.5 16.5h15L10 3z', 'M10 8.5v3.5M10 14.2h.01'],
    lock: ['M5 9.5h10v7H5z', 'M7 9.5V7a3 3 0 016 0v2.5'],
    ext: ['M11 4h5v5M16 4l-7 7', 'M14 11.5V16H4V6h4.5'],
    copy: ['M7 7h9v10H7z', 'M4 13V4h9'],
    shield: ['M10 2.5L4 5v4.5c0 3.7 2.6 6.8 6 8 3.4-1.2 6-4.3 6-8V5l-6-2.5z'],
    download: ['M10 3v9M6.5 8.5L10 12l3.5-3.5', 'M4 15v1.5h12V15'],
    arrowRight: ['M4 10h12M11 5l5 5-5 5'],
    bell: ['M15 13.5H5l1.2-1.8V8.5a3.8 3.8 0 017.6 0v3.2L15 13.5z', 'M8.5 15.5a1.6 1.6 0 003 0'],
    barChart: ['M4 16h12', 'M6 16V10', 'M10 16V6', 'M14 16V12'],
    heart: ['M10 16.5s-6-3.8-6-8a3.4 3.4 0 016-2.2A3.4 3.4 0 0116 8.5c0 4.2-6 8-6 8z'],
    listCheck: ['M4 6l1.5 1.5L8 5', 'M10 6h6', 'M4 10.5l1.5 1.5L8 9.5', 'M10 10.5h6', 'M4 15l1.5 1.5L8 14', 'M10 15h6'],
    send: ['M17 3L9.5 10.5', 'M17 3l-4.5 14-3-6.5L3 7.5 17 3z']
  };

  function icon(name, size) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 20 20');
    svg.setAttribute('width', String(size || 16));
    svg.setAttribute('height', String(size || 16));
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.75');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    for (const d of (ICON_PATHS[name] || ICON_PATHS.grid)) {
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', d);
      svg.appendChild(p);
    }
    return svg;
  }

  function badge(variant, text, iconName) {
    return el('span', { className: 'badge badge-' + variant }, [iconName ? icon(iconName, 12) : null, text]);
  }

  function clearToast() {
    clearTimeout(showToast._t);
    const root = document.getElementById('toast-root');
    if (root) root.textContent = '';
  }

  function showToast(msg, isError) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    root.textContent = '';
    root.appendChild(el('div', {
      className: 'toast' + (isError ? ' is-error' : ''),
      role: 'status'
    }, [
      icon(isError ? 'warn' : 'check', 15),
      el('span', { style: { flex: '1' } }, msg),
      el('button', { type: 'button', className: 'toast-close', 'aria-label': 'Đóng thông báo', onClick: clearToast }, '×')
    ]));
    clearTimeout(showToast._t);
    if (!isError) showToast._t = setTimeout(clearToast, 4500);
  }

  /* ---------- VIETNAMESE MILESTONE FIELD LABELS (R2-TV-01) ---------- */
  const MILESTONE_FIELD_LABELS = {
    track: 'Chủ đề thi',
    repoUrl: 'Liên kết kho mã nguồn GitHub',
    problem: 'Mô tả bài toán thực tế (không dùng từ AI)',
    slice: 'Lát cắt sản phẩm cốt lõi',
    specUrl: 'Liên kết tài liệu thiết kế',
    benchmarkUrl: 'Liên kết bộ câu thử ban đầu',
    passCriteria: 'Chuẩn đạt bằng số (Khóa sau hạn Mốc 2)',
    evidencePlan: 'Nguồn bằng chứng thực tế',
    evidenceUrl: 'Liên kết báo cáo bằng chứng',
    video30sUrl: 'Liên kết Video 30 giây chạy AI thật',
    round1Result: 'Kết quả kiểm thử Lượt 1',
    remainingWork: 'Phần chưa hoàn thiện',
    slideUrl: 'Liên kết Slide trình chiếu',
    backupVideoUrl: 'Liên kết Video dự phòng',
    evalImprove: 'Kết quả Lượt 1 → Lượt 2',
    costSummary: 'Chi phí mỗi tác vụ & Tên mô hình'
  };

  /* ---------- REUSABLE CONFIRMATION DIALOG (CH-50) & RIGHT SIDE DRAWER (CH-70) ---------- */
  function openConfirmDialog({ title, message, confirmLabel = 'Xác nhận', danger = false, requireReason = false, reasonPlaceholder = 'Nhập lý do thực hiện...', onConfirm }) {
    const dlg = document.getElementById('confirm-dialog');
    const titleEl = document.getElementById('confirm-dialog-title');
    const bodyEl = document.getElementById('confirm-dialog-body');
    const footerEl = document.getElementById('confirm-dialog-footer');
    titleEl.textContent = title || 'Xác nhận thao tác';
    bodyEl.textContent = '';
    footerEl.textContent = '';
    let reason = '';
    bodyEl.appendChild(el('p', { style: { margin: '0 0 10px', fontSize: '13.5px', color: 'var(--ink-secondary)' } }, message));
    if (requireReason) {
      bodyEl.appendChild(el('div', { className: 'field' }, [
        el('label', { for: 'confirm-reason-inp' }, 'Lý do (lưu vào nhật ký kiểm toán)'),
        el('input', { id: 'confirm-reason-inp', className: 'input', placeholder: reasonPlaceholder, onInput: e => { reason = e.target.value; } })
      ]));
    }
    footerEl.appendChild(el('button', { type: 'button', className: 'btn', onClick: () => dlg.close() }, 'Hủy'));
    footerEl.appendChild(el('button', {
      type: 'button',
      className: 'btn ' + (danger ? 'btn-warn' : 'btn-primary'),
      onClick: async () => {
        if (requireReason && !reason.trim()) {
          showToast('Vui lòng nhập lý do trước khi xác nhận.', true);
          return;
        }
        dlg.close();
        if (onConfirm) await onConfirm(reason.trim());
      }
    }, confirmLabel));
    if (!dlg.open) dlg.showModal();
  }

  function openSideDrawer({ title, content, footer }) {
    const dlg = document.getElementById('side-drawer');
    document.getElementById('side-drawer-title').textContent = title || 'Chi tiết';
    const bodyEl = document.getElementById('side-drawer-body');
    const footEl = document.getElementById('side-drawer-footer');
    bodyEl.textContent = '';
    footEl.textContent = '';
    if (content) bodyEl.appendChild(content);
    if (footer && footer.length) {
      footEl.style.display = '';
      footer.forEach(node => { if (node) footEl.appendChild(node); });
    } else {
      footEl.style.display = 'none';
    }
    if (!dlg.open) dlg.showModal();
    return dlg;
  }

  function closeSideDrawer() {
    const dlg = document.getElementById('side-drawer');
    if (dlg && dlg.open) dlg.close();
  }

  /* ---------- REAL API CLIENT ---------- */
  async function api(method, path, body) {
    const opts = { method, credentials: 'same-origin', headers: {} };
    if (body !== undefined) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }
    const resp = await fetch(path, opts);
    let data = {};
    try { data = await resp.json(); } catch { data = {}; }
    if (!resp.ok) {
      const err = new Error(data.error || ('Lỗi hệ thống (' + resp.status + ')'));
      err.status = resp.status;
      err.code = data.code || 'API_ERROR';
      throw err;
    }
    return data;
  }

  /* ---------- ROLES & NAVIGATION CATALOG (CONCISE 1–3 WORD LABELS — CH-04) ---------- */
  const COMMUNITY_PAGES = [
    { id: 'timeline-checklist', group: 'Lịch trình & Giao tiếp', title: 'Việc cần làm', icon: 'listCheck' },
    { id: 'comm-hub', group: 'Lịch trình & Giao tiếp', title: 'Liên lạc', icon: 'message' },
    { id: 'voting-hub', group: 'Lịch trình & Giao tiếp', title: 'Bình chọn', icon: 'heart' },
    { id: 'survey-hub', group: 'Lịch trình & Giao tiếp', title: 'Khảo sát', icon: 'clipboard' },
    { id: 'faq-hub', group: 'Lịch trình & Giao tiếp', title: 'Hỏi đáp', icon: 'help' }
  ];

  const ROLES = {
    login: { label: 'Cổng Đăng nhập', pages: [{ id: 'login', title: 'Đăng nhập', icon: 'key' }] },
    admin: {
      label: 'Điều phối tổng',
      pages: [
        { id: 'admin-overview', group: 'Điều hành Ban Tổ Chức', title: 'Tổng quan', icon: 'grid' },
        { id: 'admin-accounts', group: 'Điều hành Ban Tổ Chức', title: 'Tài khoản', icon: 'key' },
        { id: 'admin-rooms', group: 'Điều hành Ban Tổ Chức', title: 'Phòng thi', icon: 'layout' },
        { id: 'admin-teams', group: 'Điều hành Ban Tổ Chức', title: 'Đội thi', icon: 'users' },
        { id: 'admin-checkpoints', group: 'Điều hành Ban Tổ Chức', title: 'Mốc nộp bài', icon: 'checkSq' },
        { id: 'admin-finals', group: 'Điều hành Ban Tổ Chức', title: 'Kiểm toán Vòng 2', icon: 'download' },
        { id: 'quality-insights', group: 'Phân tích sau thi', title: 'Chất lượng', icon: 'barChart' },
        ...COMMUNITY_PAGES
      ]
    },
    'room-lead': {
      label: 'Key Coach (Lead phòng)',
      pages: [
        { id: 'rl-floor', group: 'Điều hành Phòng', title: 'Sơ đồ phòng', icon: 'layout' },
        { id: 'rl-gates', group: 'Điều hành Phòng', title: 'Duyệt 4 Mốc', icon: 'checkSq' },
        { id: 'rl-warroom', group: 'Điều hành Phòng', title: 'Điều hành thi', icon: 'clock' },
        { id: 'rl-stage', group: 'Điều hành Phòng', title: 'Màn chiếu', icon: 'tv' },
        ...COMMUNITY_PAGES
      ]
    },
    judge: {
      label: 'Giảng viên chấm thi',
      pages: [
        { id: 'judge-desk', group: 'Ban Giám Khảo', title: 'Bàn chấm 100 điểm', icon: 'scale' },
        ...COMMUNITY_PAGES
      ]
    },
    leader: {
      label: 'Nhóm trưởng',
      pages: [
        { id: 'leader-register', step: 1, group: 'Quy trình Đội thi', title: 'Đăng ký đội', icon: 'userPlus' },
        { id: 'leader-checkpoints', step: 2, group: 'Quy trình Đội thi', title: 'Nộp Mốc 1 → 4', icon: 'checkSq' },
        { id: 'leader-media', step: 3, group: 'Quy trình Đội thi', title: 'Slide & Video', icon: 'video' },
        { id: 'leader-vote', step: 4, group: 'Quy trình Đội thi', title: 'Phiếu 100 điểm', icon: 'ballot' },
        ...COMMUNITY_PAGES
      ]
    },
    member: {
      label: 'Thành viên đội',
      pages: [
        { id: 'member-progress', group: 'Đội của tôi', title: 'Tiến trình đội', icon: 'grid' },
        { id: 'member-media', group: 'Đội của tôi', title: 'Slide & Điểm cộng', icon: 'video' },
        ...COMMUNITY_PAGES
      ]
    }
  };

  /* ---------- CLIENT UI & CACHED API STATE ---------- */
  const STATE = {
    authenticated: false,
    realUser: null,
    effectiveUser: null,
    impersonating: false,
    allowImpersonateWrite: false,
    eventConfig: null,
    unreadMandatory: [],
    nextChecklistItem: null,
    demoAccounts: [],
    page: 'login',
    loading: false,
    sidebarCollapsed: false,
    lastUpdatedLabel: 'Vừa cập nhật',

    // UI Filters & Drafts (DN-02: Login password starts empty!)
    loginIdInput: '',
    loginPassInput: '',
    loginShowPass: false,
    loginError: '',
    showDemoAccounts: false,
    activationToken: '',
    activationInfo: null,

    accQuery: '', accSort: 'name_asc', accGroupBy: 'group', accRoleFilter: 'all', selectedAccIds: new Set(),
    teamQuery: '', teamSort: 'priority', teamGroupBy: 'room', teamFilter: 'all', showAllTeams: false, teamPageLimit: 36, selectedTeamIds: new Set(),
    selectedRoomCode: 'H209', selectedZoneIndex: 3, roomTeamSearch: '', zoneCoachMyOnly: true,
    roomEditLayout: false, roomLayoutDraft: null, roomLayoutUndo: [], roomLayoutDirty: false, roomQuickCheckin: false, roomBrush: 'zone',
    auditViewMode: 'matrix', auditRoomFilter: 'Tất cả', auditStatusFilter: 'all', auditMatrixSearch: '', auditMatrixLimit: 60, auditSelectedTeamId: '', auditTeamSearch: '',
    finalsRoomCode: 'D305',
    qualityTab: 'overview',
    activeMilestone: 'M1', livePreviewEnabled: false,
    navSeq: 0,
    drafts: { reg: null, milestones: {}, media: null, judge: {} },
    activeChannel: 'student-coach', commFilter: 'all', commSearch: '', commDraft: '', commTagDraft: 'Hỏi về Mốc kiểm tra', commMandatoryFlag: false, commTargetScope: 'all', commMobilePane: 'list',
    surveyTab: 'take', selectedSurveyId: 'S1', surveyTrackingId: '', surveyAnswers: {}, contribQuery: '', contribSort: 'points_desc', contribGroupBy: 'room',
    newSurvey: {
      title: '', description: '', audience: 'Toàn bộ học viên', points: 1,
      questions: [
        { text: 'Bạn đánh giá tốc độ phản hồi của sản phẩm thử nghiệm ở mức nào?', type: 'rating', required: true, options: [] },
        { text: 'Điểm nào khiến bạn muốn sử dụng lại sản phẩm này?', type: 'single', required: true, options: ['Tiết kiệm thời gian rõ rệt', 'Dễ thao tác ngay lần đầu', 'Kết quả chính xác & có trích dẫn'] }
      ]
    },
    faqCategory: 'Tất cả chủ đề', faqQuery: '', faqEditMode: false,
    votingTab: 'peoples_choice', votingMonitorRoom: 'H209',
    checklistFilter: 'all', checklistTab: 'mine',
    impQuery: '', impCatFilter: 'Tất cả khâu', impStatusFilter: 'Tất cả trạng thái', impAssigneeFilter: 'all', impSort: 'mentions_desc',
    judgeSelectedTeam: '', judgeMediaTab: 'slide', judgeDarkMode: false,
    leaderRegEditing: false,
    timerRunning: false, timerPhaseIdx: 1, timerSec: 272,
    warroomTieDraft: '', warroomIncidentDraft: '', warroomIncidentSev: 'Trung bình', warroomChime: false,

    // Live fetched API snapshots
    cache: {
      overview: null, accounts: [], rooms: [], roomSuggestions: [], teams: [], myTeam: null,
      milestones: null, milestoneMatrix: null, comms: null, mandatoryAnns: [], surveys: [], contributions: [],
      faqs: [], voting: null, clusterBallot: null, judge: null, finalsAudit: null,
      checklist: null, quality: null, warroom: { tieMode: 'wildcard', stageRevealed: 0, queue: [], incidents: [], tiedTeams: [], judgeProgress: [], ballotProgress: { submitted: 0, total: 0 }, winners: [] }
    }
  };

  const TIMER_PHASES = [
    { label: 'Chặng 1: Cắm dây & Chuẩn bị máy chiếu', dur: 60 },
    { label: 'Chặng 2: Trình bày & Chạy sản phẩm AI thật', dur: 300 },
    { label: 'Chặng 3: Ban Giám Khảo thử tình huống khó & Hỏi đáp', dur: 180 }
  ];

  function isStaffRole(rk) {
    return rk === 'admin' || rk === 'room-lead' || rk === 'judge';
  }
  function effRoleKey() {
    return STATE.authenticated && STATE.effectiveUser ? STATE.effectiveUser.roleKey : 'login';
  }
  function normalizeRoomCode(raw) {
    const s = String(raw || '').replace(/^Phòng\s+/i, '').trim();
    return (!s || s === 'Toàn sự kiện') ? 'H209' : s;
  }
  function userRoomCode() {
    if (!STATE.effectiveUser) return 'H209';
    return effRoleKey() === 'admin' ? STATE.selectedRoomCode : normalizeRoomCode(STATE.effectiveUser.roomCode);
  }
  function formatClock(sec) {
    const neg = sec < 0;
    const abs = Math.abs(Math.round(sec));
    const str = String(Math.floor(abs / 60)).padStart(2, '0') + ':' + String(abs % 60).padStart(2, '0');
    return neg ? ('+' + str) : str;
  }

  /* ---------- MEDIA PREVIEW WIDGET ---------- */
  function parseMediaPreview(rawUrl) {
    const url = String(rawUrl || '').trim();
    if (!url || !/^https?:\/\//i.test(url)) {
      return { supported: false, provider: 'Chưa có liên kết', reason: 'Vui lòng dán đường dẫn bắt đầu bằng https:// để kiểm tra xem trước.' };
    }
    const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/);
    if (yt) return { supported: true, provider: 'YouTube Video', embedUrl: 'https://www.youtube.com/embed/' + yt[1] };
    const gs = url.match(/docs\.google\.com\/presentation\/d\/([A-Za-z0-9_-]+)/);
    if (gs) return { supported: true, provider: 'Google Slides', embedUrl: 'https://docs.google.com/presentation/d/' + gs[1] + '/embed?start=false&loop=false' };
    const gd = url.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);
    if (gd) return { supported: true, provider: 'Google Drive (Tài liệu / Video)', embedUrl: 'https://drive.google.com/file/d/' + gd[1] + '/preview' };
    return {
      supported: false,
      provider: url.includes('github.com') ? 'GitHub' : 'Liên kết ngoài',
      reason: 'Nguồn liên kết này không hỗ trợ khung xem trước trực tiếp. Bạn vẫn bấm mở xem đầy đủ ở cửa sổ mới bình thường.'
    };
  }

  function renderPreviewBox(title, rawUrl) {
    const parsed = parseMediaPreview(rawUrl);
    return el('div', { className: 'preview-box' }, [
      el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-surface)', gap: '8px', flexWrap: 'wrap' } }, [
        el('div', { style: { display: 'flex', alignItems: 'center', gap: '7px', fontSize: '12.5px', fontWeight: '600' } }, [
          icon(title.toLowerCase().includes('video') ? 'video' : 'fileText', 15), title
        ]),
        el('div', { style: { display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' } }, [
          badge(parsed.supported ? 'success' : 'neutral', parsed.supported ? 'Hỗ trợ xem trước · ' + parsed.provider : 'Mở cửa sổ mới · ' + parsed.provider, parsed.supported ? 'check' : 'ext'),
          parsed.supported ? el('button', {
            type: 'button', className: 'btn btn-sm',
            onClick: () => { STATE.livePreviewEnabled = !STATE.livePreviewEnabled; renderApp(); }
          }, STATE.livePreviewEnabled ? 'Ẩn khung nhúng' : 'Bật xem trước trực tiếp') : null,
          rawUrl && /^https?:\/\//i.test(rawUrl)
            ? el('a', { href: rawUrl, target: '_blank', rel: 'noopener noreferrer', className: 'btn btn-sm' }, [icon('ext', 13), 'Mở tab mới'])
            : null
        ])
      ]),
      parsed.supported && STATE.livePreviewEnabled
        ? el('div', { className: 'preview-iframe-wrap' }, [
            el('iframe', { src: parsed.embedUrl, title: 'Xem trước ' + title, loading: 'lazy', sandbox: 'allow-scripts allow-same-origin allow-presentation', allowfullscreen: true })
          ])
        : el('div', { className: 'preview-fallback' }, [
            el('div', { style: { fontWeight: '600', fontSize: '13px' } }, parsed.supported ? 'Sẵn sàng xem trước trực tiếp từ ' + parsed.provider : 'Mở trực tiếp ở cửa sổ mới'),
            el('div', { style: { fontSize: '12.5px', color: 'var(--ink-secondary)', maxWidth: '64ch' } }, parsed.supported ? 'Bấm "Bật xem trước trực tiếp" phía trên để tải khung xem nhúng hoặc mở tab mới.' : parsed.reason),
            rawUrl && /^https?:\/\//i.test(rawUrl) ? el('div', { className: 'mono', style: { fontSize: '11.5px', color: 'var(--accent)', wordBreak: 'break-all' } }, rawUrl) : null
          ])
    ]);
  }

  /* ---------- SESSION SYNC & PAGE DATA LOADER ---------- */
  async function refreshSession() {
    const me = await api('GET', '/api/auth/me');
    STATE.authenticated = Boolean(me.authenticated);
    STATE.realUser = me.realUser || null;
    STATE.effectiveUser = me.effectiveUser || null;
    STATE.impersonating = Boolean(me.impersonating);
    STATE.allowImpersonateWrite = Boolean(me.allowImpersonateWrite);
    STATE.eventConfig = me.eventConfig || null;
    STATE.unreadMandatory = me.unreadMandatory || [];
    STATE.nextChecklistItem = me.nextChecklistItem || null;
    if (!STATE.authenticated) {
      STATE.page = 'login';
      const demo = await api('GET', '/api/auth/demo-accounts');
      STATE.demoAccounts = demo.accounts || [];
      if (demo.eventConfig) STATE.eventConfig = demo.eventConfig;
    } else {
      const rolePages = (ROLES[STATE.effectiveUser.roleKey] || ROLES.admin).pages;
      const hashPage = window.location.hash.replace('#', '');
      if (hashPage && rolePages.some(p => p.id === hashPage)) {
        STATE.page = hashPage;
      } else if (!rolePages.some(p => p.id === STATE.page)) {
        STATE.page = rolePages[0].id;
      }
      if (!isStaffRole(STATE.effectiveUser.roleKey) && STATE.activeChannel === 'coach-judge') {
        STATE.activeChannel = 'student-coach';
      }
    }
  }

  async function loadPageData() {
    if (!STATE.authenticated) return;
    const p = STATE.page;
    try {
      if (p === 'admin-overview') {
        STATE.cache.overview = await api('GET', '/api/overview');
      } else if (p === 'admin-accounts') {
        const res = await api('GET', '/api/accounts');
        STATE.cache.accounts = res.accounts;
      } else if (p === 'admin-rooms' || p === 'rl-floor') {
        const res = await api('GET', '/api/rooms');
        STATE.cache.rooms = res.rooms;
        STATE.cache.roomSuggestions = res.suggestions || [];
      } else if (p === 'admin-teams') {
        const res = await api('GET', '/api/teams');
        STATE.cache.teams = res.teams;
      } else if (p === 'admin-checkpoints' || p === 'rl-gates') {
        const [tRes, matRes, msRes] = await Promise.all([
          api('GET', '/api/teams'),
          api('GET', '/api/milestones/matrix?room=' + encodeURIComponent(STATE.auditRoomFilter) + '&status=' + encodeURIComponent(STATE.auditStatusFilter)),
          api('GET', '/api/milestones' + (STATE.auditSelectedTeamId ? ('?teamId=' + encodeURIComponent(STATE.auditSelectedTeamId)) : ''))
        ]);
        STATE.cache.teams = tRes.teams;
        STATE.cache.milestoneMatrix = matRes;
        STATE.cache.milestones = msRes;
        if (msRes && msRes.team) STATE.auditSelectedTeamId = msRes.team.id;
      } else if (p === 'leader-checkpoints' || p === 'leader-media') {
        STATE.cache.milestones = await api('GET', '/api/milestones');
      } else if (p === 'member-media') {
        const [msRes, cRes] = await Promise.all([api('GET', '/api/milestones'), api('GET', '/api/contributions')]);
        STATE.cache.milestones = msRes;
        STATE.cache.contributions = cRes.contributions || [];
      } else if (p === 'leader-register') {
        const res = await api('GET', '/api/teams/my');
        STATE.cache.myTeam = res.team;
      } else if (p === 'member-progress') {
        const [myRes, msRes, rmRes, clRes] = await Promise.all([
          api('GET', '/api/teams/my'), api('GET', '/api/milestones'), api('GET', '/api/rooms'), api('GET', '/api/checklists')
        ]);
        STATE.cache.myTeam = myRes.team;
        STATE.cache.milestones = msRes;
        STATE.cache.rooms = rmRes.rooms;
        STATE.cache.checklist = clRes;
      } else if (p === 'leader-vote') {
        STATE.cache.clusterBallot = await api('GET', '/api/voting/cluster-ballot');
      } else if (p === 'judge-desk') {
        STATE.cache.judge = await api('GET', '/api/judge/scores');
        if (STATE.cache.judge && STATE.cache.judge.finalists && STATE.cache.judge.finalists.length) {
          if (!STATE.cache.judge.finalists.some(f => f.name === STATE.judgeSelectedTeam)) {
            STATE.judgeSelectedTeam = STATE.cache.judge.finalists[0].name;
          }
        }
      } else if (p === 'rl-warroom' || p === 'rl-stage') {
        STATE.cache.warroom = await api('GET', '/api/warroom?room=' + encodeURIComponent(userRoomCode()));
        if (STATE.cache.warroom && typeof STATE.cache.warroom.timerSeconds === 'number' && !STATE.timerRunning) {
          STATE.timerSec = STATE.cache.warroom.timerSeconds;
          STATE.timerPhaseIdx = Math.max(0, Math.min(2, (STATE.cache.warroom.timerStage || 2) - 1));
        }
      } else if (p === 'admin-finals') {
        STATE.cache.finalsAudit = await api('GET', '/api/finals/audit?room=' + encodeURIComponent(STATE.finalsRoomCode));
      } else if (p === 'comm-hub') {
        const [cRes, mRes] = await Promise.all([
          api('GET', '/api/comms/messages?channel=' + encodeURIComponent(STATE.activeChannel) + '&status=' + encodeURIComponent(STATE.commFilter) + '&q=' + encodeURIComponent(STATE.commSearch)),
          api('GET', '/api/announcements/mandatory')
        ]);
        STATE.cache.comms = cRes;
        STATE.cache.mandatoryAnns = mRes.announcements;
      } else if (p === 'survey-hub') {
        const calls = [api('GET', '/api/surveys'), api('GET', '/api/contributions')];
        if (STATE.surveyTab === 'quality') calls.push(api('GET', '/api/quality/insights'));
        const [sRes, cRes, qRes] = await Promise.all(calls);
        STATE.cache.surveys = sRes.surveys;
        STATE.cache.contributions = cRes.contributions;
        if (qRes) STATE.cache.quality = qRes;
      } else if (p === 'faq-hub') {
        const res = await api('GET', '/api/faqs');
        STATE.cache.faqs = res.faqs;
      } else if (p === 'voting-hub') {
        STATE.cache.voting = await api('GET', '/api/voting/summary?room=' + encodeURIComponent(STATE.votingMonitorRoom));
      } else if (p === 'timeline-checklist') {
        STATE.cache.checklist = await api('GET', '/api/checklists');
      } else if (p === 'quality-insights') {
        STATE.cache.quality = await api('GET', '/api/quality/insights');
      }
      STATE.lastUpdatedLabel = 'Cập nhật ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    } catch (err) {
      if (err.status === 401) {
        STATE.authenticated = false;
        STATE.page = 'login';
      }
      showToast(err.message, true);
    }
  }

  async function goToPage(pageId) {
    clearToast();
    const seq = ++STATE.navSeq;
    STATE.page = pageId;
    if (pageId === 'survey-hub' && effRoleKey() === 'admin' && STATE.surveyTab === 'take') {
      STATE.surveyTab = 'tracking';
    }
    if (STATE.authenticated && pageId !== 'login') {
      window.location.hash = pageId;
    }
    await loadPageData();
    if (seq !== STATE.navSeq) return;
    renderApp();
    document.getElementById('main-content').scrollTop = 0;
  }

  async function doLogin(loginId, password) {
    STATE.loginError = '';
    try {
      await api('POST', '/api/auth/login', { loginId, password });
      await refreshSession();
      const firstPage = ROLES[STATE.effectiveUser.roleKey].pages[0].id;
      STATE.page = firstPage;
      window.location.hash = firstPage;
      await loadPageData();
      showToast('Đăng nhập thành công với tài khoản ' + STATE.effectiveUser.name);
      renderApp();
      if (STATE.effectiveUser && STATE.effectiveUser.mustChangePassword && !STATE.impersonating) {
        openChangePasswordDialog();
      }
    } catch (err) {
      STATE.loginError = err.message;
      showToast(err.message, true);
      renderApp();
    }
  }

  function openChangePasswordDialog() {
    const dlg = document.getElementById('action-dialog');
    document.getElementById('action-dialog-title').textContent = 'Đổi mật khẩu cá nhân';
    const body = document.getElementById('action-dialog-body'), footer = document.getElementById('action-dialog-footer');
    body.textContent = ''; footer.textContent = '';
    let p1 = '', p2 = '';
    body.appendChild(el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
      el('div', { className: 'alert alert-teal', style: { fontSize: '12.5px' } }, [icon('shield', 15), el('div', null, 'Tài khoản của bạn đang dùng mật khẩu tạm. Hãy đặt mật khẩu riêng (tối thiểu 6 ký tự) để bảo vệ bài nộp của đội.')]),
      el('div', { className: 'field' }, [el('label', { for: 'cp-p1' }, 'Mật khẩu mới (tối thiểu 6 ký tự)'), el('input', { id: 'cp-p1', type: 'password', className: 'input mono', autocomplete: 'new-password', onInput: e => { p1 = e.target.value; } })]),
      el('div', { className: 'field' }, [el('label', { for: 'cp-p2' }, 'Nhập lại mật khẩu mới'), el('input', { id: 'cp-p2', type: 'password', className: 'input mono', autocomplete: 'new-password', onInput: e => { p2 = e.target.value; } })])
    ]));
    footer.appendChild(el('button', { type: 'button', className: 'btn', onClick: () => dlg.close() }, 'Để sau'));
    footer.appendChild(el('button', {
      type: 'button', className: 'btn btn-primary',
      onClick: async () => {
        if (p1.length < 6) { showToast('Mật khẩu mới cần tối thiểu 6 ký tự.', true); return; }
        if (p1 !== p2) { showToast('Hai lần nhập mật khẩu chưa khớp nhau.', true); return; }
        try {
          await api('POST', '/api/auth/change-password', { newPassword: p1 });
          if (STATE.effectiveUser) STATE.effectiveUser.mustChangePassword = false;
          dlg.close();
          showToast('Đã cập nhật mật khẩu cá nhân thành công!');
        } catch (err) { showToast(err.message, true); }
      }
    }, 'Lưu mật khẩu mới'));
    dlg.showModal();
  }

  async function doLogout() {
    STATE.timerRunning = false;
    STATE.drafts = { reg: null, milestones: {}, media: null };
    try { await api('POST', '/api/auth/logout'); } catch { /* ignore */ }
    window.location.hash = '';
    await refreshSession();
    showToast('Đã đăng xuất an toàn.');
    renderApp();
  }

  async function startViewAs(accountId, allowWrite = false) {
    try {
      await api('POST', '/api/auth/impersonate', { targetUserId: accountId, allowWrite });
      await refreshSession();
      const pages = ROLES[STATE.effectiveUser.roleKey].pages;
      STATE.page = pages[0].id;
      STATE.votingTab = 'peoples_choice';
      STATE.surveyTab = STATE.effectiveUser.roleKey === 'admin' ? 'tracking' : 'take';
      STATE.activeMilestone = 'M1';
      STATE.auditSelectedTeamId = '';
      STATE.leaderRegEditing = false;
      STATE.drafts = { reg: null, milestones: {}, media: null, judge: {} };
      if (!isStaffRole(STATE.effectiveUser.roleKey) && STATE.activeChannel === 'coach-judge') {
        STATE.activeChannel = 'student-coach';
      }
      window.location.hash = STATE.page;
      await loadPageData();
      clearToast();
      renderApp();
      document.getElementById('main-content').scrollTop = 0;
    } catch (err) {
      showToast(err.message, true);
    }
  }

  async function toggleImpersonateWrite(nextWrite) {
    try {
      await api('POST', '/api/auth/impersonate', { toggleWrite: nextWrite });
      await refreshSession();
      showToast(nextWrite ? 'Đã bật quyền thao tác thay trong chế độ Xem thử.' : 'Đã chuyển chế độ Xem thử về chỉ đọc an toàn.');
      renderApp();
    } catch (err) {
      showToast(err.message, true);
    }
  }

  async function exitViewAs() {
    try {
      await api('POST', '/api/auth/impersonate', { targetUserId: null });
      await refreshSession();
      STATE.page = 'admin-overview';
      window.location.hash = 'admin-overview';
      await loadPageData();
      clearToast();
      renderApp();
    } catch (err) {
      showToast(err.message, true);
    }
  }

  async function ackAlert(alertId) {
    try {
      await api('POST', '/api/announcements/mandatory/' + encodeURIComponent(alertId) + '/ack');
      await refreshSession();
      await loadPageData();
      showToast('Đã xác nhận đọc thông báo.');
      renderApp();
    } catch (err) {
      showToast(err.message, true);
    }
  }

  /* ---------- SIDEBAR, HEADER, EVENT TIMELINE BAR & MOBILE BOTTOM NAV ---------- */
  function renderSidebarAndHeader() {
    const rk = effRoleKey();
    const roleObj = ROLES[rk] || ROLES.login;
    const effUser = STATE.effectiveUser;
    const shell = document.getElementById('app-shell');

    shell.classList.toggle('is-login', !STATE.authenticated);
    shell.classList.toggle('is-impersonating', Boolean(STATE.impersonating));
    shell.classList.toggle('is-collapsed', Boolean(STATE.sidebarCollapsed));

    const banner = document.getElementById('preview-banner');
    const writeChk = document.getElementById('chk-impersonate-write');
    if (STATE.impersonating && effUser) {
      banner.hidden = false;
      document.getElementById('preview-banner-text').textContent =
        'Đang xem như: ' + effUser.name + ' · ' + effUser.roleLabel + (STATE.allowImpersonateWrite ? ' (Cho phép thao tác)' : ' (Chỉ đọc)');
      if (writeChk) writeChk.checked = Boolean(STATE.allowImpersonateWrite);
    } else {
      banner.hidden = true;
    }

    const etb = document.getElementById('event-timeline-bar');
    if (etb) {
      if (!STATE.authenticated) {
        etb.hidden = true;
      } else {
        etb.hidden = false;
        const cfg = STATE.eventConfig || {};
        const cleanStageLabel = String(cfg.stageLabel || 'Theo dõi 4 Mốc').replace(/^Chặng\s+\d+\s*[·:\-–]\s*/i, '');
        document.getElementById('etb-stage').textContent = 'Chặng ' + (cfg.currentStage || 4);
        document.getElementById('etb-label').textContent = (cfg.eventDates || '28–29/11/2026') + ' · ' + cleanStageLabel;
        document.getElementById('etb-next').textContent = 'Kế tiếp: ' + (cfg.nextMilestone || 'Mốc 4') + ' (' + (cfg.nextDeadlineLabel || '14:30') + ')';
        const updEl = document.getElementById('etb-updated');
        updEl.textContent = STATE.lastUpdatedLabel;
        updEl.title = 'Bấm để làm mới dữ liệu trang hiện tại';
        updEl.style.cursor = 'pointer';
        updEl.onclick = async () => { await loadPageData(); renderApp(); showToast('Đã cập nhật dữ liệu mới nhất.'); };
      }
    }

    const isRealAdmin = STATE.authenticated && STATE.realUser && STATE.realUser.roleKey === 'admin';
    document.getElementById('btn-open-viewas').style.display = (isRealAdmin && !STATE.impersonating) ? '' : 'none';
    document.getElementById('open-cmd').style.display = STATE.authenticated ? '' : 'none';

    const notifBtn = document.getElementById('btn-open-notifs');
    const notifBadge = document.getElementById('notif-badge');
    if (!STATE.authenticated) {
      notifBtn.style.display = 'none';
    } else {
      notifBtn.style.display = '';
      const cnt = STATE.unreadMandatory.length;
      notifBadge.textContent = String(cnt);
      notifBadge.hidden = cnt === 0;
    }

    const curPage = roleObj.pages.find(p => p.id === STATE.page) || roleObj.pages[0];
    document.getElementById('bc-role').textContent = roleObj.label;
    document.getElementById('bc-title').textContent = curPage.title;
    document.title = curPage.title + ' · HackOS';

    const accBox = document.getElementById('sidebar-account');
    accBox.textContent = '';
    if (effUser) {
      accBox.appendChild(el('div', { className: 'sidebar-account-top' }, [
        el('span', { className: 'avatar-circle', 'aria-hidden': 'true' }, effUser.initials),
        el('div', { style: { minWidth: '0', flex: '1' } }, [
          el('div', { style: { fontWeight: '600', fontSize: '13px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, effUser.name),
          el('div', { style: { fontSize: '11.5px', color: 'var(--ink-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, effUser.scope)
        ])
      ]));
    }

    // Live sidebar attention badges (CH-05)
    const navBadgeCounts = {};
    if (STATE.cache.overview && STATE.cache.overview.conflictTeams > 0) navBadgeCounts['admin-teams'] = { n: STATE.cache.overview.conflictTeams, cls: '' };
    if (STATE.unreadMandatory.length > 0) navBadgeCounts['comm-hub'] = { n: STATE.unreadMandatory.length, cls: 'warn' };

    function buildMenu(afterClick) {
      const frag = document.createDocumentFragment();
      const groups = [];
      for (const p of roleObj.pages) {
        let g = groups.find(x => x.name === p.group);
        if (!g) { g = { name: p.group || roleObj.label, items: [] }; groups.push(g); }
        g.items.push(p);
      }
      for (const g of groups) {
        frag.appendChild(el('div', null, [
          el('div', { className: 'nav-group-label' }, g.name),
          el('ul', { className: 'nav-list', role: 'list' }, g.items.map(p => {
            const nb = navBadgeCounts[p.id];
            return el('li', null, el('button', {
              type: 'button', className: 'nav-item-btn', title: p.title,
              'aria-current': STATE.page === p.id ? 'page' : null,
              onClick: () => { goToPage(p.id); if (afterClick) afterClick(); }
            }, [
              icon(p.icon, 16),
              el('span', { className: 'nav-label-text' }, p.title),
              nb ? el('span', { className: 'nav-count-pill ' + nb.cls }, String(nb.n)) : null
            ]));
          }))
        ]));
      }
      return frag;
    }

    const dNav = document.getElementById('desktop-nav');
    dNav.textContent = ''; dNav.appendChild(buildMenu());
    const mNav = document.getElementById('mobile-nav-container');
    mNav.textContent = ''; mNav.appendChild(buildMenu(() => {
      document.getElementById('mobile-drawer').close();
      document.getElementById('open-mobile-nav').setAttribute('aria-expanded', 'false');
    }));

    // Mobile Bottom Nav Bar (MB-01): 4 role-focused quick tabs + Menu
    const mbn = document.getElementById('mobile-bottom-nav');
    if (mbn) {
      mbn.textContent = '';
      if (!STATE.authenticated) {
        mbn.hidden = true;
      } else {
        mbn.hidden = false;
        const quickIds = rk === 'admin'
          ? ['admin-overview', 'admin-teams', 'admin-checkpoints', 'comm-hub']
          : rk === 'leader'
            ? ['leader-checkpoints', 'leader-vote', 'comm-hub', 'timeline-checklist']
            : rk === 'member'
              ? ['member-progress', 'timeline-checklist', 'voting-hub', 'faq-hub']
              : rk === 'judge'
                ? ['judge-desk', 'timeline-checklist', 'comm-hub', 'faq-hub']
                : ['rl-floor', 'rl-gates', 'rl-warroom', 'comm-hub'];
        const shortMbnLabels = {
          'member-progress': 'Tiến độ', 'timeline-checklist': 'Việc', 'voting-hub': 'Bình chọn',
          'faq-hub': 'Hỏi đáp', 'leader-checkpoints': 'Nộp Mốc', 'leader-vote': 'Phiếu 100đ',
          'comm-hub': 'Liên lạc', 'judge-desk': 'Chấm thi', 'admin-overview': 'Tổng quan',
          'admin-teams': 'Đội thi', 'admin-checkpoints': 'Mốc bài', 'rl-floor': 'Sơ đồ',
          'rl-gates': 'Duyệt Mốc', 'rl-warroom': 'Điều hành'
        };
        const items = quickIds.map(id => roleObj.pages.find(p => p.id === id)).filter(Boolean);
        items.forEach(p => {
          mbn.appendChild(el('button', {
            type: 'button', className: 'mbn-btn',
            'aria-current': STATE.page === p.id ? 'page' : null,
            onClick: () => goToPage(p.id)
          }, [icon(p.icon, 18), el('span', null, shortMbnLabels[p.id] || p.title)]));
        });
        mbn.appendChild(el('button', {
          type: 'button', className: 'mbn-btn',
          onClick: () => {
            document.getElementById('open-mobile-nav').setAttribute('aria-expanded', 'true');
            document.getElementById('mobile-drawer').showModal();
          }
        }, [icon('grid', 18), el('span', null, 'Thêm')]));
      }
    }
  }

  function renderAckStrip() {
    // Suppress internal amber alert strip on Stage Projection so it never appears on hall projector
    if (!STATE.authenticated || !STATE.unreadMandatory.length || STATE.page === 'rl-stage') return null;
    const top = STATE.unreadMandatory[0];
    const isExpandedPage = STATE.page === 'admin-overview' || STATE.page === 'comm-hub';
    if (!isExpandedPage) {
      return el('div', { style: { maxWidth: '1320px', margin: '0 auto 10px' } }, [
        el('div', { className: 'ack-strip is-compact', role: 'alert' }, [
          el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flex: '1', minWidth: '0' } }, [
            icon('warn', 15),
            el('span', { className: 'ack-compact-title' }, STATE.unreadMandatory.length + ' thông báo chưa đọc: ' + top.title)
          ]),
          el('button', { type: 'button', className: 'btn btn-sm btn-primary', onClick: openNotifDialog }, 'Xem & Xác nhận')
        ])
      ]);
    }
    return el('div', { style: { maxWidth: '1320px', margin: '0 auto 14px' } }, [
      el('div', { className: 'ack-strip', role: 'alert' }, [
        el('div', { style: { display: 'flex', alignItems: 'flex-start', gap: '10px', flex: '1', minWidth: '240px' } }, [
          icon('warn', 18),
          el('div', { style: { display: 'flex', flexDirection: 'column', gap: '3px' } }, [
            el('div', { style: { display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' } }, [
              badge('warn', 'Thông báo quan trọng chưa đọc (' + STATE.unreadMandatory.length + ')'),
              el('strong', { style: { fontSize: '13.5px', color: '#78350F' } }, top.title),
              el('span', { className: 'mono', style: { fontSize: '11px', color: '#92400E' } }, top.time)
            ]),
            el('div', { style: { fontSize: '12.5px', color: '#78350F', lineHeight: '1.5' } }, top.body)
          ])
        ]),
        el('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap', flexShrink: 0 } }, [
          el('button', { type: 'button', className: 'btn btn-sm btn-primary', onClick: () => ackAlert(top.id) }, [icon('check', 14), 'Tôi đã đọc & nắm rõ'])
        ])
      ])
    ]);
  }

  /* ---------- DIALOGS: NOTIFICATIONS DRAWER (CB-01..06), VIEW-AS, GROUPED ⌘K (TN-01..09) ---------- */
  async function openNotifDialog() {
    const dlg = document.getElementById('notif-dialog');
    const body = document.getElementById('notif-body');
    body.textContent = 'Đang tải thông báo...';
    if (!dlg.open) dlg.showModal();
    try {
      const [annRes, clRes] = await Promise.all([api('GET', '/api/announcements/mandatory'), api('GET', '/api/checklists')]);
      const alerts = annRes.announcements || [];
      const unreadAlerts = alerts.filter(a => !a.myAck);
      const readAlerts = alerts.filter(a => a.myAck);
      const pendingTasks = (clRes.items || []).filter(i => !i.done).slice(0, 3);
      body.textContent = '';

      const renderAnnCard = a => el('div', { className: 'thread-card', style: !a.myAck ? { borderColor: 'var(--sem-warn-border)', background: 'var(--sem-warn-bg)' } : null }, [
        el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } }, [
          badge(a.myAck ? 'success' : 'warn', a.myAck ? 'Đã xác nhận · ' + a.myAck : 'Cần xác nhận đọc', a.myAck ? 'check' : 'warn'),
          el('span', { style: { fontSize: '11.5px', color: 'var(--ink-muted)' } }, a.time)
        ]),
        el('strong', { style: { fontSize: '13.5px' } }, a.title),
        el('div', { style: { fontSize: '12.5px', color: 'var(--ink-secondary)' } }, a.body),
        !a.myAck ? el('div', { style: { display: 'flex', justifyContent: 'flex-end' } }, [
          el('button', { type: 'button', className: 'btn btn-sm btn-primary', onClick: async () => { await ackAlert(a.id); openNotifDialog(); } }, [icon('check', 13), 'Tôi đã đọc & nắm rõ'])
        ]) : null
      ]);

      body.appendChild(el('div', { style: { display: 'flex', flexDirection: 'column', gap: '16px' } }, [
        el('section', { style: { display: 'flex', flexDirection: 'column', gap: '8px' } }, [
          el('div', { style: { fontSize: '12px', fontWeight: '600', color: 'var(--ink-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' } }, 'Chưa xác nhận đọc (' + unreadAlerts.length + ')'),
          ...(unreadAlerts.length ? unreadAlerts.map(renderAnnCard) : [el('div', { style: { fontSize: '12.5px', color: 'var(--sem-success)' } }, 'Bạn đã xác nhận toàn bộ thông báo quan trọng.')]),
          readAlerts.length ? el('details', { style: { marginTop: '4px' } }, [
            el('summary', { style: { fontSize: '12px', fontWeight: '600', color: 'var(--ink-muted)', padding: '6px 0' } }, 'Thông báo đã xác nhận (' + readAlerts.length + ')'),
            el('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '6px' } }, readAlerts.map(renderAnnCard))
          ]) : null
        ]),
        el('section', { style: { display: 'flex', flexDirection: 'column', gap: '8px' } }, [
          el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } }, [
            el('span', { style: { fontSize: '12px', fontWeight: '600', color: 'var(--ink-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' } }, 'Việc sắp tới của bạn'),
            el('button', { type: 'button', className: 'btn btn-sm', onClick: () => { dlg.close(); goToPage('timeline-checklist'); } }, 'Mở danh sách việc')
          ]),
          ...(pendingTasks.length ? pendingTasks.map(t => el('div', { className: 'card-subtle', style: { padding: '10px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' } }, [
            el('div', { style: { flex: '1', minWidth: '180px' } }, [
              el('div', { className: 'tabular', style: { fontSize: '11.5px', color: t.overdue ? 'var(--sem-danger)' : 'var(--accent)', fontWeight: '600' } }, t.day + ' · ' + t.time + (t.overdue ? ' · Quá hạn' : '')),
              el('div', { style: { fontWeight: '600', fontSize: '13px' } }, t.title)
            ]),
            el('button', { type: 'button', className: 'btn btn-sm', onClick: () => { dlg.close(); goToPage(t.targetPage); } }, [t.targetLabel, icon('arrowRight', 13)])
          ])) : [el('div', { style: { fontSize: '12.5px', color: 'var(--sem-success)' } }, 'Bạn đã hoàn thành toàn bộ các việc trong danh sách.')])
        ])
      ]));
    } catch (err) {
      body.textContent = err.message;
    }
  }

  async function openViewAsDialog() {
    const dlg = document.getElementById('viewas-dialog');
    const body = document.getElementById('viewas-body');
    body.textContent = 'Đang tải danh sách tài khoản...';
    dlg.showModal();
    try {
      const res = await api('GET', '/api/accounts');
      const allAccs = (res.accounts || []).filter(a => a.roleKey !== 'admin' && a.active);
      body.textContent = '';
      let q = '';
      const listWrap = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px' } });

      function drawList() {
        listWrap.textContent = '';
        const filtered = allAccs.filter(a => !q || (a.name + ' ' + a.loginId + ' ' + a.roleLabel + ' ' + a.scope).toLowerCase().includes(q));
        const byRole = {};
        for (const a of filtered) (byRole[a.roleLabel] = byRole[a.roleLabel] || []).push(a);
        for (const [rl, items] of Object.entries(byRole)) {
          listWrap.appendChild(el('div', { style: { fontSize: '11.5px', fontWeight: '600', color: 'var(--ink-muted)', marginTop: '4px' } }, rl + ' (' + items.length + ')'));
          for (const a of items) {
            const isCur = STATE.impersonating && STATE.effectiveUser && STATE.effectiveUser.id === a.id;
            listWrap.appendChild(el('button', {
              type: 'button', className: 'role-demo-btn',
              style: isCur ? { borderColor: 'var(--accent)', background: 'var(--accent-tint)' } : null,
              onClick: () => { dlg.close(); startViewAs(a.id); }
            }, [
              el('div', { style: { display: 'flex', flexDirection: 'column', gap: '2px' } }, [
                el('strong', { style: { fontSize: '13.5px' } }, a.name),
                el('span', { className: 'mono', style: { fontSize: '11.5px', color: 'var(--accent)' } }, a.loginId + ' · ' + a.scope)
              ]),
              badge(isCur ? 'teal' : 'neutral', isCur ? 'Đang xem thử' : 'Xem góc nhìn này', 'eye')
            ]));
          }
        }
      }

      body.appendChild(el('input', { className: 'input', 'aria-label': 'Tìm nhanh tài khoản xem thử', placeholder: 'Tìm nhanh theo tên, Mã học viên, phòng hoặc vai trò...', onInput: e => { q = e.target.value.toLowerCase().trim(); drawList(); } }));
      body.appendChild(listWrap);
      drawList();
    } catch (err) {
      body.textContent = err.message;
    }
  }

  function openCmdDialog() {
    if (!STATE.authenticated) return;
    const dlg = document.getElementById('cmd-dialog');
    const inp = document.getElementById('cmd-input');
    const list = document.getElementById('cmd-list');
    inp.value = '';
    let reqSeq = 0;

    async function searchNow(rawQ) {
      const seq = ++reqSeq;
      const q = (rawQ || '').trim();
      const rolePages = (ROLES[effRoleKey()] || ROLES.admin).pages;
      const pageHits = rolePages
        .filter(p => !q || (p.title + ' ' + (p.group || '')).toLowerCase().includes(q.toLowerCase()))
        .map(p => ({ kind: 'Màn hình', title: p.title, sub: p.group || '', ic: p.icon, go: () => goToPage(p.id) }));

      let apiHits = [];
      try {
        const res = await api('GET', '/api/search?q=' + encodeURIComponent(q));
        apiHits = (res.results || []).map(r => ({
          kind: r.kind, title: r.title, sub: r.sub,
          ic: r.kind === 'Phòng thi' ? 'layout' : r.kind === 'Lệnh nhanh' ? 'send' : r.kind === 'FAQ' ? 'help' : r.kind === 'Khảo sát' ? 'clipboard' : r.kind === 'Bình chọn' ? 'heart' : r.kind === 'Tài khoản' ? 'key' : 'users',
          go: () => {
            if (r.extra && r.extra.roomCode) STATE.selectedRoomCode = r.extra.roomCode;
            if (r.extra && r.extra.faqQuery) STATE.faqQuery = r.extra.faqQuery;
            if (r.extra && r.extra.surveyTab) STATE.surveyTab = r.extra.surveyTab;
            if (r.extra && r.extra.surveyId) { STATE.surveyTab = 'take'; STATE.selectedSurveyId = r.extra.surveyId; }
            if (r.extra && r.extra.votingTab) STATE.votingTab = r.extra.votingTab;
            if (r.extra && r.extra.teamQuery) STATE.teamQuery = r.extra.teamQuery;
            if (r.extra && r.extra.impersonateId && STATE.realUser && STATE.realUser.roleKey === 'admin') {
              return startViewAs(r.extra.impersonateId);
            }
            goToPage(r.page);
          }
        }));
      } catch { /* ignore */ }
      if (seq !== reqSeq) return;

      // Exact entity/room matches FIRST, then matching screens (TN-01, TN-02)
      const combined = q ? [...apiHits, ...pageHits].slice(0, 16) : [...pageHits.slice(0, 5), ...apiHits.slice(0, 9)];
      list.textContent = '';
      currentMatches = combined;
      selectedIdx = 0;
      if (!combined.length) {
        list.appendChild(el('li', { style: { padding: '16px', textAlign: 'center', color: 'var(--ink-muted)', fontSize: '13px' } }, 'Không tìm thấy kết quả phù hợp.'));
        return;
      }
      // Group results visually by kind without repeating kind badges on every row (TN-02, TN-03)
      const grouped = new Map();
      combined.forEach((r, idx) => {
        if (!grouped.has(r.kind)) grouped.set(r.kind, []);
        grouped.get(r.kind).push({ r, idx });
      });
      for (const [kindName, items] of grouped.entries()) {
        list.appendChild(el('li', { className: 'cmd-group-header', role: 'presentation' }, kindName));
        for (const { r, idx } of items) {
          list.appendChild(el('li', { role: 'option', 'aria-selected': String(idx === 0) }, el('button', {
            type: 'button', className: 'cmd-opt' + (idx === 0 ? ' is-selected' : ''),
            onClick: () => { dlg.close(); r.go(); }
          }, [
            icon(r.ic, 15),
            el('div', { style: { minWidth: '0', flex: '1' } }, [
              el('div', { style: { fontWeight: '600', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, r.title),
              el('div', { style: { fontSize: '11.5px', color: 'var(--ink-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, r.sub)
            ])
          ])));
        }
      }
    }

    let currentMatches = [];
    let selectedIdx = 0;
    function highlightIdx() {
      const btns = list.querySelectorAll('.cmd-opt');
      btns.forEach((b, i) => {
        b.classList.toggle('is-selected', i === selectedIdx);
        if (b.parentElement) b.parentElement.setAttribute('aria-selected', String(i === selectedIdx));
      });
      if (btns[selectedIdx]) btns[selectedIdx].scrollIntoView({ block: 'nearest' });
    }
    inp.onkeydown = e => {
      if (!currentMatches.length) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); selectedIdx = (selectedIdx + 1) % currentMatches.length; highlightIdx(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); selectedIdx = (selectedIdx - 1 + currentMatches.length) % currentMatches.length; highlightIdx(); }
      else if (e.key === 'Enter') { e.preventDefault(); dlg.close(); currentMatches[selectedIdx].go(); }
    };
    inp.oninput = e => searchNow(e.target.value);
    searchNow('');
    if (!dlg.open) dlg.showModal();
    inp.focus();
  }

  /* ---------- REUSABLE GROUPED TABLE ---------- */
  function renderGroupedTable(rows, groupKeyFn, headers, rowBuilder, fullTotalsMap) {
    const tbody = el('tbody');
    if (!rows.length) {
      tbody.appendChild(el('tr', null, el('td', { colspan: headers.length, style: { textAlign: 'center', padding: '22px', color: 'var(--ink-muted)' } }, 'Không có dữ liệu khớp điều kiện tìm kiếm.')));
    } else if (!groupKeyFn) {
      rows.forEach(r => tbody.appendChild(rowBuilder(r)));
    } else {
      const groups = new Map();
      for (const r of rows) {
        const k = groupKeyFn(r) || 'Khác';
        if (!groups.has(k)) groups.set(k, []);
        groups.get(k).push(r);
      }
      for (const [gName, items] of groups.entries()) {
        const fullCnt = fullTotalsMap && fullTotalsMap.get(gName);
        const label = (fullCnt && fullCnt > items.length)
          ? gName + ' (' + items.length + ' / ' + fullCnt + ' đang hiện)'
          : gName + ' (' + items.length + ')';
        tbody.appendChild(el('tr', { className: 'group-row' }, el('td', { colspan: headers.length }, label)));
        items.forEach(r => tbody.appendChild(rowBuilder(r)));
      }
    }
    return el('div', { className: 'table-wrap' }, el('table', { className: 'data-table' }, [
      el('thead', null, el('tr', null, headers.map(h => el('th', null, h)))),
      tbody
    ]));
  }

  /* ---------- SCREEN: BRANDED LOGIN + ACTIVATION + QUICK ROOM LOOKUP (DN-01..11, R2-KH-01..02) ---------- */
  function renderLogin() {
    const cfg = STATE.eventConfig || {};
    if (STATE.activationToken && STATE.activationInfo) {
      const info = STATE.activationInfo;
      let newPass = '', confirmPass = '';
      return el('div', { className: 'page-wrap', style: { maxWidth: '520px', paddingTop: '36px' } }, [
        el('article', { className: 'card' }, [
          el('div', { className: 'card-header' }, [
            el('div', null, [
              el('h1', { className: 'card-title', style: { fontSize: '18px' } }, 'Kích hoạt Tài khoản Thành viên'),
              el('p', { className: 'card-subtitle' }, 'Mini Hackathon AI Khóa 5 · VinUni')
            ]),
            badge(info.valid ? 'teal' : 'danger', info.valid ? 'Hợp lệ' : 'Hết hạn')
          ]),
          info.valid ? el('form', {
            className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '12px' },
            onSubmit: async e => {
              e.preventDefault();
              if (newPass.length < 6) { showToast('Mật khẩu cần tối thiểu 6 ký tự.', true); return; }
              if (newPass !== confirmPass) { showToast('Mật khẩu nhập lại chưa khớp.', true); return; }
              try {
                await api('POST', '/api/auth/activate', { token: STATE.activationToken, password: newPass });
                STATE.activationToken = '';
                STATE.activationInfo = null;
                if (window.history && window.history.replaceState) window.history.replaceState({}, '', '/');
                await refreshSession();
                const firstPage = ROLES[STATE.effectiveUser.roleKey].pages[0].id;
                STATE.page = firstPage;
                window.location.hash = firstPage;
                await loadPageData();
                showToast('Kích hoạt tài khoản thành công! Chào mừng ' + STATE.effectiveUser.name);
                renderApp();
              } catch (err) { showToast(err.message, true); }
            }
          }, [
            el('div', { className: 'card-subtle', style: { padding: '10px 12px', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '4px' } }, [
              el('strong', null, info.name),
              el('span', { className: 'mono', style: { fontSize: '12px', color: 'var(--accent)' } }, 'Tên đăng nhập: ' + info.loginId),
              el('span', { style: { fontSize: '12px', color: 'var(--ink-secondary)' } }, info.scope || info.roleLabel)
            ]),
            el('div', { className: 'field' }, [
              el('label', { for: 'act-p1' }, 'Đặt mật khẩu cá nhân (tối thiểu 6 ký tự)'),
              el('input', { id: 'act-p1', type: 'password', className: 'input mono', autocomplete: 'new-password', onInput: e => { newPass = e.target.value; } })
            ]),
            el('div', { className: 'field' }, [
              el('label', { for: 'act-p2' }, 'Nhập lại mật khẩu'),
              el('input', { id: 'act-p2', type: 'password', className: 'input mono', autocomplete: 'new-password', onInput: e => { confirmPass = e.target.value; } })
            ]),
            el('button', { type: 'submit', className: 'btn btn-primary', style: { width: '100%' } }, 'Kích hoạt & Đăng nhập ngay'),
            el('button', { type: 'button', className: 'btn btn-sm', onClick: () => { STATE.activationToken = ''; STATE.activationInfo = null; renderApp(); } }, 'Quay lại màn hình Đăng nhập')
          ]) : el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
            el('div', { className: 'alert alert-danger' }, [icon('warn', 16), el('div', null, info.error || 'Liên kết kích hoạt không hợp lệ hoặc đã được sử dụng.')]),
            el('button', { type: 'button', className: 'btn btn-primary', onClick: () => { STATE.activationToken = ''; STATE.activationInfo = null; renderApp(); } }, 'Về trang Đăng nhập')
          ])
        ])
      ]);
    }

    let lookupSid = '';
    const lookupResult = el('div', { style: { fontSize: '12.5px' } });
    async function doLookupRoom() {
      const sid = lookupSid.trim();
      if (!sid) { lookupResult.textContent = ''; return; }
      lookupResult.textContent = 'Đang tra cứu...';
      try {
        const res = await api('GET', '/api/public/lookup-room?studentId=' + encodeURIComponent(sid));
        lookupResult.textContent = '';
        lookupResult.appendChild(el('div', { className: 'alert alert-teal', style: { padding: '8px 10px', fontSize: '12.5px' } }, [
          icon('check', 14),
          el('div', null, [el('strong', null, 'Đội ' + res.teamName), ' — ', res.roomName + ' · ' + res.zone + (res.leadCoach ? (' (Trưởng phòng: ' + res.leadCoach + ')') : '')])
        ]));
      } catch (err) {
        lookupResult.textContent = '';
        lookupResult.appendChild(el('div', { style: { color: 'var(--sem-warn)', fontSize: '12px' } }, err.message));
      }
    }

    return el('div', { className: 'page-wrap', style: { maxWidth: '1000px', paddingTop: '24px' } }, [
      el('div', { className: 'login-shell' }, [
        el('div', { className: 'login-brand-panel' }, [
          el('div', { style: { display: 'flex', alignItems: 'center', gap: '10px' } }, [
            el('span', { className: 'brand-mark' }, 'H'),
            el('div', null, [
              el('div', { style: { fontFamily: 'var(--font-display)', fontWeight: '700', fontSize: '18px' } }, 'HackOS · VinUni'),
              el('div', { style: { fontSize: '12.5px', color: 'var(--ink-muted)' } }, cfg.eventName || 'Mini Hackathon AI Khóa 5')
            ])
          ]),
          el('h1', { className: 'page-title', style: { fontSize: '24px', marginTop: '4px' } }, 'Cổng điều hành ' + (cfg.eventName || 'Mini Hackathon AI')),
          el('p', { style: { margin: '0', color: 'var(--ink-secondary)', fontSize: '13.5px' } }, 'Thời gian: ' + (cfg.eventDates || '28–29/11/2026') + ' · 7 phòng thi · Quản lý toàn trình.'),
          el('div', { className: 'card-subtle', style: { padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px', color: 'var(--ink-secondary)' } }, [
            el('strong', { style: { color: 'var(--ink-primary)' } }, 'Tra cứu nhanh phòng thi (không cần đăng nhập)'),
            el('div', { style: { display: 'flex', gap: '6px' } }, [
              el('input', { className: 'input mono', style: { fontSize: '12.5px' }, 'aria-label': 'Nhập Mã học viên để tra cứu phòng thi', placeholder: 'Nhập Mã học viên (ví dụ: 2A202603487)...', onInput: e => { lookupSid = e.target.value; }, onKeydown: e => { if (e.key === 'Enter') { e.preventDefault(); doLookupRoom(); } } }),
              el('button', { type: 'button', className: 'btn btn-sm', onClick: doLookupRoom }, 'Tra cứu')
            ]),
            lookupResult
          ]),
          STATE.demoAccounts.length ? el('details', { open: Boolean(STATE.showDemoAccounts), onToggle: e => { STATE.showDemoAccounts = e.currentTarget.open; } }, [
            el('summary', { style: { fontSize: '12.5px', fontWeight: '600', color: 'var(--accent)', padding: '4px 0', cursor: 'pointer' } }, 'Môi trường dùng thử — Đăng nhập nhanh theo 5 vai trò'),
            el('div', { className: 'role-card-list', style: { marginTop: '8px' } }, STATE.demoAccounts.map(acc =>
              el('button', {
                type: 'button', className: 'role-demo-btn', style: { padding: '9px 12px' },
                onClick: () => {
                  STATE.loginIdInput = acc.loginId;
                  STATE.loginPassInput = acc.demoPassword;
                  doLogin(acc.loginId, acc.demoPassword);
                }
              }, [
                el('div', null, [
                  el('strong', { style: { fontSize: '13px' } }, acc.roleLabel + ' — ' + acc.name),
                  el('div', { style: { fontSize: '11.5px', color: 'var(--ink-muted)', marginTop: '2px' } }, acc.scope)
                ]),
                icon('arrowRight', 15)
              ])
            ))
          ]) : null
        ]),
        el('article', { className: 'card' }, [
          el('div', { className: 'card-header' }, [
            el('div', null, [
              el('h2', { className: 'card-title', style: { fontSize: '17px' } }, 'Đăng nhập tài khoản'),
              el('p', { className: 'card-subtitle' }, 'Nhập Email trường hoặc Mã học viên để vào không gian vai trò của bạn')
            ])
          ]),
          el('form', {
            className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '14px' },
            onSubmit: e => { e.preventDefault(); doLogin(STATE.loginIdInput, STATE.loginPassInput); }
          }, [
            STATE.loginError ? el('div', { className: 'alert alert-danger', role: 'alert' }, [icon('warn', 16), STATE.loginError]) : null,
            el('div', { className: 'field' }, [
              el('label', { for: 'login-id' }, 'Email hoặc Mã học viên'),
              el('input', {
                id: 'login-id', className: 'input mono', autocomplete: 'username',
                placeholder: 'Ví dụ: khang.le@vinuni.edu.vn hoặc 2A202603487',
                value: STATE.loginIdInput,
                onInput: e => { STATE.loginIdInput = e.target.value; }
              })
            ]),
            el('div', { className: 'field' }, [
              el('label', { for: 'login-pass' }, 'Mật khẩu'),
              el('div', { style: { display: 'flex', gap: '6px' } }, [
                el('input', {
                  id: 'login-pass', type: STATE.loginShowPass ? 'text' : 'password',
                  className: 'input mono', autocomplete: 'current-password',
                  placeholder: 'Nhập mật khẩu của bạn',
                  value: STATE.loginPassInput,
                  onInput: e => { STATE.loginPassInput = e.target.value; }
                }),
                el('button', {
                  type: 'button', className: 'btn', 'aria-label': STATE.loginShowPass ? 'Ẩn mật khẩu' : 'Hiện mật khẩu',
                  onClick: () => { STATE.loginShowPass = !STATE.loginShowPass; renderApp(); }
                }, icon('eye', 16))
              ])
            ]),
            el('button', { type: 'submit', className: 'btn btn-primary', style: { width: '100%', padding: '10px' } }, 'Đăng nhập'),
            el('div', { style: { fontSize: '12px', color: 'var(--ink-muted)', textAlign: 'center' } }, 'Quên mật khẩu? Liên hệ Key Coach (Lead phòng) của bạn để được đặt lại ngay.')
          ])
        ])
      ])
    ]);
  }

  /* ---------- SCREEN: OPERATIONAL ADMIN OVERVIEW (TQ-01..11) ---------- */
  function renderAdminOverview() {
    const ov = STATE.cache.overview;
    if (!ov) return el('div', { className: 'page-wrap' }, [el('div', { className: 'skeleton', style: { height: '120px' } })]);
    const cfg = ov.eventConfig || STATE.eventConfig || {};
    const curStage = cfg.currentStage || 4;
    const stages = [
      { n: 1, title: 'Cấp tài khoản', sub: ov.activatedUsers + '/' + ov.usersTotal + ' đã kích hoạt', go: () => goToPage('admin-accounts') },
      { n: 2, title: 'Đăng ký đội', sub: ov.teamsTotal + ' đội · ' + ov.conflictTeams + ' xung đột', go: () => goToPage('admin-teams') },
      { n: 3, title: 'Sơ đồ 7 phòng', sub: ov.roomsTotal + ' phòng thi', go: () => goToPage('admin-rooms') },
      { n: 4, title: 'Theo dõi 4 Mốc', sub: 'Hạn Mốc 4: 14:30', go: () => goToPage('admin-checkpoints') },
      { n: 5, title: 'Vòng 2 & Bình chọn', sub: ov.peoplesChoiceVotesTotal + ' phiếu', go: () => goToPage('voting-hub') },
      { n: 6, title: 'Kiểm toán & Đóng', sub: ov.improvementsDone + '/' + ov.improvementsTotal + ' đề xuất', go: () => goToPage('admin-finals') }
    ];
    const ma = ov.latestAnnouncement || { title: 'Thông báo mới nhất', read: 0, total: 0 };
    const actionItems = ov.actionItems || [];
    const roomMatrix = ov.roomMatrix || [];
    const recentActivity = ov.recentActivity || [];

    function openNewCohortWizard() {
      const dlg = document.getElementById('action-dialog');
      document.getElementById('action-dialog-title').textContent = 'Khởi tạo Khóa Hackathon mới';
      const body = document.getElementById('action-dialog-body'), footer = document.getElementById('action-dialog-footer');
      let step = 1;
      let eventName = 'Mini Hackathon AI Khóa 6';
      let eventDates = '12–13/04/2027';
      let demoMode = false;
      let keepRoomLayouts = true;
      let keepFaqs = true;
      let importMode = 'empty';
      let csvText = '';

      function drawWizard() {
        body.textContent = '';
        footer.textContent = '';
        const stepBar = el('div', { className: 'chip-bar', style: { marginBottom: '12px' } }, [
          ['1. Thông tin & Sao lưu', 1],
          ['2. Dữ liệu giữ lại', 2],
          ['3. Danh sách đội', 3]
        ].map(([lbl, n]) => el('span', { className: 'chip-btn', 'aria-pressed': String(step === n) }, lbl)));

        if (step === 1) {
          body.appendChild(el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
            stepBar,
            el('div', { className: 'alert alert-teal', style: { justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' } }, [
              el('span', { style: { fontSize: '12.5px' } }, 'Nên tải bản sao lưu khóa hiện tại trước khi xóa dữ liệu cũ.'),
              el('a', { href: '/api/exports/cohort-backup.json', download: 'hackos-cohort-backup.json', className: 'btn btn-sm' }, [icon('download', 13), 'Tải sao lưu (.json)'])
            ]),
            el('div', { className: 'field' }, [
              el('label', { for: 'nc-name' }, 'Tên khóa mới'),
              el('input', { id: 'nc-name', className: 'input', value: eventName, onInput: e => { eventName = e.target.value; } })
            ]),
            el('div', { className: 'field' }, [
              el('label', { for: 'nc-dates' }, 'Thời gian diễn ra'),
              el('input', { id: 'nc-dates', className: 'input', value: eventDates, placeholder: 'Ví dụ: 12–13/04/2027', onInput: e => { eventDates = e.target.value; } })
            ]),
            el('label', { style: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' } }, [
              el('input', { type: 'checkbox', checked: demoMode, onChange: e => { demoMode = e.target.checked; } }),
              'Bật chế độ dùng thử (hiện danh sách đăng nhập nhanh ngoài cổng)'
            ])
          ]));
          footer.appendChild(el('button', { type: 'button', className: 'btn', onClick: () => dlg.close() }, 'Hủy'));
          footer.appendChild(el('button', {
            type: 'button', className: 'btn btn-primary',
            onClick: () => {
              if (!eventName.trim() || !eventDates.trim()) { showToast('Vui lòng nhập Tên khóa và Thời gian.', true); return; }
              step = 2; drawWizard();
            }
          }, ['Tiếp theo', icon('arrowRight', 13)]));
        } else if (step === 2) {
          body.appendChild(el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
            stepBar,
            el('p', { style: { margin: 0, fontSize: '13px', color: 'var(--ink-secondary)' } }, 'Hệ thống sẽ giữ nguyên tài khoản Điều phối tổng, Key Coach và Giảng viên; đồng thời xóa sạch đội thi, bài nộp, phiếu chấm và tin nhắn của khóa cũ.'),
            el('label', { style: { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px', border: '1px solid var(--border-subtle)', borderRadius: 'var(--r-control)', cursor: 'pointer' } }, [
              el('input', { type: 'checkbox', checked: keepRoomLayouts, onChange: e => { keepRoomLayouts = e.target.checked; } }),
              el('div', null, [el('strong', { style: { fontSize: '13px' } }, 'Giữ nguyên sơ đồ lưới 7 phòng thi'), el('div', { style: { fontSize: '11.5px', color: 'var(--ink-muted)' } }, 'Giữ lại bố cục 15×15 và vị trí các cụm đã vẽ')])
            ]),
            el('label', { style: { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px', border: '1px solid var(--border-subtle)', borderRadius: 'var(--r-control)', cursor: 'pointer' } }, [
              el('input', { type: 'checkbox', checked: keepFaqs, onChange: e => { keepFaqs = e.target.checked; } }),
              el('div', null, [el('strong', { style: { fontSize: '13px' } }, 'Giữ lại kho Hỏi đáp Thường gặp'), el('div', { style: { fontSize: '11.5px', color: 'var(--ink-muted)' } }, 'Tái sử dụng các câu hỏi thể lệ đã biên soạn')])
            ])
          ]));
          footer.appendChild(el('button', { type: 'button', className: 'btn', onClick: () => { step = 1; drawWizard(); } }, 'Quay lại'));
          footer.appendChild(el('button', { type: 'button', className: 'btn btn-primary', onClick: () => { step = 3; drawWizard(); } }, ['Tiếp theo', icon('arrowRight', 13)]));
        } else {
          body.appendChild(el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
            stepBar,
            el('div', { className: 'segmented', style: { width: '100%' } }, [
              ['empty', 'Bắt đầu trống (0 đội)'],
              ['csv', 'Nhập danh sách từ CSV']
            ].map(([m, lbl]) => el('button', {
              type: 'button', className: 'seg-btn', style: { flex: '1' },
              'aria-pressed': String(importMode === m),
              onClick: () => { importMode = m; drawWizard(); }
            }, lbl))),
            importMode === 'csv' ? el('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px' } }, [
              el('input', {
                type: 'file', accept: '.csv,.txt', className: 'input',
                onChange: e => {
                  const file = e.target.files && e.target.files[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = ev => { csvText = String(ev.target.result || ''); drawWizard(); };
                  reader.readAsText(file);
                }
              }),
              el('textarea', {
                className: 'textarea mono', rows: 5, style: { fontSize: '11.5px' },
                placeholder: 'Tên đội,Khối lớp,Chủ đề,Phòng,Cụm,Tên Nhóm trưởng,Mã HV NT,TV2,Mã HV2,TV3,Mã HV3,TV4,Mã HV4\nAlphaAI,Khối L3A,Chủ đề A · Giáo dục,H209,Cụm 1,Nguyễn An,2A202700001,...',
                value: csvText,
                onInput: e => { csvText = e.target.value; }
              })
            ]) : el('div', { className: 'alert alert-warn', style: { fontSize: '12.5px' } }, [icon('warn', 15), el('div', null, 'Xác nhận khởi tạo sẽ đưa sự kiện về Chặng 1 và xóa toàn bộ dữ liệu thi đấu của khóa trước.')])
          ]));
          footer.appendChild(el('button', { type: 'button', className: 'btn', onClick: () => { step = 2; drawWizard(); } }, 'Quay lại'));
          footer.appendChild(el('button', {
            type: 'button', className: 'btn btn-warn',
            onClick: async () => {
              try {
                const res = await api('POST', '/api/event/new-cohort', {
                  eventName: eventName.trim(),
                  eventDates: eventDates.trim(),
                  demoMode,
                  keepRoomLayouts,
                  keepFaqs,
                  csvText: importMode === 'csv' ? csvText : ''
                });
                dlg.close();
                await refreshSession();
                await loadPageData();
                showToast('Đã khởi tạo "' + eventName.trim() + '" (Chặng 1 · ' + (res.importedTeams || 0) + ' đội)!');
                renderApp();
              } catch (err) { showToast(err.message, true); }
            }
          }, 'Khởi tạo Khóa mới'));
        }
      }
      drawWizard();
      dlg.showModal();
    }

    return el('div', { className: 'page-wrap' }, [
      el('div', { className: 'page-header' }, [
        el('div', null, [
          el('h1', { className: 'page-title' }, 'Tổng quan sự kiện'),
          el('p', { className: 'page-desc' }, (cfg.eventName || 'Mini Hackathon AI') + ' (' + (cfg.eventDates || '28–29/11/2026') + ') · ' + (cfg.stageLabel || 'Chặng 4'))
        ]),
        el('div', { className: 'header-actions' }, [
          el('button', { type: 'button', className: 'btn btn-sm', onClick: openNewCohortWizard }, [icon('plus', 14), 'Khởi tạo Khóa mới']),
          el('select', {
            className: 'select', 'aria-label': 'Chuyển chặng sự kiện hiện tại',
            style: { width: 'auto', fontSize: '12.5px', padding: '5px 10px' },
            value: String(curStage),
            onChange: async e => {
              const nextSt = Number(e.target.value);
              const stageMap = {
                1: { stageLabel: 'Cấp tài khoản & chuẩn bị', nextMilestone: 'Mốc 1', nextDeadlineLabel: '18:30 Thứ Sáu' },
                2: { stageLabel: 'Đăng ký đội & xếp chỗ', nextMilestone: 'Mốc 1', nextDeadlineLabel: '18:30 Thứ Sáu' },
                3: { stageLabel: 'Xếp sơ đồ 7 phòng thi', nextMilestone: 'Mốc 2', nextDeadlineLabel: '21:00 Thứ Sáu' },
                4: { stageLabel: 'Theo dõi 4 Mốc nộp bài', nextMilestone: 'Mốc 4', nextDeadlineLabel: '14:30 Thứ Bảy' },
                5: { stageLabel: 'Vòng 2 & Bình chọn Chung kết', nextMilestone: 'Khóa phiếu', nextDeadlineLabel: '16:30 Thứ Bảy' },
                6: { stageLabel: 'Kiểm toán & Vinh danh', nextMilestone: 'Tổng kết', nextDeadlineLabel: '17:30 Thứ Bảy' }
              };
              try {
                await api('PATCH', '/api/event-config', { currentStage: nextSt, ...(stageMap[nextSt] || {}) });
                await refreshSession();
                await loadPageData();
                showToast('Đã chuyển sự kiện sang Chặng ' + nextSt + '!');
                renderApp();
              } catch (err) { showToast(err.message, true); }
            }
          }, stages.map(s => el('option', { value: String(s.n), selected: s.n === curStage }, 'Chặng ' + s.n + ': ' + s.title))),
          el('button', { type: 'button', className: 'btn btn-primary', onClick: () => { STATE.activeChannel = 'announcements'; goToPage('comm-hub'); } }, [icon('send', 15), 'Phát thông báo'])
        ])
      ]),

      // 6-stage bar with ONLY current stage active (TQ-02)
      el('div', { className: 'flow-stepper' }, stages.map(s => {
        const cls = s.n < curStage ? ' is-done' : s.n === curStage ? ' is-active' : '';
        return el('button', { type: 'button', className: 'flow-step' + cls, onClick: s.go }, [
          el('div', { className: 'flow-step-top' }, [
            'Chặng ' + s.n + (s.n === curStage ? ' · Đang diễn ra' : ''),
            s.n < curStage ? icon('check', 13) : icon('arrowRight', 13)
          ]),
          el('div', { className: 'flow-step-title' }, s.title),
          el('div', { className: 'flow-step-sub' }, s.sub)
        ]);
      })),

      // 4 single-metric KPIs (TQ-04)
      el('section', { className: 'kpi-strip' }, [
        el('div', { className: 'kpi-card kpi-lead' }, [
          el('div', { className: 'kpi-label' }, 'Điểm chất lượng'),
          el('div', { className: 'kpi-value tabular' }, String(ov.qualityScore).replace('.', ',') + ' / 5,0'),
          el('div', { className: 'kpi-foot' }, [
            el('span', null, 'Chỉ số NPS +64 · ' + ov.improvementsDone + '/' + ov.improvementsTotal + ' đề xuất'),
            el('button', { type: 'button', className: 'btn btn-sm', onClick: () => goToPage('quality-insights') }, 'Xem chi tiết')
          ])
        ]),
        el('div', { className: 'kpi-card' }, [
          el('div', { className: 'kpi-label' }, 'Xác nhận đọc mới nhất'),
          el('div', { className: 'kpi-value tabular' }, ma.read + ' / ' + ma.total),
          el('div', { className: 'kpi-foot' }, [
            el('span', null, Math.max(0, ma.total - ma.read) + ' người chưa xác nhận'),
            el('button', { type: 'button', className: 'btn btn-sm', onClick: () => { STATE.activeChannel = 'announcements'; goToPage('comm-hub'); } }, 'Nhắc ngay')
          ])
        ]),
        el('div', { className: 'kpi-card' }, [
          el('div', { className: 'kpi-label' }, 'Tài khoản đã kích hoạt'),
          el('div', { className: 'kpi-value tabular' }, ov.activatedUsers + ' / ' + ov.usersTotal),
          el('div', { className: 'kpi-foot' }, [
            el('span', null, (ov.usersTotal - ov.activatedUsers) + ' tài khoản chưa đăng nhập'),
            el('button', { type: 'button', className: 'btn btn-sm', onClick: () => { STATE.accRoleFilter = 'unactivated'; goToPage('admin-accounts'); } }, 'Kiểm tra')
          ])
        ]),
        el('div', { className: 'kpi-card' }, [
          el('div', { className: 'kpi-label' }, 'Câu hỏi chờ tiếp nhận'),
          el('div', { className: 'kpi-value tabular' }, String(ov.openQuestions || 0)),
          el('div', { className: 'kpi-foot' }, [
            el('span', null, ov.teamsTotal + ' đội · ' + ov.roomsTotal + ' phòng'),
            el('button', { type: 'button', className: 'btn btn-sm', onClick: () => { STATE.activeChannel = 'student-coach'; goToPage('comm-hub'); } }, 'Mở kênh hỗ trợ')
          ])
        ])
      ]),

      // Prioritized Action Inbox ("Cần xử lý ngay" — TQ-01)
      el('article', { className: 'card' }, [
        el('div', { className: 'card-header' }, [
          el('h2', { className: 'card-title' }, 'Cần xử lý ngay (' + actionItems.length + ')'),
          el('span', { className: 'card-subtitle' }, 'Sắp xếp theo mức ưu tiên vận hành')
        ]),
        el('div', { className: 'card-body action-inbox' }, actionItems.length
          ? actionItems.map(item => el('div', { className: 'action-inbox-row sev-' + item.severity }, [
              el('div', { style: { flex: '1', minWidth: '220px' } }, [
                el('strong', { style: { fontSize: '13.5px' } }, item.title),
                el('div', { style: { fontSize: '12px', color: 'var(--ink-muted)', marginTop: '2px' } }, item.detail)
              ]),
              el('button', {
                type: 'button', className: 'btn btn-sm ' + (item.severity === 'danger' ? 'btn-primary' : ''),
                onClick: () => {
                  if (item.extra && item.extra.roomCode) STATE.selectedRoomCode = item.extra.roomCode;
                  goToPage(item.targetPage);
                }
              }, [item.ctaLabel, icon('arrowRight', 13)])
            ]))
          : [el('div', { style: { fontSize: '13px', color: 'var(--sem-success)' } }, 'Không có sự cố tồn đọng — mọi phòng thi đang vận hành ổn định.')]
        )
      ]),

      // 7 Rooms x 4 Milestones Matrix + Recent Activity Feed (TQ-03, TQ-11)
      el('div', { className: 'split-2-1' }, [
        el('article', { className: 'card' }, [
          el('div', { className: 'card-header' }, [
            el('h2', { className: 'card-title' }, 'Tiến độ 7 phòng × 4 Mốc nộp bài'),
            el('button', { type: 'button', className: 'btn btn-sm', onClick: () => { STATE.auditViewMode = 'matrix'; goToPage('admin-checkpoints'); } }, 'Mở ma trận đầy đủ')
          ]),
          el('div', { className: 'table-wrap' }, el('table', { className: 'data-table' }, [
            el('thead', null, el('tr', null, [
              el('th', null, 'Phòng'), el('th', null, 'Đội / An toàn'), el('th', null, 'Điểm danh'),
              el('th', null, 'Mốc 1–3'), el('th', null, 'Mốc 4'), el('th', null, 'Vòng 2')
            ])),
            el('tbody', null, roomMatrix.map(rm => el('tr', {
              className: 'row-clickable' + (rm.isOverloaded ? ' row-danger' : ''),
              onClick: () => { STATE.selectedRoomCode = rm.code; goToPage('admin-rooms'); }
            }, [
              el('td', null, [el('strong', null, rm.code), el('div', { style: { fontSize: '11.5px', color: 'var(--ink-muted)' } }, rm.leadCoach)]),
              el('td', { className: 'tabular' }, rm.isOverloaded ? badge('danger', rm.teams + '/' + rm.maxSafe + ' quá tải') : (rm.teams + '/' + rm.maxSafe)),
              el('td', { className: 'tabular' }, rm.checkedIn + '/' + rm.teams),
              el('td', { onClick: e => { e.stopPropagation(); STATE.auditRoomFilter = rm.code; STATE.auditViewMode = 'matrix'; goToPage('admin-checkpoints'); } }, el('span', { className: 'matrix-pill ok', title: 'Bấm để xem ma trận nộp bài phòng ' + rm.code }, (rm.mCounts.M1to3 ?? rm.mCounts.M3) + '/' + rm.teams)),
              el('td', { onClick: e => { e.stopPropagation(); STATE.auditRoomFilter = rm.code; STATE.auditViewMode = 'matrix'; goToPage('admin-checkpoints'); } }, el('span', { className: 'matrix-pill ' + (rm.mCounts.M4 > 0 ? 'warn' : 'neutral'), title: 'Bấm để kiểm tra Mốc 4 phòng ' + rm.code }, rm.mCounts.M4 + '/' + rm.teams)),
              el('td', { onClick: e => { e.stopPropagation(); STATE.finalsRoomCode = rm.code; goToPage('admin-finals'); } }, rm.finalsLocked ? badge('success', 'Đã chốt', 'lock') : badge('neutral', 'Đang mở'))
            ]))),
            roomMatrix.length ? el('tfoot', null, el('tr', { style: { fontWeight: '700', background: 'var(--bg-canvas)' } }, [
              el('td', null, 'Tổng 7 phòng'),
              el('td', { className: 'tabular' }, roomMatrix.reduce((s, r) => s + r.teams, 0) + '/' + roomMatrix.reduce((s, r) => s + r.maxSafe, 0)),
              el('td', { className: 'tabular' }, roomMatrix.reduce((s, r) => s + r.checkedIn, 0) + '/' + roomMatrix.reduce((s, r) => s + r.teams, 0)),
              el('td', { className: 'tabular' }, roomMatrix.reduce((s, r) => s + (r.mCounts.M1to3 ?? r.mCounts.M3), 0) + '/' + roomMatrix.reduce((s, r) => s + r.teams, 0)),
              el('td', { className: 'tabular' }, roomMatrix.reduce((s, r) => s + r.mCounts.M4, 0) + '/' + roomMatrix.reduce((s, r) => s + r.teams, 0)),
              el('td', null, roomMatrix.filter(r => r.finalsLocked).length + '/' + roomMatrix.length + ' đã chốt')
            ])) : null
          ]))
        ]),
        el('article', { className: 'card' }, [
          el('div', { className: 'card-header' }, [el('h2', { className: 'card-title' }, 'Hoạt động gần đây')]),
          el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '10px' } }, recentActivity.map(ev =>
            el('div', { style: { paddingBottom: '8px', borderBottom: '1px solid var(--border-subtle)', fontSize: '12.5px' } }, [
              el('div', { style: { color: 'var(--ink-primary)' } }, ev.text),
              el('div', { style: { fontSize: '11.5px', color: 'var(--ink-muted)', marginTop: '2px' } }, ev.time)
            ])
          ))
        ])
      ])
    ]);
  }

  /* ---------- SCREEN: ADMIN ACCOUNTS (MASKED PASSWORDS + CHIPS + DRAWER + BULK — TK-01..15) ---------- */
  function renderAdminAccounts() {
    const rows = STATE.cache.accounts || [];
    const roleLabels = { admin: 'Điều phối tổng', 'room-lead': 'Key Coach (Lead phòng)', judge: 'Giảng viên chấm thi', leader: 'Nhóm trưởng', member: 'Thành viên đội' };

    function openCreateAcc() {
      const dlg = document.getElementById('action-dialog');
      document.getElementById('action-dialog-title').textContent = 'Cấp tài khoản mới';
      const body = document.getElementById('action-dialog-body'), footer = document.getElementById('action-dialog-footer');
      body.textContent = ''; footer.textContent = '';
      let name = '', loginId = '', roleKey = 'room-lead', roomCode = 'Phòng H209';

      const roomOptions = ['Toàn sự kiện', 'Phòng H209', 'Phòng H210', 'Phòng H201', 'Phòng C401', 'Phòng D303', 'Phòng D304', 'Phòng D305'];
      body.appendChild(el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
        el('div', { className: 'field' }, [el('label', { for: 'ca-name' }, 'Họ và tên'), el('input', { id: 'ca-name', className: 'input', onInput: e => { name = e.target.value; } })]),
        el('div', { className: 'field' }, [el('label', { for: 'ca-id' }, 'Email hoặc Mã học viên'), el('input', { id: 'ca-id', className: 'input mono', onInput: e => { loginId = e.target.value; } })]),
        el('div', { className: 'form-grid' }, [
          el('div', { className: 'field' }, [
            el('label', { for: 'ca-role' }, 'Vai trò'),
            el('select', { id: 'ca-role', className: 'select', value: roleKey, onChange: e => { roleKey = e.target.value; } },
              Object.keys(roleLabels).map(k => el('option', { value: k, selected: k === roleKey }, roleLabels[k])))
          ]),
          el('div', { className: 'field' }, [
            el('label', { for: 'ca-room' }, 'Phòng phụ trách'),
            el('select', { id: 'ca-room', className: 'select', value: roomCode, onChange: e => { roomCode = e.target.value; } },
              roomOptions.map(rm => el('option', { value: rm, selected: rm === roomCode }, rm)))
          ])
        ])
      ]));
      footer.appendChild(el('button', { type: 'button', className: 'btn', onClick: () => dlg.close() }, 'Hủy'));
      footer.appendChild(el('button', {
        type: 'button', className: 'btn btn-primary',
        onClick: async () => {
          try {
            const res = await api('POST', '/api/accounts', { name, loginId, roleKey, roomCode, scope: roomCode });
            const acc = res.account;
            document.getElementById('action-dialog-title').textContent = 'Cấp tài khoản thành công';
            body.textContent = ''; footer.textContent = '';
            body.appendChild(el('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } }, [
              el('div', { className: 'alert alert-success' }, [icon('check', 16), el('div', null, 'Đã tạo tài khoản cho ' + acc.name + ' (' + (roleLabels[acc.roleKey] || acc.roleLabel) + ').')]),
              el('div', { className: 'card-subtle', style: { padding: '12px', display: 'flex', flexDirection: 'column', gap: '6px' } }, [
                el('div', { style: { fontSize: '12px', color: 'var(--ink-muted)' } }, 'Tên đăng nhập:'),
                el('strong', { className: 'mono', style: { fontSize: '14px' } }, acc.loginId),
                el('div', { style: { fontSize: '12px', color: 'var(--ink-muted)', marginTop: '4px' } }, 'Mật khẩu tạm cấp 1 lần (vui lòng sao chép gửi người dùng):'),
                el('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' } }, [
                  el('strong', { className: 'mono', style: { fontSize: '16px', color: 'var(--accent)' } }, acc.tempPass || '—'),
                  el('button', {
                    type: 'button', className: 'btn btn-sm btn-primary',
                    onClick: () => {
                      const clipText = 'Tài khoản HackOS · Tên đăng nhập: ' + acc.loginId + ' · Mật khẩu tạm: ' + (acc.tempPass || '');
                      if (navigator.clipboard) navigator.clipboard.writeText(clipText).catch(() => {});
                      showToast('Đã sao chép thông tin đăng nhập!');
                    }
                  }, [icon('copy', 13), 'Sao chép thông tin'])
                ])
              ])
            ]));
            footer.appendChild(el('button', { type: 'button', className: 'btn btn-primary', onClick: () => dlg.close() }, 'Đã sao chép & Đóng'));
            await loadPageData(); renderApp();
          } catch (err) { showToast(err.message, true); }
        }
      }, 'Tạo tài khoản'));
      dlg.showModal();
    }

    function openAccountDrawer(acc) {
      let name = acc.name, roleKey = acc.roleKey, roomCode = acc.roomCode, scope = acc.scope;
      let revealedPass = null;
      const passBox = el('div', { className: 'card-subtle', style: { padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' } });

      function drawPassBox() {
        passBox.textContent = '';
        passBox.appendChild(el('div', { style: { fontSize: '12px', fontWeight: '600', color: 'var(--ink-secondary)' } }, 'Mật khẩu tạm (che mặc định — ghi nhật ký khi mở)'));
        passBox.appendChild(el('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' } }, [
          el('span', { className: 'mono', style: { fontSize: '14px', fontWeight: '600', color: revealedPass ? 'var(--accent)' : 'var(--ink-muted)' } }, revealedPass || '••••••••'),
          el('div', { style: { display: 'flex', gap: '6px' } }, [
            acc.hasTempPass ? el('button', {
              type: 'button', className: 'btn btn-sm',
              onClick: async () => {
                try {
                  const res = await api('POST', '/api/accounts/' + encodeURIComponent(acc.id) + '/reveal-password');
                  revealedPass = res.password;
                  drawPassBox();
                  showToast('Đã ghi nhật ký mở xem mật khẩu tạm.');
                } catch (err) { showToast(err.message, true); }
              }
            }, [icon('eye', 13), 'Hiện']) : null,
            acc.roleKey !== 'admin' ? el('button', {
              type: 'button', className: 'btn btn-sm',
              onClick: () => openConfirmDialog({
                title: 'Đặt lại mật khẩu tạm',
                message: 'Tài khoản ' + acc.name + ' sẽ bị đăng xuất khỏi các thiết bị cũ và nhận mật khẩu tạm mới.',
                confirmLabel: 'Đặt lại mật khẩu',
                onConfirm: async () => {
                  try {
                    const res = await api('POST', '/api/accounts/' + encodeURIComponent(acc.id) + '/reset-password');
                    revealedPass = res.newPassword;
                    drawPassBox();
                    showToast('Đã đặt lại mật khẩu mới cho ' + acc.name);
                  } catch (err) { showToast(err.message, true); }
                }
              })
            }, 'Đặt lại') : null
          ])
        ]));
      }
      drawPassBox();

      const content = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
        el('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' } }, [
          el('span', { className: 'mono', style: { fontSize: '12.5px', color: 'var(--ink-muted)' } }, acc.loginId),
          acc.activated ? badge('success', 'Đăng nhập: ' + acc.lastLoginAt) : badge('warn', 'Chưa từng đăng nhập')
        ]),
        passBox,
        el('div', { className: 'field' }, [el('label', { for: 'ea-name' }, 'Họ và tên'), el('input', { id: 'ea-name', className: 'input', value: name, onInput: e => { name = e.target.value; } })]),
        el('div', { className: 'field' }, [
          el('label', { for: 'ea-role' }, 'Vai trò'),
          el('select', { id: 'ea-role', className: 'select', value: roleKey, disabled: acc.id === STATE.realUser.id, onChange: e => { roleKey = e.target.value; } },
            Object.entries(roleLabels).map(([k, l]) => el('option', { value: k, selected: k === roleKey }, l)))
        ]),
        el('div', { className: 'field' }, [el('label', { for: 'ea-room' }, 'Phòng phụ trách'), el('input', { id: 'ea-room', className: 'input', value: roomCode, onInput: e => { roomCode = e.target.value; } })]),
        el('div', { className: 'field' }, [el('label', { for: 'ea-scope' }, 'Phạm vi hiển thị'), el('input', { id: 'ea-scope', className: 'input', value: scope, onInput: e => { scope = e.target.value; } })])
      ]);

      openSideDrawer({
        title: acc.name,
        content,
        footer: [
          acc.id !== STATE.realUser.id ? el('button', {
            type: 'button', className: 'btn btn-sm',
            onClick: () => openConfirmDialog({
              title: acc.active ? 'Khóa tài khoản ' + acc.name + '?' : 'Mở khóa tài khoản ' + acc.name + '?',
              message: acc.active ? 'Người này sẽ bị đăng xuất ngay lập tức và không thể truy cập cho tới khi được mở lại.' : 'Tài khoản sẽ được phép đăng nhập trở lại.',
              confirmLabel: acc.active ? 'Khóa tài khoản' : 'Mở khóa',
              danger: acc.active,
              onConfirm: async () => {
                try {
                  const res = await api('PATCH', '/api/accounts/' + encodeURIComponent(acc.id) + '/toggle');
                  closeSideDrawer();
                  showToast((res.account.active ? 'Đã mở khóa ' : 'Đã khóa ') + acc.name);
                  await loadPageData(); renderApp();
                } catch (err) { showToast(err.message, true); }
              }
            })
          }, acc.active ? 'Khóa tài khoản' : 'Mở khóa') : null,
          el('button', {
            type: 'button', className: 'btn btn-sm btn-primary',
            onClick: async () => {
              try {
                await api('PATCH', '/api/accounts/' + encodeURIComponent(acc.id), { name, roleKey, roomCode, scope });
                closeSideDrawer();
                showToast('Đã cập nhật thông tin tài khoản.');
                await loadPageData(); renderApp();
              } catch (err) { showToast(err.message, true); }
            }
          }, 'Lưu thay đổi')
        ]
      });
    }

    const bulkWrap = el('div');
    const tableWrap = el('div');

    function drawBulkBar() {
      bulkWrap.textContent = '';
      if (!STATE.selectedAccIds.size) return;
      const ids = [...STATE.selectedAccIds];
      bulkWrap.appendChild(el('div', { className: 'bulk-bar' }, [
        el('span', null, 'Đã chọn ' + ids.length + ' tài khoản'),
        el('div', { style: { display: 'flex', gap: '8px' } }, [
          el('button', {
            type: 'button', className: 'btn btn-sm btn-outline-dark',
            onClick: () => openConfirmDialog({
              title: 'Khóa ' + ids.length + ' tài khoản đã chọn?',
              message: 'Toàn bộ tài khoản được chọn sẽ bị đăng xuất ngay lập tức.',
              confirmLabel: 'Khóa hàng loạt', danger: true,
              onConfirm: async () => {
                await api('POST', '/api/accounts/bulk', { ids, action: 'lock' });
                STATE.selectedAccIds.clear();
                showToast('Đã khóa ' + ids.length + ' tài khoản.');
                await loadPageData(); renderApp();
              }
            })
          }, 'Khóa đã chọn'),
          el('button', {
            type: 'button', className: 'btn btn-sm btn-ghost-dark',
            onClick: async () => {
              await api('POST', '/api/accounts/bulk', { ids, action: 'unlock' });
              STATE.selectedAccIds.clear();
              showToast('Đã mở khóa ' + ids.length + ' tài khoản.');
              await loadPageData(); renderApp();
            }
          }, 'Mở khóa'),
          el('button', { type: 'button', className: 'btn btn-sm btn-ghost-dark', onClick: () => { STATE.selectedAccIds.clear(); drawAccTable(); drawBulkBar(); } }, 'Bỏ chọn')
        ])
      ]));
    }

    function drawAccTable() {
      let filtered = rows.filter(a => !STATE.accQuery || (a.name + ' ' + a.loginId + ' ' + a.roleLabel + ' ' + a.scope).toLowerCase().includes(STATE.accQuery.toLowerCase()));
      if (STATE.accRoleFilter === 'unactivated') filtered = filtered.filter(a => !a.activated);
      else if (STATE.accRoleFilter === 'staff') filtered = filtered.filter(a => ['admin', 'room-lead'].includes(a.roleKey));
      else if (STATE.accRoleFilter === 'judge') filtered = filtered.filter(a => a.roleKey === 'judge');
      else if (STATE.accRoleFilter === 'student') filtered = filtered.filter(a => ['leader', 'member'].includes(a.roleKey));

      // Place staff group BEFORE students when grouped by group (TK-17)
      const grpOrd = { 'Ban Điều phối & Key Coach': 0, 'Giảng viên chấm thi': 1, 'Tài khoản Đội & Thành viên': 2 };
      filtered.sort((a, b) => {
        if (STATE.accGroupBy === 'group' && grpOrd[a.groupLabel] !== grpOrd[b.groupLabel]) {
          return (grpOrd[a.groupLabel] ?? 9) - (grpOrd[b.groupLabel] ?? 9);
        }
        if (STATE.accSort === 'role') return a.roleLabel.localeCompare(b.roleLabel, 'vi');
        if (STATE.accSort === 'active') return Number(b.active) - Number(a.active);
        return a.name.localeCompare(b.name, 'vi');
      });
      tableWrap.textContent = '';
      tableWrap.appendChild(renderGroupedTable(
        filtered,
        STATE.accGroupBy === 'none' ? null : (a => STATE.accGroupBy === 'group' ? a.groupLabel : a.roomCode),
        ['', 'Họ và tên', 'Tên đăng nhập', 'Vai trò', 'Phạm vi', 'Đăng nhập cuối', 'Thao tác'],
        a => el('tr', { className: 'row-clickable' + (!a.active ? ' row-danger' : ''), onClick: e => { if (e.target.closest('button,input')) return; openAccountDrawer(a); } }, [
          el('td', null, a.id !== STATE.realUser.id ? el('input', {
            type: 'checkbox', 'aria-label': 'Chọn ' + a.name,
            checked: STATE.selectedAccIds.has(a.id),
            onChange: e => { if (e.target.checked) STATE.selectedAccIds.add(a.id); else STATE.selectedAccIds.delete(a.id); drawBulkBar(); }
          }) : null),
          el('td', { style: { fontWeight: '600' } }, [a.name, !a.active ? el('span', { style: { marginLeft: '6px' } }, badge('danger', 'Đã khóa')) : null]),
          el('td', { className: 'mono', style: { fontSize: '12px', color: 'var(--ink-secondary)' } }, a.loginId),
          el('td', null, badge(a.roleKey === 'admin' ? 'teal' : a.roleKey === 'judge' ? 'info' : 'neutral', roleLabels[a.roleKey] || a.roleLabel)),
          el('td', { style: { fontSize: '12px', color: 'var(--ink-secondary)' } }, a.scope),
          el('td', { style: { fontSize: '12px' } }, a.activated ? el('span', { style: { color: 'var(--ink-secondary)' } }, a.lastLoginAt) : badge('warn', 'Chưa kích hoạt')),
          el('td', null, el('div', { style: { display: 'flex', gap: '6px' } }, [
            a.roleKey !== 'admin' && a.active ? el('button', { type: 'button', className: 'btn btn-sm', onClick: () => startViewAs(a.id) }, [icon('eye', 13), 'Xem thử']) : null,
            el('button', { type: 'button', className: 'btn btn-sm', onClick: () => openAccountDrawer(a) }, 'Chi tiết')
          ]))
        ])
      ));
    }
    drawAccTable();
    drawBulkBar();

    const chips = [
      { id: 'all', label: 'Tất cả (' + rows.length + ')' },
      { id: 'unactivated', label: 'Chưa kích hoạt (' + rows.filter(r => !r.activated).length + ')' },
      { id: 'staff', label: 'Điều phối & Key Coach (' + rows.filter(r => ['admin', 'room-lead'].includes(r.roleKey)).length + ')' },
      { id: 'judge', label: 'Giảng viên (' + rows.filter(r => r.roleKey === 'judge').length + ')' },
      { id: 'student', label: 'Đội thi (' + rows.filter(r => ['leader', 'member'].includes(r.roleKey)).length + ')' }
    ];

    return el('div', { className: 'page-wrap' }, [
      el('div', { className: 'page-header' }, [
        el('div', null, [
          el('h1', { className: 'page-title' }, 'Tài khoản (' + rows.length + ')'),
          el('p', { className: 'page-desc' }, 'Mật khẩu tạm được che mặc định. Bấm vào từng dòng để xem chi tiết, đổi phòng, đặt lại mật khẩu hoặc khóa tài khoản.')
        ]),
        el('div', { className: 'header-actions' }, [
          el('button', { type: 'button', className: 'btn btn-primary', onClick: openCreateAcc }, [icon('userPlus', 15), 'Cấp tài khoản'])
        ])
      ]),
      el('div', { className: 'chip-bar' }, chips.map(c => el('button', {
        type: 'button', className: 'chip-btn', 'aria-pressed': String(STATE.accRoleFilter === c.id),
        onClick: () => { STATE.accRoleFilter = c.id; renderApp(); }
      }, c.label))),
      bulkWrap,
      el('article', { className: 'card' }, [
        el('div', { className: 'smart-toolbar' }, [
          el('input', { className: 'input search-box', 'aria-label': 'Tìm nhanh tài khoản', placeholder: 'Tìm tên, Email, Mã học viên hoặc phòng...', value: STATE.accQuery, onInput: e => { STATE.accQuery = e.target.value; drawAccTable(); } }),
          el('select', { className: 'select', 'aria-label': 'Sắp xếp tài khoản', value: STATE.accSort, onChange: e => { STATE.accSort = e.target.value; drawAccTable(); } }, [
            el('option', { value: 'name_asc', selected: STATE.accSort === 'name_asc' }, 'Sắp xếp: Tên A → Z'),
            el('option', { value: 'role', selected: STATE.accSort === 'role' }, 'Sắp xếp: Vai trò'),
            el('option', { value: 'active', selected: STATE.accSort === 'active' }, 'Sắp xếp: Trạng thái')
          ]),
          el('select', { className: 'select', 'aria-label': 'Gom nhóm tài khoản', value: STATE.accGroupBy, onChange: e => { STATE.accGroupBy = e.target.value; drawAccTable(); } }, [
            el('option', { value: 'group', selected: STATE.accGroupBy === 'group' }, 'Nhóm: Đối tượng'),
            el('option', { value: 'room', selected: STATE.accGroupBy === 'room' }, 'Nhóm: Phòng'),
            el('option', { value: 'none', selected: STATE.accGroupBy === 'none' }, 'Không gom nhóm')
          ])
        ]),
        tableWrap
      ])
    ]);
  }

  /* ---------- SCREEN: ADMIN TEAMS (NOISE-FREE + 4-DOT MILESTONES + CONFLICT DRAWER — DT-01..15) ---------- */
  function renderAdminTeams() {
    const allTeams = STATE.cache.teams || [];
    const bulkWrap = el('div');
    const tableWrap = el('div');

    function openTeamDrawer(t) {
      let resolutionNote = 'Đã rà soát danh sách 4 thành viên và cập nhật đúng Mã học viên.';
      let coachNote = t.coachNote || '';
      let moveRoom = t.roomCode;
      let moveZone = t.zone;

      const content = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '14px' } }, [
        el('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' } }, [
          badge('neutral', t.room + ' · ' + t.zone),
          badge('neutral', t.track),
          t.status === 'Cần xử lý' ? badge(t.severity, 'Có xung đột', 'warn') : null
        ]),
        t.status === 'Cần xử lý' ? el('div', { className: 'alert alert-danger' }, [
          icon('warn', 16),
          el('div', null, [
            el('strong', null, 'Chẩn đoán xung đột'),
            el('div', { style: { marginTop: '2px' } }, t.note)
          ])
        ]) : null,
        el('div', { className: 'card-subtle', style: { padding: '12px' } }, [
          el('strong', { style: { fontSize: '12.5px', display: 'block', marginBottom: '8px' } }, 'Danh sách 4 thành viên'),
          ...t.members.map(m => el('div', { style: { display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: '12.5px' } }, [
            el('span', null, m.name || el('em', { style: { color: 'var(--ink-muted)' } }, 'Chưa có tên')),
            el('span', { className: 'mono', style: { color: 'var(--ink-secondary)' } }, m.studentId || '—')
          ]))
        ]),
        t.status === 'Cần xử lý' ? el('div', { className: 'field' }, [
          el('label', { for: 'res-note' }, 'Ghi chú xử lý xung đột'),
          el('input', { id: 'res-note', className: 'input', value: resolutionNote, onInput: e => { resolutionNote = e.target.value; } })
        ]) : null,
        el('div', { className: 'form-grid' }, [
          el('div', { className: 'field' }, [
            el('label', { for: 'tm-rm' }, 'Phòng thi'),
            el('select', { id: 'tm-rm', className: 'select', value: moveRoom, onChange: e => { moveRoom = e.target.value; } },
              ['H209', 'H210', 'H201', 'C401', 'D303', 'D304', 'D305'].map(rc => el('option', { value: rc, selected: rc === moveRoom }, 'Phòng ' + rc)))
          ]),
          el('div', { className: 'field' }, [
            el('label', { for: 'tm-zn' }, 'Cụm thi'),
            el('input', { id: 'tm-zn', className: 'input', value: moveZone, onInput: e => { moveZone = e.target.value; } })
          ])
        ]),
        el('div', { className: 'field' }, [
          el('label', { for: 'tm-note' }, 'Ghi chú nội bộ của Key Coach'),
          el('input', { id: 'tm-note', className: 'input', placeholder: 'Ví dụ: Cần hỗ trợ kết nối máy chiếu...', value: coachNote, onInput: e => { coachNote = e.target.value; } })
        ])
      ]);

      openSideDrawer({
        title: t.name,
        content,
        footer: [
          el('button', {
            type: 'button', className: 'btn btn-sm',
            onClick: () => { closeSideDrawer(); STATE.auditViewMode = 'detail'; STATE.auditSelectedTeamId = t.id; goToPage('admin-checkpoints'); }
          }, 'Xem 4 Mốc'),
          t.status === 'Cần xử lý' ? el('button', {
            type: 'button', className: 'btn btn-sm btn-primary',
            onClick: async () => {
              try {
                await api('POST', '/api/teams/' + encodeURIComponent(t.id) + '/resolve', { note: resolutionNote });
                closeSideDrawer();
                showToast('Đã đánh dấu xử lý xong xung đột cho ' + t.name);
                await loadPageData(); renderApp();
              } catch (err) { showToast(err.message, true); }
            }
          }, 'Xác nhận đã gỡ xung đột') : el('button', {
            type: 'button', className: 'btn btn-sm btn-primary',
            onClick: async () => {
              try {
                if (moveRoom !== t.roomCode || moveZone !== t.zone) {
                  await api('POST', '/api/rooms/move-team', { teamId: t.id, targetRoomCode: moveRoom, targetZoneName: moveZone });
                }
                await api('PATCH', '/api/teams/' + encodeURIComponent(t.id) + '/ops', { coachNote });
                closeSideDrawer();
                showToast('Đã cập nhật thông tin đội ' + t.name);
                await loadPageData(); renderApp();
              } catch (err) { showToast(err.message, true); }
            }
          }, 'Lưu cập nhật')
        ]
      });
    }

    function drawBulkBar() {
      bulkWrap.textContent = '';
      if (!STATE.selectedTeamIds.size) return;
      const ids = [...STATE.selectedTeamIds];
      let targetRoom = 'D303', targetZone = 'Cụm 1';
      bulkWrap.appendChild(el('div', { className: 'bulk-bar' }, [
        el('span', null, 'Đã chọn ' + ids.length + ' đội'),
        el('div', { style: { display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' } }, [
          el('button', {
            type: 'button', className: 'btn btn-sm btn-ghost-dark',
            onClick: async () => {
              await api('POST', '/api/teams/bulk', { ids, action: 'checkin' });
              STATE.selectedTeamIds.clear();
              showToast('Đã điểm danh có mặt cho ' + ids.length + ' đội.');
              await loadPageData(); renderApp();
            }
          }, 'Điểm danh có mặt'),
          el('select', { className: 'select', 'aria-label': 'Chọn phòng chuyển hàng loạt', style: { width: 'auto', background: '#27272A', color: '#fff', borderColor: '#3F3F46', padding: '4px 8px' }, onChange: e => { targetRoom = e.target.value; } },
            ['D303', 'D304', 'D305', 'H209', 'H210', 'H201', 'C401'].map(r => el('option', { value: r }, 'Chuyển tới ' + r))),
          el('select', { className: 'select', 'aria-label': 'Chọn cụm chuyển hàng loạt', style: { width: 'auto', background: '#27272A', color: '#fff', borderColor: '#3F3F46', padding: '4px 8px' }, onChange: e => { targetZone = e.target.value; } },
            ['Cụm 1', 'Cụm 2', 'Cụm 3', 'Cụm 4', 'Cụm 5', 'Cụm 6'].map(z => el('option', { value: z }, z))),
          el('button', {
            type: 'button', className: 'btn btn-sm btn-primary',
            onClick: async () => {
              await api('POST', '/api/teams/bulk', { ids, action: 'move', targetRoomCode: targetRoom, targetZoneName: targetZone || 'Cụm 1' });
              STATE.selectedTeamIds.clear();
              showToast('Đã chuyển ' + ids.length + ' đội sang Phòng ' + targetRoom + ' · ' + (targetZone || 'Cụm 1'));
              await loadPageData(); renderApp();
            }
          }, 'Chuyển phòng'),
          el('button', { type: 'button', className: 'btn btn-sm btn-ghost-dark', onClick: () => { STATE.selectedTeamIds.clear(); drawTeamsTable(); drawBulkBar(); } }, 'Bỏ chọn')
        ])
      ]));
    }

    function drawTeamsTable() {
      const q = STATE.teamQuery.trim().toLowerCase();
      let rows = allTeams.filter(t => !q || (t.name + ' ' + t.leader + ' ' + t.room + ' ' + t.track + ' ' + t.note).toLowerCase().includes(q));
      if (STATE.teamFilter === 'conflicts') rows = rows.filter(t => t.status === 'Cần xử lý');
      else if (STATE.teamFilter === 'absent') rows = rows.filter(t => !t.checkedIn);

      const roomOrd = { 'Phòng H209': 0, 'Phòng H210': 1, 'Phòng H201': 2, 'Phòng C401': 3, 'Phòng D303': 4, 'Phòng D304': 5, 'Phòng D305': 6 };
      rows.sort((a, b) => {
        if (STATE.teamSort === 'priority') return (a.status === 'Cần xử lý' ? 0 : 1) - (b.status === 'Cần xử lý' ? 0 : 1) || (roomOrd[a.room] ?? 9) - (roomOrd[b.room] ?? 9) || a.name.localeCompare(b.name, 'vi');
        if (STATE.teamSort === 'room') return (roomOrd[a.room] ?? 9) - (roomOrd[b.room] ?? 9) || a.name.localeCompare(b.name, 'vi');
        return a.name.localeCompare(b.name, 'vi');
      });
      const limit = STATE.showAllTeams || q || STATE.teamFilter !== 'all' ? rows.length : Math.min(rows.length, STATE.teamPageLimit || 36);
      const visible = rows.slice(0, limit);
      const fullTotalsMap = new Map();
      if (STATE.teamGroupBy !== 'none') {
        for (const r of rows) {
          const gk = r[STATE.teamGroupBy] || 'Khác';
          fullTotalsMap.set(gk, (fullTotalsMap.get(gk) || 0) + 1);
        }
      }

      const dotCls = st => (!st || st.includes('Chờ') || st.includes('Chưa')) ? 'muted' : st.includes('khóa') ? 'warn' : 'ok';

      tableWrap.textContent = '';
      tableWrap.appendChild(renderGroupedTable(
        visible,
        STATE.teamGroupBy === 'none' ? null : t => t[STATE.teamGroupBy],
        ['', 'Đội thi', 'Chủ đề', 'Nhóm trưởng', 'Mốc 1–4', 'Cảnh báo', 'Thao tác'],
        t => el('tr', {
          className: 'row-clickable' + (t.status === 'Cần xử lý' ? (t.severity === 'danger' ? ' row-danger' : ' row-flagged') : ''),
          onClick: e => { if (e.target.closest('button,input')) return; openTeamDrawer(t); }
        }, [
          el('td', null, el('input', {
            type: 'checkbox', 'aria-label': 'Chọn đội ' + t.name,
            checked: STATE.selectedTeamIds.has(t.id),
            onChange: e => { if (e.target.checked) STATE.selectedTeamIds.add(t.id); else STATE.selectedTeamIds.delete(t.id); drawBulkBar(); }
          })),
          el('td', null, [
            el('strong', null, t.name),
            el('div', { style: { fontSize: '11.5px', color: 'var(--ink-muted)' } }, t.roomCode + ' · ' + t.zone + (!t.checkedIn ? ' · Chưa điểm danh' : ''))
          ]),
          el('td', { style: { fontSize: '12.5px', color: 'var(--ink-secondary)' } }, t.track),
          el('td', { style: { fontSize: '12.5px' } }, t.leaderName
            ? [t.leaderName, el('div', { className: 'mono', style: { fontSize: '11px', color: 'var(--ink-muted)' } }, t.leaderStudentId)]
            : el('span', { className: 'mono', style: { fontSize: '12px', color: 'var(--ink-muted)' } }, t.leaderStudentId)),
          el('td', null, el('div', { className: 'dot-strip', title: 'Mốc 1 đến Mốc 4' }, [
            el('span', { className: 'status-dot ' + dotCls(t.milestones && t.milestones.M1) }),
            el('span', { className: 'status-dot ' + dotCls(t.milestones && t.milestones.M2) }),
            el('span', { className: 'status-dot ' + dotCls(t.milestones && t.milestones.M3) }),
            el('span', { className: 'status-dot ' + dotCls(t.milestones && t.milestones.M4) })
          ])),
          // DT-02: Only show diagnostic badge/note when there IS an actual problem!
          el('td', null, t.status === 'Cần xử lý'
            ? [badge(t.severity, 'Cần xử lý', 'warn'), el('div', { style: { fontSize: '11.5px', color: 'var(--ink-secondary)', marginTop: '2px' } }, t.note)]
            : el('span', { style: { color: 'var(--ink-muted)', fontSize: '12px' } }, '—')),
          el('td', null, t.status === 'Cần xử lý'
            ? el('button', { type: 'button', className: 'btn btn-sm btn-primary', onClick: () => openTeamDrawer(t) }, 'Xử lý')
            : el('button', { type: 'button', className: 'btn btn-sm', onClick: () => openTeamDrawer(t) }, 'Chi tiết'))
        ]),
        fullTotalsMap
      ));
      if (rows.length > limit) {
        const remain = rows.length - limit;
        tableWrap.appendChild(el('div', { style: { padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', background: 'var(--bg-canvas)', borderTop: '1px solid var(--border-subtle)', fontSize: '12.5px' } }, [
          el('span', { style: { color: 'var(--ink-secondary)' } }, 'Đang hiển thị ' + limit + ' trên ' + rows.length + ' đội'),
          el('div', { style: { display: 'flex', gap: '8px' } }, [
            remain > 36 ? el('button', { type: 'button', className: 'btn btn-sm', onClick: () => { STATE.teamPageLimit = limit + 36; drawTeamsTable(); } }, 'Hiện thêm 36 đội (còn ' + remain + ')') : null,
            el('button', { type: 'button', className: 'btn btn-sm', onClick: () => { STATE.showAllTeams = true; drawTeamsTable(); } }, 'Hiển thị toàn bộ ' + rows.length + ' đội')
          ])
        ]));
      }
    }
    drawTeamsTable();
    drawBulkBar();

    const conflictCnt = allTeams.filter(t => t.status === 'Cần xử lý').length;
    const absentCnt = allTeams.filter(t => !t.checkedIn).length;

    return el('div', { className: 'page-wrap' }, [
      el('div', { className: 'page-header' }, [
        el('div', null, [
          el('h1', { className: 'page-title' }, 'Đội thi (' + allTeams.length + ')'),
          el('p', { className: 'page-desc' }, 'Ưu tiên đội có xung đột lên đầu. Bấm vào từng dòng để xem 4 thành viên, xử lý xung đột hoặc chuyển phòng.')
        ]),
        el('div', { className: 'header-actions' }, [
          el('a', { href: '/api/exports/teams.csv', download: 'hackos-k5-danh-sach-doi.csv', className: 'btn btn-sm' }, [icon('download', 14), 'Xuất CSV'])
        ])
      ]),
      el('div', { className: 'chip-bar' }, [
        { id: 'all', label: 'Tất cả (' + allTeams.length + ')' },
        { id: 'conflicts', label: 'Cần xử lý (' + conflictCnt + ')' },
        { id: 'absent', label: 'Chưa điểm danh (' + absentCnt + ')' }
      ].map(c => el('button', {
        type: 'button', className: 'chip-btn', 'aria-pressed': String(STATE.teamFilter === c.id),
        onClick: () => { STATE.teamFilter = c.id; renderApp(); }
      }, c.label))),
      bulkWrap,
      el('article', { className: 'card' }, [
        el('div', { className: 'smart-toolbar' }, [
          el('input', { className: 'input search-box', 'aria-label': 'Tìm nhanh đội thi', placeholder: 'Tìm tên đội, Nhóm trưởng, Mã học viên, chủ đề...', value: STATE.teamQuery, onInput: e => { STATE.teamQuery = e.target.value; drawTeamsTable(); } }),
          el('select', { className: 'select', 'aria-label': 'Sắp xếp danh sách đội', value: STATE.teamSort, onChange: e => { STATE.teamSort = e.target.value; drawTeamsTable(); } }, [
            el('option', { value: 'priority', selected: STATE.teamSort === 'priority' }, 'Sắp xếp: Ưu tiên xung đột'),
            el('option', { value: 'name_asc', selected: STATE.teamSort === 'name_asc' }, 'Sắp xếp: Tên A → Z'),
            el('option', { value: 'room', selected: STATE.teamSort === 'room' }, 'Sắp xếp: Theo phòng')
          ]),
          el('select', { className: 'select', 'aria-label': 'Gom nhóm danh sách đội', value: STATE.teamGroupBy, onChange: e => { STATE.teamGroupBy = e.target.value; drawTeamsTable(); } }, [
            el('option', { value: 'room', selected: STATE.teamGroupBy === 'room' }, 'Nhóm: Phòng thi'),
            el('option', { value: 'track', selected: STATE.teamGroupBy === 'track' }, 'Nhóm: Chủ đề'),
            el('option', { value: 'status', selected: STATE.teamGroupBy === 'status' }, 'Nhóm: Trạng thái'),
            el('option', { value: 'none', selected: STATE.teamGroupBy === 'none' }, 'Không gom nhóm')
          ])
        ]),
        el('div', { style: { padding: '6px 14px', fontSize: '11.5px', color: 'var(--ink-muted)', borderBottom: '1px solid var(--border-subtle)', display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center' } }, [
          el('span', null, 'Chú giải chấm Mốc 1–4:'),
          el('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '5px' } }, [el('span', { className: 'status-dot ok' }), 'Đã nộp']),
          el('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '5px' } }, [el('span', { className: 'status-dot warn' }), 'Đã khóa sau hạn']),
          el('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '5px' } }, [el('span', { className: 'status-dot muted' }), 'Chưa nộp'])
        ]),
        tableWrap
      ])
    ]);
  }

  /* ---------- SCREEN: FLOOR PLAN & ROOMS (WORD-STYLE GRID BUILDER + CIRCULAR ROOMS + DRAG-DROP + PRINT A4) ---------- */
  function shapeThumbSvg(shapeId) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 60 32');
    svg.setAttribute('width', '52');
    svg.setAttribute('height', '28');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.5');
    svg.setAttribute('aria-hidden', 'true');
    if (shapeId === 'circle') {
      const outer = document.createElementNS(ns, 'ellipse');
      outer.setAttribute('cx', '30'); outer.setAttribute('cy', '16'); outer.setAttribute('rx', '24'); outer.setAttribute('ry', '13');
      svg.appendChild(outer);
      const inner = document.createElementNS(ns, 'circle');
      inner.setAttribute('cx', '30'); inner.setAttribute('cy', '16'); inner.setAttribute('r', '5');
      svg.appendChild(inner);
      return svg;
    }
    const rects = shapeId === 'custom'
      ? [[6, 4, 12, 6], [24, 4, 12, 6], [42, 4, 12, 6], [6, 13, 12, 6], [24, 13, 12, 6], [42, 13, 12, 6], [6, 22, 12, 6], [24, 22, 12, 6], [42, 22, 12, 6]]
      : shapeId === 'clusters'
      ? [[4, 4, 14, 10], [23, 4, 14, 10], [42, 4, 14, 10], [4, 18, 14, 10], [23, 18, 14, 10], [42, 18, 14, 10]]
      : shapeId === 'auditorium'
        ? [[4, 4, 22, 7], [34, 4, 22, 7], [4, 14, 22, 7], [34, 14, 22, 7], [4, 24, 52, 5]]
        : shapeId === 'square2'
          ? [[4, 6, 23, 20], [33, 6, 23, 20]]
          : [[4, 4, 13, 16], [43, 4, 13, 16], [4, 23, 52, 6]];
    for (const [x, y, w, h] of rects) {
      const r = document.createElementNS(ns, 'rect');
      r.setAttribute('x', x); r.setAttribute('y', y); r.setAttribute('width', w); r.setAttribute('height', h); r.setAttribute('rx', '2');
      svg.appendChild(r);
    }
    return svg;
  }

  function cloneAndNormalizeGrid(layout) {
    const rows = Math.max(2, Math.min(15, Number(layout && layout.rows) || 3));
    const cols = Math.max(2, Math.min(15, Number(layout && layout.cols) || 3));
    const frame = (layout && layout.frame === 'round') ? 'round' : 'rect';
    const byPos = new Map();
    for (const item of ((layout && layout.cells) || [])) {
      byPos.set(item.r + ',' + item.c, { ...item });
    }
    // Preserve stable zoneIdx on existing zones (R2-LUOI-01 P0)
    const usedIdx = new Set();
    const cells = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = byPos.get(r + ',' + c) || { r, c, type: 'empty' };
        cell.r = r;
        cell.c = c;
        if (cell.type === 'zone') {
          const existing = Number.isInteger(cell.zoneIdx) && cell.zoneIdx >= 0 && cell.zoneIdx < 20 && !usedIdx.has(cell.zoneIdx);
          if (existing) usedIdx.add(cell.zoneIdx);
          else cell.zoneIdx = -1;
        } else {
          delete cell.zoneIdx;
        }
        cells.push(cell);
      }
    }
    let zoneCount = 0;
    for (const cell of cells) {
      if (cell.type === 'zone') {
        if (cell.zoneIdx === -1) {
          let nextIdx = 0;
          while (usedIdx.has(nextIdx)) nextIdx++;
          cell.zoneIdx = nextIdx;
          usedIdx.add(nextIdx);
        }
        zoneCount++;
      }
    }
    return { rows, cols, frame, cells, zoneCount };
  }

  function buildClientPresetLayout(shape, zoneCountInput) {
    const zCount = Math.max(1, Math.min(10, parseInt(zoneCountInput, 10) || 4));
    const cells = [];
    const init = (rows, cols, frame = 'rect') => {
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push({ r, c, type: 'empty' });
      return { rows, cols, frame, cells };
    };
    const set = (l, r, c, p) => { const idx = r * l.cols + c; if (l.cells[idx]) Object.assign(l.cells[idx], p); };
    if (shape === 'circle') {
      const l = init(4, 5, 'round');
      set(l, 1, 2, { type: 'stage', label: 'Sân khấu trung tâm' });
      set(l, 2, 2, { type: 'judge', label: 'Ban Giám Khảo' });
      const ring = [[0, 1], [0, 2], [0, 3], [1, 4], [2, 4], [3, 3], [3, 2], [3, 1], [2, 0], [1, 0]];
      ring.forEach(([r, c], i) => set(l, r, c, i < zCount ? { type: 'zone', zoneIdx: i } : { type: 'aisle', label: 'Lối đi vòng ngoài' }));
      [[1, 1], [1, 3], [2, 1], [2, 3]].forEach(([r, c]) => set(l, r, c, { type: 'aisle', label: 'Lối đi' }));
      return cloneAndNormalizeGrid(l);
    }
    if (shape === 'ushape') {
      const l = init(3, 3, 'rect');
      set(l, 0, 0, { type: 'stage', label: 'Bục thuyết trình' });
      set(l, 0, 1, { type: 'stage', label: 'Màn chiếu chính' });
      set(l, 0, 2, { type: 'judge', label: 'Ban Giám Khảo' });
      set(l, 1, 1, { type: 'aisle', label: 'Khu trình diễn trung tâm' });
      const uOrd = [[1, 0], [1, 2], [2, 0], [2, 1], [2, 2]];
      uOrd.forEach(([r, c], i) => { if (i < zCount) set(l, r, c, { type: 'zone', zoneIdx: i }); });
      return cloneAndNormalizeGrid(l);
    }
    if (shape === 'square2') {
      const l = init(Math.min(6, Math.max(2, Math.ceil(zCount / 2) + 1)), 2, 'rect');
      set(l, 0, 0, { type: 'stage', label: 'Bục thuyết trình & Máy chiếu' });
      set(l, 0, 1, { type: 'judge', label: 'Ban Giám Khảo' });
      let p = 0;
      for (let r = 1; r < l.rows && p < zCount; r++) for (let c = 0; c < 2 && p < zCount; c++) set(l, r, c, { type: 'zone', zoneIdx: p++ });
      return cloneAndNormalizeGrid(l);
    }
    if (shape === 'auditorium') {
      const l = init(Math.min(6, Math.max(3, Math.ceil(zCount / 2) + 1)), 3, 'rect');
      set(l, 0, 0, { type: 'stage', label: 'Bục thuyết trình' });
      set(l, 0, 1, { type: 'stage', label: 'Màn chiếu lớn' });
      set(l, 0, 2, { type: 'judge', label: 'Ban Giám Khảo' });
      let p = 0;
      for (let r = 1; r < l.rows; r++) {
        set(l, r, 1, { type: 'aisle', label: 'Lối đi bậc thang' });
        if (p < zCount) set(l, r, 0, { type: 'zone', zoneIdx: p++ });
        if (p < zCount) set(l, r, 2, { type: 'zone', zoneIdx: p++ });
      }
      return cloneAndNormalizeGrid(l);
    }
    const cols = zCount <= 2 ? 2 : zCount >= 8 ? 4 : 3;
    const l = init(Math.min(6, Math.max(2, Math.ceil(zCount / cols) + 1)), cols, 'rect');
    for (let c = 0; c < cols - 1; c++) set(l, 0, c, { type: 'stage', label: c === 0 ? 'Bục thuyết trình & Máy chiếu' : 'Màn chiếu phụ' });
    set(l, 0, cols - 1, { type: 'judge', label: 'Ban Giám Khảo' });
    let p = 0;
    for (let r = 1; r < l.rows && p < zCount; r++) for (let c = 0; c < cols && p < zCount; c++) set(l, r, c, { type: 'zone', zoneIdx: p++ });
    return cloneAndNormalizeGrid(l);
  }

  function renderFloorPlanCanvas(room, highlightZoneIdx, onSelectZone, opts) {
    const options = opts || {};
    const myTeamId = options.myTeamId || null;
    const canDrag = Boolean(options.canDrag);
    const searchQ = (options.searchQ || '').trim().toLowerCase();
    const filterZones = options.filterZones || null;
    const editLayout = Boolean(options.editLayout && options.draftLayout);

    const zBox = (z, compact) => {
      const isSelected = highlightZoneIdx === z.idx;
      const details = z.teamDetails || (z.teams || []).map((nm, i) => ({ id: 't' + i, name: nm, status: 'Hợp lệ', checkedIn: true }));
      const maxShown = compact ? 5 : 7;
      const showTeams = (isSelected || searchQ) ? details : details.slice(0, maxShown);
      const hiddenCount = details.length - showTeams.length;
      const chips = details.length
        ? [
            ...showTeams.map((t, idx) => {
              const isMine = myTeamId && t.id === myTeamId;
              const isHit = searchQ && t.name.toLowerCase().includes(searchQ);
              let cls = 'fp-team-chip';
              if (isMine) cls += ' is-my-team';
              else if (t.callingCoach) cls += ' is-calling';
              else if (t.status === 'Cần xử lý') cls += ' is-conflict';
              else if (isHit) cls += ' is-search-hit';
              const dotColor = t.callingCoach ? 'danger' : t.status === 'Cần xử lý' ? 'warn' : t.checkedIn ? 'ok' : 'muted';
              return el('span', {
                className: cls,
                draggable: canDrag ? 'true' : null,
                title: t.name + (t.callingCoach ? ' · Đang gọi Key Coach' : t.checkedIn ? ' · Đã có mặt' : ' · Chưa điểm danh'),
                onDragStart: canDrag ? e => { e.dataTransfer.setData('text/plain', JSON.stringify({ teamId: t.id, teamName: t.name })); } : null,
                onClick: e => {
                  e.stopPropagation();
                  if (options.onClickTeam) options.onClickTeam(t, z);
                }
              }, [
                !isMine ? el('span', { className: 'status-dot ' + dotColor }) : null,
                '#' + (idx + 1) + ' ' + t.name + (isMine ? ' (Bạn ở đây)' : '')
              ]);
            }),
            hiddenCount > 0 ? el('span', { className: 'fp-team-chip', style: { background: 'var(--accent-tint)', color: 'var(--accent)' } }, '+' + hiddenCount + ' đội') : null
          ]
        : [el('span', { className: 'fp-team-chip' }, 'Chưa gán đội')];

      return el('div', {
        role: 'button', tabindex: '0',
        className: 'fp-zone-box' + (isSelected ? ' is-selected' : ''),
        onClick: () => { if (onSelectZone) onSelectZone(z.idx); },
        onDragOver: canDrag ? e => { e.preventDefault(); e.currentTarget.classList.add('is-drag-over'); } : null,
        onDragLeave: canDrag ? e => { e.currentTarget.classList.remove('is-drag-over'); } : null,
        onDrop: canDrag ? async e => {
          e.preventDefault();
          e.currentTarget.classList.remove('is-drag-over');
          try {
            const payload = JSON.parse(e.dataTransfer.getData('text/plain') || '{}');
            if (payload.teamId && options.onDropTeam) await options.onDropTeam(payload.teamId, payload.teamName, z.name);
          } catch { /* ignore */ }
        } : null
      }, [
        el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: '6px' } }, [
          el('strong', { style: { fontSize: '12.5px', color: 'var(--accent)' } }, z.name),
          el('span', { className: 'tabular', style: { fontSize: '11px', color: 'var(--ink-secondary)' } }, details.length + ' đội')
        ]),
        el('div', { style: { fontSize: '11px', color: (z.coachTotalTeams > 12 ? 'var(--sem-warn)' : 'var(--ink-muted)') } },
          z.coach + (z.coachTotalTeams > 12 ? ' (tải cao)' : '')),
        el('div', { className: 'fp-seats' }, chips)
      ]);
    };

    const allZones = room.zones || [];

    // Focused Zone Coach view ("Chỉ Cụm của tôi")
    if (filterZones && !editLayout) {
      const zones = allZones.filter(z => filterZones.includes(z.idx));
      return el('div', { className: 'floor-plan-stage' }, [
        el('div', { className: 'fp-podium' }, [
          el('span', null, 'Cụm phụ trách · Phòng ' + room.code),
          el('span', { className: 'tabular' }, 'Trưởng phòng: ' + room.leadCoach)
        ]),
        el('div', { className: 'fp-grid shape-square2' }, zones.map(z => zBox(z, false))),
        el('div', { className: 'fp-aisle-hint' }, 'Bấm "Xem cả phòng" phía trên để xem toàn bộ lưới sơ đồ phòng ' + room.code)
      ]);
    }

    const layout = editLayout
      ? cloneAndNormalizeGrid(options.draftLayout)
      : cloneAndNormalizeGrid(room.layout || buildClientPresetLayout(room.shape, room.zoneCount));
    const isRound = layout.frame === 'round';
    const isDense = layout.cols >= 7;
    const hasStageCell = layout.cells.some(c => c.type === 'stage');

    const gridNodes = layout.cells.map(cell => {
      if (editLayout) {
        const zInfo = cell.type === 'zone' ? allZones[cell.zoneIdx] : null;
        const onDown = e => {
          e.preventDefault();
          STATE._paintingGrid = true;
          if (options.onPaintCell) options.onPaintCell(cell.r, cell.c, false, e.currentTarget);
        };
        const onEnter = e => {
          if (STATE._paintingGrid && (e.buttons & 1) && options.onPaintCell) {
            options.onPaintCell(cell.r, cell.c, true, e.currentTarget);
          }
        };
        const coordTitle = 'Hàng ' + (cell.r + 1) + ', Cột ' + (cell.c + 1);
        if (cell.type === 'zone') {
          return el('button', {
            type: 'button', title: 'Cụm ' + (cell.zoneIdx + 1) + ' (' + coordTitle + ') — Bấm hoặc kéo để vẽ',
            className: 'fp-zone-box fp-cell-editable is-selected',
            onPointerdown: onDown, onPointerenter: onEnter
          }, isDense ? [
            el('strong', { style: { fontSize: '11px', color: 'var(--accent)' } }, 'C' + (cell.zoneIdx + 1)),
            el('span', { style: { fontSize: '9.5px', color: 'var(--ink-secondary)' } }, (zInfo ? zInfo.teamDetails.length : 0) + 'đ')
          ] : [
            el('div', { style: { display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' } }, [
              el('strong', { style: { fontSize: '12.5px', color: 'var(--accent)' } }, 'Cụm ' + (cell.zoneIdx + 1)),
              badge('teal', (zInfo ? zInfo.teamDetails.length : 0) + ' đội')
            ]),
            el('span', { style: { fontSize: '11px', color: 'var(--ink-muted)' } }, 'Bấm / kéo để đổi')
          ]);
        }
        if (cell.type === 'stage') {
          return el('button', { type: 'button', title: (cell.label || 'Bục / Máy chiếu') + ' (' + coordTitle + ')', className: 'fp-cell-stage fp-cell-editable', onPointerdown: onDown, onPointerenter: onEnter }, isDense
            ? el('span', null, 'Bục')
            : [el('span', null, cell.label || 'Bục / Máy chiếu'), el('span', { style: { fontSize: '10.5px', opacity: '0.75', fontWeight: '400' } }, 'Ô (' + (cell.r + 1) + ',' + (cell.c + 1) + ')')]);
        }
        if (cell.type === 'judge') {
          return el('button', { type: 'button', title: (cell.label || 'Ban Giám Khảo') + ' (' + coordTitle + ')', className: 'fp-cell-judge fp-cell-editable', onPointerdown: onDown, onPointerenter: onEnter }, isDense
            ? el('span', null, 'Giám khảo')
            : [el('span', null, cell.label || 'Ban Giám Khảo'), el('span', { style: { fontSize: '10.5px', opacity: '0.8', fontWeight: '400' } }, 'Ô (' + (cell.r + 1) + ',' + (cell.c + 1) + ')')]);
        }
        if (cell.type === 'aisle') {
          return el('button', { type: 'button', title: (cell.label || 'Lối đi / Cột') + ' (' + coordTitle + ')', className: 'fp-cell-aisle fp-cell-editable', onPointerdown: onDown, onPointerenter: onEnter }, isDense ? 'Lối đi' : (cell.label || 'Lối đi / Cột'));
        }
        return el('button', { type: 'button', title: 'Ô trống (' + coordTitle + ')', className: 'fp-cell-empty fp-cell-editable', onPointerdown: onDown, onPointerenter: onEnter }, isDense ? '·' : ('+ Trống (' + (cell.r + 1) + ',' + (cell.c + 1) + ')'));
      }

      // View / Dispatch Mode
      if (cell.type === 'zone') {
        const z = allZones[cell.zoneIdx] || { idx: cell.zoneIdx, name: 'Cụm ' + (cell.zoneIdx + 1), coach: room.leadCoach, coachTotalTeams: 0, teams: [], teamDetails: [], studentCount: 0 };
        return zBox(z, layout.cols >= 4);
      }
      if (cell.type === 'stage') {
        return el('div', { className: 'fp-cell-stage', title: cell.label || 'Bục thuyết trình' }, isDense
          ? el('span', null, 'Bục')
          : [el('span', null, cell.label || ('Bục thuyết trình · Phòng ' + room.code)), el('span', { style: { fontSize: '10.5px', opacity: '0.75', fontWeight: '400' } }, 'Dự phòng: ' + room.bufferSeats + ' ghế')]);
      }
      if (cell.type === 'judge') {
        return el('div', { className: 'fp-cell-judge', title: (cell.label || 'Ban Giám Khảo') + ' · ' + room.leadCoach }, isDense
          ? el('span', null, 'Giám khảo')
          : [el('span', null, cell.label || 'Ban Giám Khảo'), el('span', { style: { fontSize: '11px', fontWeight: '400' } }, room.leadCoach)]);
      }
      if (cell.type === 'aisle') {
        return el('div', { className: 'fp-cell-aisle', title: cell.label || 'Lối đi' }, isDense ? 'Lối đi' : (cell.label || 'Lối đi'));
      }
      return el('div', { className: 'fp-cell-empty', 'aria-hidden': 'true' });
    });

    return el('div', { className: 'floor-plan-stage' + (isRound ? ' is-round' : '') }, [
      !hasStageCell ? el('div', { className: 'fp-podium' }, [
        el('span', null, 'Phòng ' + room.code + ' · ' + room.name),
        el('span', { className: 'tabular' }, 'Dự phòng: ' + room.bufferSeats + ' ghế')
      ]) : null,
      el('div', { className: 'fp-grid-scroll' }, el('div', {
        className: 'fp-custom-grid' + (editLayout ? ' is-editing' : '') + (isDense ? (' is-dense' + (editLayout ? '' : ' is-view-dense')) : ''),
        style: { '--fp-cols': String(layout.cols) }
      }, gridNodes)),
      el('div', { className: 'fp-aisle-hint' },
        editLayout
          ? ('Lưới ' + layout.cols + ' cột × ' + layout.rows + ' hàng · Đang đặt ' + layout.zoneCount + ' cụm thi · Bấm hoặc giữ chuột kéo trên các ô để tô nhanh')
          : ('Lưới ' + layout.cols + '×' + layout.rows + (isRound ? ' (Khung tròn)' : '') + ' · An toàn tối đa ' + room.maxTeamsSafe + ' đội (' + room.usableSeats + ' chỗ) · Hiện xếp ' + room.assignedTeams + ' đội' + (canDrag ? ' · Kéo thả chip đội giữa các cụm' : ''))
      )
    ]);
  }

  function renderAdminRooms(isRoomLeadView) {
    const rooms = STATE.cache.rooms || [];
    if (!rooms.length) return el('div', { className: 'page-wrap' }, [el('div', { className: 'skeleton', style: { height: '240px' } })]);
    const targetCode = isRoomLeadView ? userRoomCode() : STATE.selectedRoomCode;
    const room = rooms.find(r => r.code === targetCode) || rooms[0];
    const rk = effRoleKey();
    const canEdit = rk === 'admin' || (rk === 'room-lead' && room.code === userRoomCode());
    const suggestions = (STATE.cache.roomSuggestions || []).filter(s => s.fromRoom === room.code);

    if (STATE.roomEditLayout && (!STATE.roomLayoutDraft || STATE.roomLayoutDraft.roomCode !== room.code)) {
      const base = cloneAndNormalizeGrid(room.layout || buildClientPresetLayout(room.shape, room.zoneCount));
      STATE.roomLayoutDraft = { roomCode: room.code, ...base };
    }

    const filterZones = null;

    async function patchRoom(patch, toastMsg) {
      try {
        await api('PATCH', '/api/rooms/' + encodeURIComponent(room.code), patch);
        await loadPageData();
        showToast(toastMsg || ('Đã lưu mặt bằng Phòng ' + room.code));
        renderApp();
      } catch (err) { showToast(err.message, true); await loadPageData(); renderApp(); }
    }

    function openChipDrawer(team, zone) {
      let checkedIn = Boolean(team.checkedIn);
      let coachNote = team.coachNote || '';
      let moveRoom = room.code;
      let moveZone = zone.name;
      const getZoneNamesForRoom = code => {
        const rm = rooms.find(r => r.code === code) || room;
        const zs = (rm.zones || []).map(z => z.name);
        return zs.length ? zs : ['Cụm 1', 'Cụm 2', 'Cụm 3', 'Cụm 4'];
      };
      const zoneSel = el('select', { id: 'fp-mzn', className: 'select', value: moveZone, onChange: e => { moveZone = e.target.value; } });
      function fillZoneOptions(code) {
        const opts = getZoneNamesForRoom(code);
        if (!opts.includes(moveZone)) moveZone = opts[0];
        zoneSel.textContent = '';
        opts.forEach(zn => zoneSel.appendChild(el('option', { value: zn, selected: zn === moveZone }, zn)));
      }
      fillZoneOptions(moveRoom);

      const content = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
        el('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } }, [
          badge('neutral', 'Phòng ' + room.code + ' · ' + zone.name),
          badge('neutral', team.track),
          team.callingCoach ? badge('danger', 'Đang gọi Key Coach' + (team.callingReason ? ' · ' + team.callingReason : '')) : null
        ]),
        el('div', { style: { fontSize: '12.5px', color: 'var(--ink-secondary)' } }, 'Nhóm trưởng: ' + team.leaderName + ' (' + team.leaderStudentId + ')'),
        el('label', { style: { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px', border: '1px solid var(--border-subtle)', borderRadius: 'var(--r-control)', cursor: 'pointer' } }, [
          el('input', { type: 'checkbox', checked: checkedIn, onChange: e => { checkedIn = e.target.checked; } }),
          el('span', { style: { fontWeight: '500' } }, 'Đã điểm danh có mặt đủ đội')
        ]),
        el('div', { className: 'field' }, [
          el('label', { for: 'fp-cnote' }, 'Ghi chú nhanh của Key Coach'),
          el('input', { id: 'fp-cnote', className: 'input', placeholder: 'Ví dụ: Đang hỗ trợ kiểm tra liên kết Slide...', value: coachNote, onInput: e => { coachNote = e.target.value; } })
        ]),
        canEdit ? el('div', { className: 'form-grid' }, [
          el('div', { className: 'field' }, [
            el('label', { for: 'fp-mrm' }, 'Chuyển phòng'),
            el('select', { id: 'fp-mrm', className: 'select', disabled: rk !== 'admin', value: moveRoom, onChange: e => { moveRoom = e.target.value; fillZoneOptions(moveRoom); } },
              rooms.map(r => el('option', { value: r.code, selected: r.code === moveRoom }, 'Phòng ' + r.code)))
          ]),
          el('div', { className: 'field' }, [
            el('label', { for: 'fp-mzn' }, 'Chuyển cụm'),
            zoneSel
          ])
        ]) : null
      ]);

      openSideDrawer({
        title: team.name,
        content,
        footer: [
          team.callingCoach ? el('button', {
            type: 'button', className: 'btn btn-sm',
            onClick: async () => {
              await api('PATCH', '/api/teams/' + encodeURIComponent(team.id) + '/ops', { callingCoach: false });
              closeSideDrawer();
              showToast('Đã xác nhận tới hỗ trợ đội ' + team.name);
              await loadPageData(); renderApp();
            }
          }, 'Đã tới hỗ trợ') : null,
          el('button', {
            type: 'button', className: 'btn btn-sm btn-primary',
            onClick: async () => {
              try {
                await api('PATCH', '/api/teams/' + encodeURIComponent(team.id) + '/ops', { checkedIn, coachNote });
                if (canEdit && (moveRoom !== room.code || moveZone !== zone.name)) {
                  await api('POST', '/api/rooms/move-team', { teamId: team.id, targetRoomCode: moveRoom, targetZoneName: moveZone });
                }
                closeSideDrawer();
                showToast('Đã lưu cập nhật cho đội ' + team.name);
                await loadPageData(); renderApp();
              } catch (err) { showToast(err.message, true); }
            }
          }, 'Lưu')
        ]
      });
    }

    function pushUndoSnapshot() {
      if (!STATE.roomLayoutDraft) return;
      STATE.roomLayoutUndo = [...(STATE.roomLayoutUndo || []).slice(-19), JSON.parse(JSON.stringify(STATE.roomLayoutDraft))];
      STATE.roomLayoutDirty = true;
    }

    function undoDraft() {
      if (!STATE.roomLayoutUndo || !STATE.roomLayoutUndo.length) return;
      STATE.roomLayoutDraft = STATE.roomLayoutUndo.pop();
      renderApp();
    }

    function guardDirtyExit(onProceed) {
      if (!STATE.roomEditLayout || !STATE.roomLayoutDirty) { onProceed(); return; }
      openConfirmDialog({
        title: 'Bỏ thay đổi lưới chưa lưu?',
        message: 'Bạn đã chỉnh sửa sơ đồ lưới Phòng ' + room.code + ' nhưng chưa bấm Lưu. Nếu thoát bây giờ, các thay đổi nháp sẽ bị mất.',
        confirmLabel: 'Bỏ nháp & Tiếp tục', danger: true,
        onConfirm: () => {
          STATE.roomLayoutDirty = false;
          STATE.roomLayoutUndo = [];
          onProceed();
        }
      });
    }

    function paintDraftCell(r, c, isDragStroke, domNode) {
      const draft = STATE.roomLayoutDraft;
      if (!draft) return;
      const idx = r * draft.cols + c;
      const cell = draft.cells[idx];
      if (!cell) return;
      const brush = STATE.roomBrush;
      if (!isDragStroke) pushUndoSnapshot();
      if (brush === 'zone') {
        if (cell.type === 'zone') {
          if (isDragStroke) return;
          cell.type = 'empty';
          delete cell.zoneIdx;
        } else {
          const curZones = draft.cells.filter(x => x.type === 'zone').length;
          if (curZones >= 20) { showToast('Mỗi phòng hỗ trợ tối đa 20 ô Cụm thi.', true); return; }
          cell.type = 'zone';
          delete cell.zoneIdx;
        }
      } else {
        if (cell.type === brush) return;
        cell.type = brush;
        delete cell.zoneIdx;
        if (brush === 'stage') cell.label = 'Bục thuyết trình';
        else if (brush === 'judge') cell.label = 'Ban Giám Khảo';
        else if (brush === 'aisle') cell.label = 'Lối đi / Cửa';
        else delete cell.label;
      }
      STATE.roomLayoutDirty = true;
      const norm = cloneAndNormalizeGrid(draft);
      STATE.roomLayoutDraft = { roomCode: room.code, ...norm };

      // Fast in-place DOM update during drag stroke (R2-LUOI-13 P0)
      if (isDragStroke && domNode) {
        const updated = norm.cells[idx];
        const isDense = norm.cols >= 7;
        domNode.textContent = '';
        if (updated.type === 'zone') {
          domNode.className = 'fp-zone-box fp-cell-editable is-selected';
          domNode.appendChild(el('strong', { style: { fontSize: isDense ? '11px' : '12.5px', color: 'var(--accent)' } }, (isDense ? 'C' : 'Cụm ') + (updated.zoneIdx + 1)));
        } else if (updated.type === 'stage') {
          domNode.className = 'fp-cell-stage fp-cell-editable';
          domNode.textContent = isDense ? 'Bục' : (updated.label || 'Bục / Máy chiếu');
        } else if (updated.type === 'judge') {
          domNode.className = 'fp-cell-judge fp-cell-editable';
          domNode.textContent = isDense ? 'Giám khảo' : (updated.label || 'Ban Giám Khảo');
        } else if (updated.type === 'aisle') {
          domNode.className = 'fp-cell-aisle fp-cell-editable';
          domNode.textContent = isDense ? 'Lối đi' : (updated.label || 'Lối đi / Cột');
        } else {
          domNode.className = 'fp-cell-empty fp-cell-editable';
          domNode.textContent = isDense ? '·' : ('+ Trống (' + (r + 1) + ',' + (c + 1) + ')');
        }
        const saveBtnEl = document.getElementById('btn-save-grid-layout');
        if (saveBtnEl) saveBtnEl.textContent = 'Lưu bố cục lưới (' + norm.zoneCount + ' cụm)';
        return;
      }
      renderApp();
    }

    function resizeDraftGrid(nextRows, nextCols) {
      const rows = Math.max(2, Math.min(15, parseInt(nextRows, 10) || 2));
      const cols = Math.max(2, Math.min(15, parseInt(nextCols, 10) || 2));
      pushUndoSnapshot();
      const cur = STATE.roomLayoutDraft || { roomCode: room.code, ...cloneAndNormalizeGrid(room.layout || buildClientPresetLayout(room.shape, room.zoneCount)) };
      const resized = cloneAndNormalizeGrid({ rows, cols, frame: cur.frame, cells: cur.cells });
      STATE.roomLayoutDraft = { roomCode: room.code, ...resized };
      renderApp();
    }

    function autoCarveCircleOnDraft() {
      const d = STATE.roomLayoutDraft;
      if (!d) return;
      pushUndoSnapshot();
      const rMid = (d.rows - 1) / 2;
      const cMid = (d.cols - 1) / 2;
      const rx = Math.max(1, d.cols / 2);
      const ry = Math.max(1, d.rows / 2);
      const nextCells = [];
      const ringCandidates = [];
      const targetZones = Math.min(20, Math.max(4, room.zoneCount || 6));
      for (let r = 0; r < d.rows; r++) {
        for (let c = 0; c < d.cols; c++) {
          const normDist = ((c - cMid) / rx) ** 2 + ((r - rMid) / ry) ** 2;
          if (normDist > 0.96) {
            nextCells.push({ r, c, type: 'empty' });
          } else if (Math.abs(r - rMid) <= 0.6 && Math.abs(c - cMid) <= 0.6) {
            nextCells.push({ r, c, type: 'stage', label: 'Sân khấu trung tâm' });
          } else {
            const cellObj = { r, c, type: 'aisle', label: 'Lối đi' };
            nextCells.push(cellObj);
            if (normDist >= 0.42) {
              ringCandidates.push({ cell: cellObj, angle: Math.atan2(r - rMid, c - cMid) });
            }
          }
        }
      }
      // Distribute zones evenly 360° around the circular room (R2-LUOI-06)
      ringCandidates.sort((a, b) => a.angle - b.angle);
      const count = Math.min(targetZones, ringCandidates.length);
      for (let i = 0; i < count; i++) {
        const pickIdx = Math.floor((i * ringCandidates.length) / count);
        ringCandidates[pickIdx].cell.type = 'zone';
        ringCandidates[pickIdx].cell.zoneIdx = i;
        delete ringCandidates[pickIdx].cell.label;
      }
      const norm = cloneAndNormalizeGrid({ rows: d.rows, cols: d.cols, frame: 'round', cells: nextCells });
      STATE.roomLayoutDraft = { roomCode: room.code, ...norm };
      showToast('Đã tự cắt góc tròn đều 360° theo lưới ' + d.cols + '×' + d.rows + ' (' + norm.zoneCount + ' cụm)!');
      renderApp();
    }

    function renderWordGridPicker(draft) {
      const labelEl = el('div', { style: { fontSize: '12px', fontWeight: '600', color: 'var(--accent)' } },
        'Kích thước lưới: ' + draft.cols + ' cột × ' + draft.rows + ' hàng (tối đa 15×15)');
      const cells = [];
      let isDraggingPicker = false;
      let dragTarget = { r: draft.rows, c: draft.cols };

      const syncHighlight = (hCols, hRows) => {
        const effC = hCols ? Math.max(2, hCols) : 0;
        const effR = hRows ? Math.max(2, hRows) : 0;
        labelEl.textContent = effC
          ? ('Chọn lưới: ' + effC + ' cột × ' + effR + ' hàng')
          : ('Kích thước lưới: ' + draft.cols + ' cột × ' + draft.rows + ' hàng (tối đa 15×15)');
        cells.forEach(item => {
          item.btn.classList.toggle('is-in-range', effC > 0 && item.c <= effC && item.r <= effR);
          item.btn.classList.toggle('is-active-size', effC === 0 && item.c <= draft.cols && item.r <= draft.rows);
        });
      };

      const finishPickerDrag = () => {
        if (!isDraggingPicker) return;
        isDraggingPicker = false;
        window.removeEventListener('pointerup', finishPickerDrag);
        window.removeEventListener('pointermove', onWindowMove);
        resizeDraftGrid(Math.max(2, dragTarget.r), Math.max(2, dragTarget.c));
      };

      const onWindowMove = e => {
        if (!isDraggingPicker) return;
        const hit = document.elementFromPoint(e.clientX, e.clientY);
        if (hit && hit.dataset && hit.dataset.wgr && hit.dataset.wgc) {
          const r = Number(hit.dataset.wgr), c = Number(hit.dataset.wgc);
          dragTarget = { r, c };
          syncHighlight(c, r);
        }
      };

      const matrix = el('div', {
        className: 'word-grid-picker',
        role: 'grid',
        'aria-label': 'Kéo chọn kích thước lưới phòng kiểu bảng Word (2×2 đến 15×15)',
        onMouseleave: () => { if (!isDraggingPicker) syncHighlight(0, 0); }
      });

      for (let r = 1; r <= 15; r++) {
        for (let c = 1; c <= 15; c++) {
          const btn = el('button', {
            type: 'button',
            className: 'word-grid-cell' + (c <= draft.cols && r <= draft.rows ? ' is-active-size' : ''),
            'data-wgr': String(r), 'data-wgc': String(c),
            'aria-label': 'Lưới ' + Math.max(2, c) + ' cột × ' + Math.max(2, r) + ' hàng',
            onPointerdown: e => {
              e.preventDefault();
              isDraggingPicker = true;
              dragTarget = { r, c };
              syncHighlight(c, r);
              window.addEventListener('pointerup', finishPickerDrag);
              window.addEventListener('pointermove', onWindowMove);
            },
            onPointerenter: () => {
              if (isDraggingPicker) dragTarget = { r, c };
              syncHighlight(c, r);
            },
            onFocus: () => syncHighlight(c, r),
            onClick: () => {
              if (!isDraggingPicker) resizeDraftGrid(Math.max(2, r), Math.max(2, c));
            }
          });
          cells.push({ r, c, btn });
          matrix.appendChild(btn);
        }
      }

      const quickSizes = [[3, 3], [5, 4], [8, 8], [10, 10], [15, 15]];
      return el('div', { className: 'word-picker-wrap' }, [
        labelEl,
        el('div', { className: 'chip-bar' }, quickSizes.map(([c, r]) => el('button', {
          type: 'button', className: 'chip-btn', 'aria-pressed': String(draft.cols === c && draft.rows === r),
          onClick: () => resizeDraftGrid(r, c)
        }, c + '×' + r))),
        matrix,
        el('div', { className: 'form-grid' }, [
          el('div', { className: 'field' }, [
            el('label', { for: 'grid-cols-inp' }, 'Số cột (2–15)'),
            el('input', {
              id: 'grid-cols-inp', type: 'number', min: 2, max: 15, className: 'input tabular',
              value: draft.cols,
              onChange: e => resizeDraftGrid(draft.rows, +e.target.value)
            })
          ]),
          el('div', { className: 'field' }, [
            el('label', { for: 'grid-rows-inp' }, 'Số hàng (2–15)'),
            el('input', {
              id: 'grid-rows-inp', type: 'number', min: 2, max: 15, className: 'input tabular',
              value: draft.rows,
              onChange: e => resizeDraftGrid(+e.target.value, draft.cols)
            })
          ])
        ]),
        el('span', { style: { fontSize: '11px', color: 'var(--ink-muted)' } }, 'Chọn nhanh kích thước, kéo bảng 15×15 hoặc nhập trực tiếp Số cột / Số hàng.')
      ]);
    }

    const shapes = [
      { id: 'clusters', name: 'Chữ nhật chia cụm', hint: 'H209 / H210 · 3 cột' },
      { id: 'auditorium', name: 'Hội trường bậc thang', hint: 'C401 · Lối đi giữa' },
      { id: 'square2', name: 'Phòng vuông 2 cụm', hint: 'D303–D305 · Trái/Phải' },
      { id: 'ushape', name: 'Chữ U mở (Workshop)', hint: 'H201 · Bao quanh giữa' },
      { id: 'circle', name: 'Phòng tròn / Bán nguyệt', hint: 'Bục trung tâm 360°' },
      { id: 'custom', name: 'Tự thiết kế lưới (15×15)', hint: 'Mở trình vẽ ô tự do' }
    ];

    const brushes = [
      ['zone', 'Cụm thi', 'sw-zone'],
      ['stage', 'Bục / Máy chiếu', 'sw-stage'],
      ['judge', 'Ban Giám Khảo', 'sw-judge'],
      ['aisle', 'Lối đi / Cột', 'sw-aisle'],
      ['empty', 'Ô trống (Cắt góc)', 'sw-empty']
    ];

    const floorCanvasWrap = el('div');
    function drawFloorCanvas() {
      floorCanvasWrap.textContent = '';
      floorCanvasWrap.appendChild(renderFloorPlanCanvas(room, STATE.selectedZoneIndex, idx => { STATE.selectedZoneIndex = idx; drawFloorCanvas(); }, {
        canDrag: canEdit && !STATE.roomEditLayout,
        editLayout: canEdit && STATE.roomEditLayout,
        draftLayout: STATE.roomLayoutDraft,
        onPaintCell: paintDraftCell,
        searchQ: STATE.roomTeamSearch,
        filterZones,
        onClickTeam: async (team, zone) => {
          if (STATE.roomQuickCheckin && !STATE.roomEditLayout) {
            try {
              const nextVal = !team.checkedIn;
              await api('PATCH', '/api/teams/' + encodeURIComponent(team.id) + '/ops', { checkedIn: nextVal });
              team.checkedIn = nextVal;
              showToast((nextVal ? 'Đã điểm danh có mặt: ' : 'Đã bỏ điểm danh: ') + team.name);
              drawFloorCanvas();
            } catch (err) { showToast(err.message, true); }
            return;
          }
          openChipDrawer(team, zone);
        },
        onDropTeam: async (teamId, teamName, toZone) => {
          try {
            await api('POST', '/api/rooms/move-team', { teamId, targetRoomCode: room.code, targetZoneName: toZone });
            showToast('Đã chuyển đội ' + teamName + ' sang ' + toZone);
            await loadPageData(); renderApp();
          } catch (err) { showToast(err.message, true); }
        }
      }));
    }
    drawFloorCanvas();

    async function doSaveGridLayout() {
      const d = STATE.roomLayoutDraft;
      if (!d || d.zoneCount < 1) { showToast('Cần đặt ít nhất 1 ô Cụm thi trên lưới.', true); return; }
      const activeZoneIndices = new Set(d.cells.filter(c => c.type === 'zone').map(c => c.zoneIdx));
      const droppedOccupied = (room.zones || []).filter(z => z.teamDetails && z.teamDetails.length > 0 && !activeZoneIndices.has(z.idx));
      const commitSave = async () => {
        await patchRoom({
          shape: d.frame === 'round' ? 'circle' : 'custom',
          layout: { rows: d.rows, cols: d.cols, frame: d.frame, cells: d.cells }
        }, 'Đã lưu bố cục lưới ' + d.cols + '×' + d.rows + ' (' + d.zoneCount + ' cụm) cho Phòng ' + room.code + '!');
        STATE.roomEditLayout = false;
        STATE.roomLayoutDraft = null;
        STATE.roomLayoutDirty = false;
        STATE.roomLayoutUndo = [];
        renderApp();
      };
      if (droppedOccupied.length) {
        openConfirmDialog({
          title: 'Xác nhận xóa cụm đang có đội ngồi?',
          message: 'Bạn đã xóa ' + droppedOccupied.map(z => z.name + ' (' + z.teamDetails.length + ' đội)').join(', ') + '. Hệ thống sẽ tự động phân bổ lại các đội này sang cụm còn lại.',
          confirmLabel: 'Vẫn lưu bố cục', danger: true,
          onConfirm: commitSave
        });
        return;
      }
      await commitSave();
    }

    const leftConfigCard = canEdit ? el('article', { className: 'card no-print' }, [
      el('div', { className: 'card-header' }, [
        el('h2', { className: 'card-title' }, STATE.roomEditLayout ? 'Thiết kế Lưới · ' + room.code : 'Cấu hình · ' + room.name),
        el('button', {
          type: 'button',
          className: 'btn btn-sm ' + (STATE.roomEditLayout ? '' : 'btn-primary'),
          onClick: () => {
            if (STATE.roomEditLayout) {
              guardDirtyExit(() => { STATE.roomEditLayout = false; STATE.roomLayoutDraft = null; renderApp(); });
            } else {
              const base = cloneAndNormalizeGrid(room.layout || buildClientPresetLayout(room.shape, room.zoneCount));
              STATE.roomLayoutDraft = { roomCode: room.code, ...base };
              STATE.roomLayoutUndo = [];
              STATE.roomLayoutDirty = false;
              STATE.roomEditLayout = true;
              renderApp();
            }
          }
        }, [icon('edit', 13), STATE.roomEditLayout ? 'Đóng trình vẽ' : 'Thiết kế lưới'])
      ]),
      STATE.roomEditLayout && STATE.roomLayoutDraft
        ? el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '14px' } }, [
            renderWordGridPicker(STATE.roomLayoutDraft),
            el('div', { className: 'field' }, [
              el('label', null, 'Đường viền khung phòng'),
              el('div', { className: 'segmented', style: { width: '100%' } }, [
                ['rect', 'Vuông / Chữ nhật'],
                ['round', 'Phòng tròn / Bán nguyệt']
              ].map(([fr, lbl]) => el('button', {
                type: 'button', className: 'seg-btn', style: { flex: '1' },
                'aria-pressed': String(STATE.roomLayoutDraft.frame === fr),
                onClick: () => { pushUndoSnapshot(); STATE.roomLayoutDraft.frame = fr; renderApp(); }
              }, lbl))),
              el('button', {
                type: 'button', className: 'btn btn-sm', style: { marginTop: '6px', alignSelf: 'flex-start' },
                onClick: autoCarveCircleOnDraft
              }, 'Tự cắt góc tròn theo lưới ' + STATE.roomLayoutDraft.cols + '×' + STATE.roomLayoutDraft.rows)
            ]),
            el('div', { className: 'field' }, [
              el('label', null, 'Chọn loại ô rồi bấm lên sơ đồ bên phải'),
              el('div', { className: 'brush-bar' }, brushes.map(([bId, bLbl, sw]) =>
                el('button', {
                  type: 'button', className: 'brush-btn', 'aria-pressed': String(STATE.roomBrush === bId),
                  onClick: () => { STATE.roomBrush = bId; renderApp(); }
                }, [el('span', { className: 'brush-swatch ' + sw }), bLbl])
              ))
            ]),
            el('div', { className: 'field' }, [
              el('label', null, 'Nạp nhanh mẫu hoặc chép từ phòng khác'),
              el('div', { className: 'chip-bar' }, shapes.filter(s => s.id !== 'custom').map(sh => el('button', {
                type: 'button', className: 'chip-btn',
                onClick: () => {
                  pushUndoSnapshot();
                  const preset = buildClientPresetLayout(sh.id, Math.max(2, STATE.roomLayoutDraft.zoneCount || room.zoneCount));
                  STATE.roomLayoutDraft = { roomCode: room.code, ...preset };
                  renderApp();
                }
              }, sh.name))),
              rooms.length > 1 ? el('select', {
                className: 'select', 'aria-label': 'Chép bố cục từ phòng khác', style: { marginTop: '6px', fontSize: '12px' },
                onChange: e => {
                  const src = rooms.find(r => r.code === e.target.value);
                  if (!src) return;
                  pushUndoSnapshot();
                  const copied = cloneAndNormalizeGrid(src.layout || buildClientPresetLayout(src.shape, src.zoneCount));
                  STATE.roomLayoutDraft = { roomCode: room.code, ...copied };
                  showToast('Đã chép bố cục lưới từ Phòng ' + src.code + '!');
                  renderApp();
                }
              }, [
                el('option', { value: '' }, 'Chép bố cục từ phòng khác...'),
                ...rooms.filter(r => r.code !== room.code).map(r => el('option', { value: r.code }, 'Phòng ' + r.code + ' (' + r.zoneCount + ' cụm)'))
              ]) : null
            ]),
            el('div', { className: 'grid-builder-sticky-foot' }, [
              el('button', {
                type: 'button', className: 'btn btn-sm', disabled: !(STATE.roomLayoutUndo && STATE.roomLayoutUndo.length),
                onClick: undoDraft
              }, 'Hoàn tác' + (STATE.roomLayoutUndo && STATE.roomLayoutUndo.length ? (' (' + STATE.roomLayoutUndo.length + ')') : '')),
              el('button', {
                type: 'button', id: 'btn-save-grid-layout', className: 'btn btn-primary', style: { flex: '1' },
                onClick: doSaveGridLayout
              }, 'Lưu bố cục lưới (' + STATE.roomLayoutDraft.zoneCount + ' cụm)'),
              el('button', {
                type: 'button', className: 'btn',
                onClick: () => guardDirtyExit(() => { STATE.roomEditLayout = false; STATE.roomLayoutDraft = null; renderApp(); })
              }, 'Hủy')
            ])
          ])
        : el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
            el('div', { className: 'shape-selector' }, shapes.map(sh => el('button', {
              type: 'button', className: 'shape-btn', 'aria-pressed': String(room.shape === sh.id),
              onClick: () => {
                if (sh.id === 'custom') {
                  const base = cloneAndNormalizeGrid(room.layout || buildClientPresetLayout(room.shape, room.zoneCount));
                  STATE.roomLayoutDraft = { roomCode: room.code, ...base };
                  STATE.roomLayoutUndo = [];
                  STATE.roomLayoutDirty = false;
                  STATE.roomEditLayout = true;
                  renderApp();
                  return;
                }
                patchRoom({ shape: sh.id });
              }
            }, [
              el('div', { style: { color: room.shape === sh.id ? 'var(--accent)' : 'var(--ink-muted)', marginBottom: '2px' } }, shapeThumbSvg(sh.id)),
              el('strong', { style: { fontSize: '12.5px' } }, sh.name),
              el('span', { style: { fontSize: '11.5px', color: 'var(--ink-muted)' } }, sh.hint)
            ]))),
            room.shape === 'custom' ? badge('teal', 'Đang dùng bố cục lưới tự thiết kế (' + (room.layout ? room.layout.cols + '×' + room.layout.rows : '') + ')') : null,
            el('div', { className: 'form-grid' }, [
              el('div', { className: 'field' }, [el('label', { for: 'rm-seats' }, 'Tổng ghế (20–500)'), el('input', { id: 'rm-seats', type: 'number', min: 20, max: 500, className: 'input tabular', value: room.totalSeats, onChange: e => patchRoom({ totalSeats: +e.target.value }) })]),
              el('div', { className: 'field' }, [el('label', { for: 'rm-buf' }, 'Ghế dự phòng'), el('input', { id: 'rm-buf', type: 'number', min: 0, className: 'input tabular', value: room.bufferSeats, onChange: e => patchRoom({ bufferSeats: +e.target.value }) })]),
              el('div', { className: 'field' }, [el('label', { for: 'rm-spt' }, 'Học viên / đội'), el('input', { id: 'rm-spt', type: 'number', min: 1, max: 8, className: 'input tabular', value: room.studentsPerTeam, onChange: e => patchRoom({ studentsPerTeam: +e.target.value }) })]),
              el('div', { className: 'field' }, [
                el('label', { for: 'rm-zc' }, room.shape === 'custom' ? 'Số cụm (theo lưới)' : 'Số cụm (1–20)'),
                el('input', { id: 'rm-zc', type: 'number', min: 1, max: 20, disabled: room.shape === 'custom', title: room.shape === 'custom' ? 'Mở "Thiết kế lưới" để thêm/bớt ô Cụm thi' : '', className: 'input tabular', value: room.zoneCount, onChange: e => patchRoom({ zoneCount: +e.target.value }) })
              ])
            ])
          ])
    ]) : null;

    return el('div', { className: 'page-wrap' }, [
      el('div', { className: 'page-header' }, [
        el('div', null, [
          el('h1', { className: 'page-title' }, isRoomLeadView ? 'Sơ đồ Phòng ' + room.code : 'Sơ đồ 7 Phòng thi'),
          el('p', { className: 'page-desc' }, 'Chọn lưới ô kiểu bảng trong Word để vẽ mọi hình dạng phòng (chữ nhật, chữ L, chữ U, phòng tròn), hoặc kéo thả đội giữa các cụm.')
        ]),
        el('div', { className: 'header-actions' }, [
          !isRoomLeadView ? el('div', { className: 'segmented' }, rooms.map(r =>
            el('button', { type: 'button', className: 'seg-btn', 'aria-pressed': String(room.code === r.code), onClick: () => guardDirtyExit(() => { STATE.selectedRoomCode = r.code; STATE.selectedZoneIndex = 0; STATE.roomEditLayout = false; STATE.roomLayoutDraft = null; renderApp(); }) }, [
              r.isOverloaded ? el('span', { className: 'status-dot danger', style: { marginRight: '5px' } }) : null,
              r.code + ' · ' + r.assignedTeams
            ])
          )) : null,
          el('button', { type: 'button', className: 'btn btn-sm', onClick: () => window.print() }, [icon('download', 14), 'In sơ đồ A4'])
        ])
      ]),

      el('div', { className: 'alert ' + (room.isOverloaded ? 'alert-danger' : 'alert-teal'), style: { justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' } }, [
        el('div', { style: { display: 'flex', gap: '8px', alignItems: 'center' } }, [
          icon(room.isOverloaded ? 'warn' : 'check', 16),
          room.isOverloaded
            ? ('Quá tải: ' + room.neededSeats + ' học viên (' + room.assignedTeams + ' đội) vượt mức an toàn ' + room.usableSeats + ' chỗ. ' + (suggestions[0] ? suggestions[0].text : ''))
            : ('An toàn: ' + room.neededSeats + ' / ' + room.usableSeats + ' chỗ (' + room.assignedTeams + ' đội) · Điểm danh: ' + (room.checkedInCount || 0) + '/' + room.assignedTeams)
        ]),
        (room.isOverloaded && canEdit && suggestions[0] && suggestions[0].sampleTeamId) ? el('button', {
          type: 'button', className: 'btn btn-sm btn-primary',
          onClick: async () => {
            const sg = suggestions[0];
            await api('POST', '/api/rooms/move-team', { teamId: sg.sampleTeamId, targetRoomCode: sg.toRoom, targetZoneName: 'Cụm 1' });
            showToast('Đã chuyển đội ' + sg.sampleTeamName + ' sang Phòng ' + sg.toRoom);
            await loadPageData(); renderApp();
          }
        }, 'Cân bằng ngay') : null
      ]),

      !STATE.roomEditLayout ? el('div', { style: { display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }, className: 'no-print' }, [
        el('input', {
          className: 'input', style: { maxWidth: '320px' }, 'aria-label': 'Tìm đội trong sơ đồ phòng',
          placeholder: 'Tìm nhanh đội trong phòng ' + room.code + '...',
          value: STATE.roomTeamSearch,
          onInput: e => { STATE.roomTeamSearch = e.target.value; drawFloorCanvas(); }
        }),
        el('button', {
          type: 'button', className: 'chip-btn', 'aria-pressed': String(Boolean(STATE.roomQuickCheckin)),
          onClick: () => { STATE.roomQuickCheckin = !STATE.roomQuickCheckin; showToast(STATE.roomQuickCheckin ? 'Đã bật Điểm danh nhanh: bấm 1 chạm lên chip đội để đánh dấu có mặt!' : 'Đã tắt chế độ Điểm danh nhanh.'); renderApp(); }
        }, [icon('checkSq', 13), STATE.roomQuickCheckin ? 'Đang bật Điểm danh nhanh (1 chạm)' : 'Điểm danh nhanh']),
        el('span', { style: { fontSize: '12px', color: 'var(--ink-muted)' } }, 'Chấm xanh: đã điểm danh · Vàng: xung đột · Đỏ: đang gọi hỗ trợ')
      ]) : null,

      canEdit ? el('div', { className: 'split-1-2' }, [leftConfigCard, floorCanvasWrap]) : floorCanvasWrap
    ]);
  }

  /* ---------- SCREEN: CHECKPOINTS MATRIX + DETAIL AUDIT & COACH REVIEW (GM-01..14, HL-09..13) ---------- */
  function renderCheckpointsAudit(isRoomLeadView) {
    const msBundle = STATE.cache.milestones;
    const matrix = STATE.cache.milestoneMatrix;
    const allTeams = STATE.cache.teams || [];
    const roomTitle = isRoomLeadView ? (' · Phòng ' + userRoomCode()) : '';

    const modeBar = el('div', { className: 'segmented' }, [
      el('button', { type: 'button', className: 'seg-btn', 'aria-pressed': String(STATE.auditViewMode === 'matrix'), onClick: () => { STATE.auditViewMode = 'matrix'; renderApp(); } }, 'Ma trận nộp bài (' + (matrix ? matrix.total : allTeams.length) + ')'),
      el('button', { type: 'button', className: 'seg-btn', 'aria-pressed': String(STATE.auditViewMode === 'detail'), onClick: () => { STATE.auditViewMode = 'detail'; renderApp(); } }, 'Duyệt chi tiết đội')
    ]);

    if (STATE.auditViewMode === 'matrix' && matrix) {
      const mRows = matrix.rows || [];
      const pillFor = st => {
        if (!st || st.includes('Chờ') || st.includes('Chưa')) return el('span', { className: 'matrix-pill neutral' }, 'Chờ nộp');
        if (st.includes('khóa')) return el('span', { className: 'matrix-pill warn' }, 'Đã khóa');
        return el('span', { className: 'matrix-pill ok' }, 'Đã nộp');
      };

      const matrixTableWrap = el('div');
      function drawAuditMatrix() {
        const q = (STATE.auditMatrixSearch || '').trim().toLowerCase();
        const filtered = mRows.filter(r => !q || (r.teamName + ' ' + r.roomCode + ' ' + r.zone).toLowerCase().includes(q));
        const limit = q ? filtered.length : Math.min(filtered.length, STATE.auditMatrixLimit || 60);
        const visible = filtered.slice(0, limit);
        matrixTableWrap.textContent = '';
        matrixTableWrap.appendChild(el('div', { className: 'table-wrap' }, el('table', { className: 'data-table' }, [
          el('thead', null, el('tr', null, [
            el('th', null, 'Đội thi'), el('th', null, 'Phòng · Cụm'), el('th', null, 'Mốc 1'), el('th', null, 'Mốc 2'),
            el('th', null, 'Mốc 3'), el('th', null, 'Mốc 4'), el('th', null, 'Điều kiện'), el('th', null, 'Thao tác')
          ])),
          el('tbody', null, visible.length ? visible.map(r => el('tr', {
            className: 'row-clickable',
            onClick: async () => { STATE.auditSelectedTeamId = r.teamId; STATE.auditViewMode = 'detail'; await loadPageData(); renderApp(); }
          }, [
            el('td', { style: { fontWeight: '600' } }, r.teamName),
            el('td', { style: { fontSize: '12px', color: 'var(--ink-muted)' } }, r.roomCode + ' · ' + r.zone),
            el('td', null, pillFor(r.M1)),
            el('td', null, pillFor(r.M2)),
            el('td', null, pillFor(r.M3)),
            el('td', null, pillFor(r.M4)),
            el('td', null, badge(r.gatesPassed === 4 ? 'success' : 'neutral', r.gatesPassed + '/4')),
            el('td', null, el('button', { type: 'button', className: 'btn btn-sm' }, 'Duyệt'))
          ])) : [el('tr', null, el('td', { colspan: 8, style: { textAlign: 'center', padding: '20px', color: 'var(--ink-muted)' } }, 'Không tìm thấy đội nào khớp từ khóa.'))])
        ])));
        if (filtered.length > limit) {
          const remain = filtered.length - limit;
          matrixTableWrap.appendChild(el('div', { style: { padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', background: 'var(--bg-canvas)', borderTop: '1px solid var(--border-subtle)', fontSize: '12.5px' } }, [
            el('span', { style: { color: 'var(--ink-secondary)' } }, 'Đang hiển thị ' + limit + ' trên ' + filtered.length + ' đội'),
            el('div', { style: { display: 'flex', gap: '8px' } }, [
              el('button', { type: 'button', className: 'btn btn-sm', onClick: () => { STATE.auditMatrixLimit = limit + 60; drawAuditMatrix(); } }, 'Xem thêm 60 đội (còn ' + remain + ')'),
              el('button', { type: 'button', className: 'btn btn-sm', onClick: () => { STATE.auditMatrixLimit = filtered.length; drawAuditMatrix(); } }, 'Hiện toàn bộ ' + filtered.length + ' đội')
            ])
          ]));
        }
      }
      drawAuditMatrix();

      const remindScope = isRoomLeadView ? userRoomCode() : STATE.auditRoomFilter;
      return el('div', { className: 'page-wrap' }, [
        el('div', { className: 'page-header' }, [
          el('div', null, [
            el('h1', { className: 'page-title' }, (isRoomLeadView ? 'Duyệt 4 Mốc' : 'Mốc nộp bài') + roomTitle),
            el('p', { className: 'page-desc' }, 'Theo dõi toàn bộ các đội theo 4 Mốc nộp bài. Bấm vào bất kỳ đội nào để mở Slide, Video và duyệt 4 điều kiện.')
          ]),
          el('div', { className: 'header-actions' }, [
            modeBar,
            el('button', {
              type: 'button', className: 'btn btn-sm btn-primary',
              onClick: () => openConfirmDialog({
                title: 'Gửi nhắc nộp Mốc 4 tới ' + matrix.missingM4Count + ' đội?',
                message: 'Phạm vi: ' + (remindScope === 'Tất cả' ? 'Toàn bộ 7 phòng thi' : ('Phòng ' + remindScope)) + '. Nội dung gửi vào kênh Liên lạc: "Nhắc hoàn thiện & nộp Mốc 4 trước giờ khóa sổ."',
                confirmLabel: 'Gửi nhắc nhở ngay',
                onConfirm: async () => {
                  try {
                    await api('POST', '/api/milestones/remind-missing', { milestoneCode: 'Mốc 4', roomCode: remindScope });
                    showToast('Đã gửi nhắc nộp Mốc 4 tới các đội chưa hoàn thành.');
                  } catch (err) { showToast(err.message, true); }
                }
              })
            }, [icon('bell', 14), 'Nhắc đội chưa xong (' + matrix.missingM4Count + ')'])
          ])
        ]),
        el('div', { className: 'chip-bar' }, [
          { id: 'all', label: 'Tất cả (' + matrix.total + ')' },
          { id: 'missing_m4', label: 'Chưa đủ Mốc 4 (' + matrix.missingM4Count + ')' },
          { id: 'ready', label: 'Đủ 4/4 điều kiện (' + matrix.readyCount + ')' }
        ].map(c => el('button', {
          type: 'button', className: 'chip-btn', 'aria-pressed': String(STATE.auditStatusFilter === c.id),
          onClick: async () => { STATE.auditStatusFilter = c.id; STATE.auditMatrixLimit = 60; await loadPageData(); renderApp(); }
        }, c.label))),
        el('article', { className: 'card' }, [
          el('div', { className: 'smart-toolbar' }, [
            el('input', {
              className: 'input search-box', 'aria-label': 'Tìm nhanh đội trong ma trận nộp bài',
              placeholder: 'Tìm nhanh tên đội, phòng hoặc cụm...',
              value: STATE.auditMatrixSearch,
              onInput: e => { STATE.auditMatrixSearch = e.target.value; drawAuditMatrix(); }
            }),
            !isRoomLeadView ? el('div', { style: { display: 'flex', gap: '4px', flexWrap: 'wrap', alignItems: 'center' } }, [
              el('span', { style: { fontSize: '12px', fontWeight: '600', color: 'var(--ink-secondary)', marginRight: '2px' } }, 'Phòng:'),
              ...['Tất cả', 'H209', 'H210', 'H201', 'C401', 'D303', 'D304', 'D305'].map(rc => el('button', {
                type: 'button', className: 'chip-btn', 'aria-pressed': String(STATE.auditRoomFilter === rc),
                onClick: async () => { STATE.auditRoomFilter = rc; STATE.auditMatrixLimit = 60; await loadPageData(); renderApp(); }
              }, rc))
            ]) : null
          ]),
          matrixTableWrap
        ])
      ]);
    }

    if (!msBundle || !msBundle.milestones.M4) return el('div', { className: 'page-wrap' }, [el('div', { className: 'skeleton', style: { height: '240px' } })]);
    const m4 = msBundle.milestones.M4;
    const gateLogs = m4.hardGateLogs || {};
    const gatesLabels = [
      { label: '1. Có bản chạy thử gọi AI thật', hint: 'Mở Video 30s hoặc demo trực tiếp' },
      { label: '2. Có bằng chứng vấn đề người dùng đạt ngưỡng', hint: 'Tối thiểu 20 phản hồi khảo sát / phỏng vấn' },
      { label: '3. Có bộ câu thử tối thiểu 20 câu & tỷ lệ đạt', hint: 'Kiểm tra kết quả Lượt 1 → Lượt 2 trung thực' },
      { label: '4. Có tệp Slide trình chiếu PDF công khai', hint: 'Thử mở liên kết ở chế độ ẩn danh' }
    ];

    const filteredTeams = allTeams.filter(t => !STATE.auditTeamSearch || (t.name + ' ' + t.roomCode).toLowerCase().includes(STATE.auditTeamSearch.toLowerCase()));
    const curIdx = allTeams.findIndex(t => t.id === msBundle.team.id);
    const goNeighbor = async delta => {
      if (!allTeams.length) return;
      const next = allTeams[(curIdx + delta + allTeams.length) % allTeams.length];
      STATE.auditSelectedTeamId = next.id;
      await loadPageData(); renderApp();
    };

    let reviewStatus = (m4.review && m4.review.status) || 'Đạt';
    let reviewComment = (m4.review && m4.review.comment) || '';

    return el('div', { className: 'page-wrap' }, [
      el('div', { className: 'page-header' }, [
        el('div', null, [
          el('h1', { className: 'page-title' }, 'Duyệt 4 Mốc · ' + msBundle.team.name),
          el('p', { className: 'page-desc' }, 'Phòng ' + msBundle.team.room_code + ' · ' + msBundle.team.zone_name + ' · ' + msBundle.team.track)
        ]),
        el('div', { className: 'header-actions' }, [
          modeBar,
          el('button', { type: 'button', className: 'btn btn-sm', onClick: () => goNeighbor(-1) }, 'Đội trước'),
          el('button', { type: 'button', className: 'btn btn-sm btn-primary', onClick: () => goNeighbor(1) }, ['Đội tiếp', icon('arrowRight', 13)])
        ])
      ]),

      // Searchable Team Combobox (GM-02)
      el('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' } }, [
        el('input', {
          className: 'input', style: { maxWidth: '240px' }, 'aria-label': 'Lọc tên đội',
          placeholder: 'Lọc nhanh tên đội...', value: STATE.auditTeamSearch,
          onInput: e => { STATE.auditTeamSearch = e.target.value; renderApp(); }
        }),
        el('select', {
          className: 'select', 'aria-label': 'Chọn đội thi để kiểm tra', style: { width: 'auto', minWidth: '260px' },
          value: msBundle.team.id,
          onChange: async e => { STATE.auditSelectedTeamId = e.target.value; await loadPageData(); renderApp(); }
        }, filteredTeams.slice(0, 50).map(t => el('option', { value: t.id, selected: t.id === msBundle.team.id }, t.name + ' (' + t.roomCode + ' · ' + t.zone + ')')))
      ]),

      el('div', { className: 'split-1-1' }, [
        el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
          el('article', { className: 'card' }, [
            el('div', { className: 'card-header' }, [
              el('h2', { className: 'card-title' }, '4 Điều kiện xét giải'),
              badge(m4.hardGates.every(Boolean) ? 'success' : 'warn', m4.hardGates.filter(Boolean).length + '/4 đạt')
            ]),
            el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '8px' } }, gatesLabels.map((g, idx) => {
              const log = gateLogs[idx];
              return el('label', { style: { display: 'flex', gap: '10px', padding: '9px 11px', border: '1px solid var(--border-subtle)', borderRadius: 'var(--r-control)', cursor: 'pointer', alignItems: 'flex-start' } }, [
                el('input', {
                  type: 'checkbox', checked: Boolean(m4.hardGates[idx]), style: { marginTop: '3px' },
                  onChange: async e => {
                    const prev = Boolean(m4.hardGates[idx]);
                    const nextVal = e.target.checked;
                    const saveGate = async reason => {
                      const next = [...m4.hardGates];
                      next[idx] = nextVal;
                      try {
                        await api('PATCH', '/api/milestones/M4/hard-gates', { teamId: msBundle.team.id, hardGates: next, reason });
                        showToast('Đã cập nhật & ghi nhật ký duyệt điều kiện.');
                        await loadPageData(); renderApp();
                      } catch (err) { e.target.checked = prev; showToast(err.message, true); }
                    };
                    if (!nextVal) {
                      e.target.checked = prev;
                      openConfirmDialog({
                        title: 'Gỡ xác nhận điều kiện xét giải?',
                        message: 'Vui lòng ghi lý do để đội biết cần khắc phục gì.',
                        confirmLabel: 'Gỡ xác nhận', danger: true, requireReason: true,
                        onConfirm: saveGate
                      });
                    } else {
                      await saveGate('Đã kiểm tra đạt yêu cầu');
                    }
                  }
                }),
                el('div', { style: { flex: '1' } }, [
                  el('div', { style: { fontWeight: '500', fontSize: '13px' } }, g.label),
                  el('div', { style: { fontSize: '11.5px', color: 'var(--ink-muted)' } }, log ? (log.actor + ' · ' + log.time + (log.reason ? ' · ' + log.reason : '')) : g.hint)
                ])
              ]);
            }))
          ]),
          // Coach Review Card (HL-10, GM-12)
          el('article', { className: 'card' }, [
            el('div', { className: 'card-header' }, [
              el('h2', { className: 'card-title' }, 'Nhận xét của Key Coach (gửi về đội)'),
              m4.review ? badge(m4.review.status === 'Đạt' ? 'success' : 'warn', m4.review.status) : null
            ]),
            el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '10px' } }, [
              el('div', { className: 'segmented' }, ['Đạt', 'Cần sửa'].map(st => el('button', {
                type: 'button', className: 'seg-btn', 'aria-pressed': String(reviewStatus === st),
                onClick: () => { reviewStatus = st; }
              }, st))),
              el('textarea', {
                className: 'textarea', rows: 2, 'aria-label': 'Nhận xét gửi đội thi',
                placeholder: 'Ghi ngắn điểm tốt hoặc phần cần bổ sung trước giờ thuyết trình...',
                value: reviewComment, onInput: e => { reviewComment = e.target.value; }
              }),
              el('div', { style: { display: 'flex', gap: '8px', justifyContent: 'flex-end' } }, [
                el('button', {
                  type: 'button', className: 'btn btn-sm btn-primary',
                  onClick: async () => {
                    try {
                      await api('POST', '/api/milestones/' + encodeURIComponent(msBundle.team.id) + '/M4/review', { status: reviewStatus, comment: reviewComment });
                      showToast('Đã lưu nhận xét cho ' + msBundle.team.name);
                      await loadPageData(); renderApp();
                    } catch (err) { showToast(err.message, true); }
                  }
                }, 'Lưu nhận xét')
              ])
            ])
          ]),
          // Expandable M1-M4 submitted content (GM-05)
          el('article', { className: 'card' }, [
            el('div', { className: 'card-header' }, [el('h2', { className: 'card-title' }, 'Chi tiết Mốc 1 → 4')]),
            el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '8px' } }, Object.values(msBundle.milestones).map(m =>
              el('details', { className: 'faq-item' }, [
                el('summary', null, [
                  el('span', null, m.code + ' — ' + m.name),
                  badge(m.lockedFields.length ? 'warn' : 'success', 'Bản ' + m.version)
                ]),
                el('div', { className: 'faq-answer' }, [
                  ...Object.entries(m.data || {}).map(([k, v]) => el('div', { style: { fontSize: '12.5px' } }, [
                    el('strong', null, (MILESTONE_FIELD_LABELS[k] || k) + ': '),
                    el('span', { style: { wordBreak: 'break-word' } }, String(v || '—'))
                  ])),
                  m.history[0] ? el('div', { style: { fontSize: '11.5px', color: 'var(--ink-muted)' } }, 'Cập nhật gần nhất: ' + m.history[0].actor + ' · ' + m.history[0].time) : null
                ])
              ])
            ))
          ])
        ]),
        el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
          renderPreviewBox('Slide trình chiếu (Mốc 4)', m4.data.slideUrl),
          renderPreviewBox('Video dự phòng (Mốc 4)', m4.data.backupVideoUrl)
        ])
      ])
    ]);
  }

  /* ---------- LEADER 4-STEP PROGRESS STRIP ---------- */
  function renderLeaderStepsBar(currentStep) {
    if (effRoleKey() !== 'leader') return null;
    const steps = [
      { n: 1, id: 'leader-register', title: '1. Đăng ký đội' },
      { n: 2, id: 'leader-checkpoints', title: '2. Nộp 4 Mốc' },
      { n: 3, id: 'leader-media', title: '3. Slide & Video' },
      { n: 4, id: 'leader-vote', title: '4. Quỹ 100 điểm' }
    ];
    return el('div', { className: 'chip-bar', role: 'navigation', 'aria-label': 'Quy trình 4 bước Nhóm trưởng' }, steps.map(s =>
      el('button', {
        type: 'button',
        className: 'chip-btn',
        'aria-pressed': String(s.n === currentStep),
        onClick: () => goToPage(s.id)
      }, [
        s.n < currentStep ? icon('check', 12) : null,
        s.title
      ])
    ));
  }

  /* ---------- SCREEN: LEADER REGISTER (NT-01..11 — ZERO PLAINTEXT PASSWORDS, LIVE ID CHECK) ---------- */
  function renderLeaderRegister() {
    const team = STATE.cache.myTeam;
    if (!team) return el('div', { className: 'page-wrap' }, 'Đang tải thông tin đội...');
    if (!STATE.drafts.reg || STATE.drafts.reg._teamId !== team.id) {
      STATE.drafts.reg = {
        _teamId: team.id,
        teamName: team.name,
        cohort: team.cohort,
        track: team.track,
        productTagline: team.productTagline || '',
        members: team.members.map(m => ({ ...m })),
        checks: {}
      };
    }
    const draft = STATE.drafts.reg;
    const editing = STATE.leaderRegEditing;
    const checkNodes = {};

    async function checkStudentId(idx, sid) {
      const clean = String(sid || '').trim();
      const box = checkNodes[idx];
      if (!clean) {
        draft.checks[idx] = null;
        if (box) box.textContent = '';
        return;
      }
      try {
        const res = await api('GET', '/api/teams/check-student?studentId=' + encodeURIComponent(clean) + '&teamId=' + encodeURIComponent(team.id));
        draft.checks[idx] = res;
        if (box) {
          box.style.color = res.valid ? 'var(--sem-success)' : 'var(--sem-danger)';
          box.textContent = res.valid ? ('Hợp lệ' + (res.matchedName ? ' · Tài khoản: ' + res.matchedName : '')) : res.reason;
        }
      } catch { /* ignore transient */ }
    }

    async function submitReg() {
      try {
        await api('POST', '/api/teams/register', { teamId: team.id, teamName: draft.teamName, cohort: draft.cohort, track: draft.track, members: draft.members });
        if ((draft.productTagline || '').trim() !== (team.productTagline || '').trim()) {
          await api('PATCH', '/api/teams/' + encodeURIComponent(team.id) + '/ops', { productTagline: (draft.productTagline || '').trim().slice(0, 140) });
        }
        STATE.drafts.reg = null;
        STATE.leaderRegEditing = false;
        showToast('Đã lưu thông tin đội & đồng bộ tài khoản thành viên!');
        await loadPageData(); renderApp();
      } catch (err) { showToast(err.message, true); }
    }

    const activatedCount = (team.generatedAccounts || []).filter(a => a.activated).length;

    return el('div', { className: 'page-wrap' }, [
      el('div', { className: 'page-header' }, [
        el('div', null, [
          el('h1', { className: 'page-title' }, 'Đăng ký Đội & Tài khoản Thành viên'),
          el('p', { className: 'page-desc' }, 'Thông tin 4 thành viên của đội ' + team.name + ' (' + team.room + ' · ' + team.zone + '). Mỗi thành viên kích hoạt tài khoản riêng để bảo mật.')
        ]),
        el('div', { className: 'header-actions' }, [
          badge('success', 'Đã đăng ký · ' + team.room + ' · ' + team.zone, 'check'),
          el('button', {
            type: 'button', className: 'btn btn-sm ' + (editing ? '' : 'btn-primary'),
            onClick: () => { STATE.leaderRegEditing = !STATE.leaderRegEditing; renderApp(); }
          }, [icon('edit', 13), editing ? 'Hủy chỉnh sửa' : 'Chỉnh sửa thông tin đội'])
        ])
      ]),
      renderLeaderStepsBar(1),
      el('div', { className: 'split-1-1' }, [
        el('article', { className: 'card' }, [
          el('div', { className: 'card-header' }, [
            el('h2', { className: 'card-title' }, editing ? 'Cập nhật Thông tin Đội & 4 Thành viên' : 'Hồ sơ Đội thi đã xác nhận'),
            badge('neutral', team.cohort)
          ]),
          editing ? el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '10px' } }, [
            el('div', { className: 'field' }, [el('label', { for: 'reg-tname' }, 'Tên đội thi'), el('input', { id: 'reg-tname', className: 'input', value: draft.teamName, onInput: e => { draft.teamName = e.target.value; } })]),
            el('div', { className: 'field' }, [el('label', { for: 'reg-tagline' }, 'Mô tả 1 câu sản phẩm (hiển thị trên Phiếu 100đ & Màn chiếu, tối đa 140 ký tự)'), el('input', { id: 'reg-tagline', className: 'input', maxlength: 140, placeholder: 'Ví dụ: Trợ lý AI hỗ trợ sinh viên ôn thi bằng thẻ ghi nhớ thông minh...', value: draft.productTagline || '', onInput: e => { draft.productTagline = e.target.value; } })]),
            el('div', { className: 'form-grid' }, [
              el('div', { className: 'field' }, [
                el('label', { for: 'reg-cohort' }, 'Khối lớp'),
                el('select', { id: 'reg-cohort', className: 'select', value: draft.cohort, onChange: e => { draft.cohort = e.target.value; } },
                  ['Khối L3A', 'Khối L3B'].map(c => el('option', { value: c, selected: draft.cohort === c }, c)))
              ]),
              el('div', { className: 'field' }, [
                el('label', { for: 'reg-track' }, 'Chủ đề đề bài'),
                el('select', { id: 'reg-track', className: 'select', value: draft.track, onChange: e => { draft.track = e.target.value; } },
                  ['Chủ đề A · Giáo dục', 'Chủ đề C · Du lịch', 'Chủ đề F · Lĩnh vực khác'].map(t => el('option', { value: t, selected: draft.track === t }, t)))
              ])
            ]),
            ...draft.members.map((m, idx) => {
              const chk = draft.checks[idx];
              const feedbackEl = el('div', { style: { fontSize: '11.5px', minHeight: '16px', color: chk ? (chk.valid ? 'var(--sem-success)' : 'var(--sem-danger)') : 'var(--ink-muted)' } },
                chk ? (chk.valid ? ('Hợp lệ' + (chk.matchedName ? ' · Tài khoản: ' + chk.matchedName : '')) : chk.reason) : '');
              checkNodes[idx] = feedbackEl;
              return el('div', { style: { display: 'flex', flexDirection: 'column', gap: '4px' } }, [
                el('div', { className: 'form-grid' }, [
                  el('div', { className: 'field' }, [el('label', { for: 'reg-mname-' + idx }, idx === 0 ? 'Họ tên Nhóm trưởng' : 'Họ tên Thành viên ' + (idx + 1)), el('input', { id: 'reg-mname-' + idx, className: 'input', value: m.name, onInput: e => { m.name = e.target.value; } })]),
                  el('div', { className: 'field' }, [el('label', { for: 'reg-mid-' + idx }, 'Mã học viên'), el('input', { id: 'reg-mid-' + idx, className: 'input mono', value: m.studentId, onInput: e => { m.studentId = e.target.value; }, onBlur: e => checkStudentId(idx, e.target.value) })])
                ]),
                feedbackEl
              ]);
            }),
            el('button', { type: 'button', className: 'btn btn-primary', style: { width: '100%' }, onClick: submitReg }, 'Lưu thay đổi đội thi')
          ]) : el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
            el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '13px' } }, [
              el('div', null, [el('div', { style: { fontSize: '11.5px', color: 'var(--ink-muted)' } }, 'Tên đội'), el('strong', null, team.name)]),
              el('div', null, [el('div', { style: { fontSize: '11.5px', color: 'var(--ink-muted)' } }, 'Vị trí ngồi'), el('strong', null, team.room + ' · ' + team.zone)]),
              el('div', null, [el('div', { style: { fontSize: '11.5px', color: 'var(--ink-muted)' } }, 'Chủ đề thi'), el('strong', null, team.track)]),
              el('div', null, [el('div', { style: { fontSize: '11.5px', color: 'var(--ink-muted)' } }, 'Key Coach (Lead phòng)'), el('strong', null, team.coachName || 'Key Coach (Lead phòng)')])
            ]),
            el('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px', paddingTop: '8px', borderTop: '1px solid var(--border-subtle)' } }, [
              el('div', { style: { fontSize: '12px', fontWeight: '600', color: 'var(--ink-secondary)' } }, 'Danh sách 4 thành viên:'),
              ...team.members.map((m, idx) => el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', padding: '6px 10px', borderRadius: 'var(--r-control)', background: 'var(--bg-canvas)' } }, [
                el('span', null, [el('strong', null, m.name), ' ', el('span', { style: { fontSize: '11.5px', color: 'var(--ink-muted)' } }, '(' + (idx === 0 ? 'Nhóm trưởng' : 'Thành viên') + ')')]),
                el('span', { className: 'mono', style: { fontSize: '12px', color: 'var(--ink-secondary)' } }, m.studentId)
              ]))
            ]),
            el('button', { type: 'button', className: 'btn btn-primary', style: { alignSelf: 'flex-end' }, onClick: () => goToPage('leader-checkpoints') }, ['Sang Bước 2 · Nộp 4 Mốc', icon('arrowRight', 14)])
          ])
        ]),
        el('article', { className: 'card' }, [
          el('div', { className: 'card-header' }, [
            el('div', null, [
              el('h2', { className: 'card-title' }, 'Trạng thái kích hoạt 4 tài khoản'),
              el('p', { className: 'card-subtitle' }, 'Mật khẩu được bảo vệ riêng cho từng thành viên — chia sẻ liên kết đăng nhập trực tiếp bên dưới.')
            ]),
            badge(activatedCount === 4 ? 'success' : 'teal', activatedCount + ' / 4 đã kích hoạt')
          ]),
          el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '10px' } }, [
            el('div', { className: 'cred-grid' }, (team.generatedAccounts || []).map(acc => el('div', { className: 'cred-card' }, [
              el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' } }, [
                el('strong', { style: { fontSize: '13px' } }, acc.name),
                badge(acc.activated ? 'success' : 'warn', acc.activated ? 'Đã kích hoạt' : 'Chưa kích hoạt', acc.activated ? 'check' : 'clock')
              ]),
              el('div', { style: { fontSize: '12px', color: 'var(--ink-secondary)' } }, ['Mã đăng nhập: ', el('strong', { className: 'mono' }, acc.loginId)]),
              el('div', { style: { fontSize: '11.5px', color: 'var(--ink-muted)' } }, acc.permission),
              el('button', {
                type: 'button', className: 'btn btn-sm', style: { marginTop: '4px', alignSelf: 'flex-start' },
                onClick: () => {
                  const url = window.location.origin + (acc.activationUrl || ('/?login=' + encodeURIComponent(acc.loginId)));
                  if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
                  showToast('Đã sao chép liên kết đăng nhập cho ' + acc.name + '!');
                }
              }, [icon('copy', 12), 'Chép liên kết kích hoạt'])
            ]))),
            el('div', { className: 'alert alert-teal', style: { fontSize: '12px' } }, [
              icon('shield', 15),
              el('div', null, 'Vì an toàn tài khoản, mật khẩu cá nhân không hiển thị chung. Thành viên quên mật khẩu vui lòng nhắn Key Coach (Lead phòng) để cấp lại.')
            ])
          ])
        ])
      ])
    ]);
  }

  /* ---------- SCREEN: LEADER CHECKPOINTS (MO-01..15 — 4 STATES, DRAFT AUTOSAVE, COACH REVIEW) ---------- */
  function renderLeaderCheckpoints() {
    const msBundle = STATE.cache.milestones;
    if (!msBundle || !msBundle.milestones || !Object.keys(msBundle.milestones).length) return el('div', { className: 'page-wrap' }, 'Đang tải 4 Mốc kiểm tra...');
    const key = STATE.activeMilestone;
    const ms = msBundle.milestones[key] || msBundle.milestones.M1;
    const draftKey = msBundle.team.id + ':' + ms.key + ':' + ms.version;
    const storageKey = 'hackos_draft_' + draftKey;

    if (!STATE.drafts.milestones[draftKey]) {
      let savedLocal = null;
      try { savedLocal = JSON.parse(localStorage.getItem(storageKey) || 'null'); } catch { savedLocal = null; }
      STATE.drafts.milestones[draftKey] = savedLocal ? { ...ms.data, ...savedLocal } : { ...ms.data };
    }
    const draftData = STATE.drafts.milestones[draftKey];
    const hasLocalDraft = (() => { try { return Boolean(localStorage.getItem(storageKey)); } catch { return false; } })();

    const urlFields = new Set(['repoUrl', 'specUrl', 'benchmarkUrl', 'evidenceUrl', 'video30sUrl', 'slideUrl', 'backupVideoUrl']);
    const draftStatusEl = el('span', { style: { fontSize: '12px', color: hasLocalDraft ? 'var(--sem-warn)' : 'var(--ink-muted)' } },
      hasLocalDraft ? 'Có bản nháp chưa nộp (đã lưu tạm trên máy)' : 'Đã đồng bộ phiên bản ' + ms.version
    );

    function persistDraftLocally() {
      try {
        localStorage.setItem(storageKey, JSON.stringify(draftData));
        draftStatusEl.textContent = 'Bản nháp đã lưu tạm lúc ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' (chưa nộp)';
        draftStatusEl.style.color = 'var(--sem-warn)';
      } catch { /* ignore storage quota */ }
    }

    async function doSaveVer() {
      try {
        const res = await api('PUT', '/api/milestones/' + ms.key, { data: draftData, note: 'Cập nhật nội dung ' + ms.code });
        delete STATE.drafts.milestones[draftKey];
        try { localStorage.removeItem(storageKey); } catch { /* ignore */ }
        showToast('Đã nộp Phiên bản ' + res.version + ' cho ' + ms.code + '!');
        await loadPageData(); renderApp();
      } catch (err) { showToast(err.message, true); }
    }

    function saveVer() {
      if (ms.lockedFields.length) {
        openConfirmDialog({
          title: 'Xác nhận nộp bản cập nhật sau hạn ' + ms.code + '?',
          message: 'Một số trường cố định của ' + ms.code + ' đã khóa sau hạn chót. Phiên bản mới sẽ được ghi nhận là nộp bổ sung trong lịch sử.',
          confirmLabel: 'Nộp phiên bản ' + (ms.version + 1),
          onConfirm: doSaveVer
        });
        return;
      }
      doSaveVer();
    }

    const labelMap = {
      track: 'Chủ đề thi', repoUrl: 'Liên kết kho mã nguồn GitHub', problem: 'Mô tả bài toán thực tế (không dùng từ AI)',
      slice: 'Lát cắt sản phẩm cốt lõi', specUrl: 'Liên kết tài liệu thiết kế', benchmarkUrl: 'Liên kết bộ câu thử ban đầu',
      passCriteria: 'Chuẩn đạt bằng số (Khóa sau hạn Mốc 2)', evidencePlan: 'Nguồn bằng chứng thực tế',
      evidenceUrl: 'Liên kết báo cáo bằng chứng', video30sUrl: 'Liên kết Video 30 giây chạy AI thật',
      round1Result: 'Kết quả kiểm thử Lượt 1', remainingWork: 'Phần chưa hoàn thiện',
      slideUrl: 'Liên kết Slide trình chiếu', backupVideoUrl: 'Liên kết Video dự phòng',
      evalImprove: 'Kết quả Lượt 1 → Lượt 2', costSummary: 'Chi phí mỗi tác vụ & Tên mô hình'
    };

    const stateMeta = m => {
      const st = String(m.status || '');
      if (st.includes('Chờ') || st.includes('Chưa')) return { cls: ' is-upcoming', v: 'neutral', lbl: 'Đang mở · Chưa nộp' };
      if (st.includes('Quá hạn') || st.includes('Trễ')) return { cls: ' is-overdue', v: 'danger', lbl: 'Quá hạn' };
      if (m.lockedFields && m.lockedFields.length) return { cls: ' is-done', v: 'warn', lbl: 'Đã khóa chuẩn · Bản ' + m.version };
      return { cls: ' is-done', v: 'success', lbl: 'Đã nộp · Bản ' + m.version };
    };

    return el('div', { className: 'page-wrap' }, [
      el('div', { className: 'page-header' }, [el('div', null, [
        el('h1', { className: 'page-title' }, 'Nộp bài theo 4 Mốc kiểm tra'),
        el('p', { className: 'page-desc' }, 'Mọi thay đổi đều lưu tạm tự động khi bạn đang gõ và sinh phiên bản mới rõ ràng khi bấm Nộp bài.')
      ])]),
      renderLeaderStepsBar(2),
      el('div', { className: 'milestone-stepper' }, Object.entries(msBundle.milestones).map(([k, m]) => {
        const sm = stateMeta(m);
        return el('button', { type: 'button', className: 'flow-step' + (k === key ? ' is-active' : sm.cls), onClick: () => { STATE.activeMilestone = k; renderApp(); } }, [
          el('div', { className: 'flow-step-top' }, [m.code + ' · ' + m.points + ' điểm', badge(sm.v, sm.lbl)]),
          el('div', { className: 'flow-step-title' }, m.name),
          el('div', { className: 'flow-step-sub' }, 'Hạn: ' + m.deadline)
        ]);
      })),

      // Coach Review box (MO-04)
      ms.review ? el('div', { className: 'alert ' + (ms.review.decision === 'Đạt' ? 'alert-success' : 'alert-warn') }, [
        icon(ms.review.decision === 'Đạt' ? 'check' : 'warn', 16),
        el('div', null, [
          el('strong', null, 'Nhận xét của Key Coach (' + ms.review.coach + ' · ' + ms.review.decision + '): '),
          ms.review.comment || 'Đội đã đạt yêu cầu mốc này.'
        ])
      ]) : null,

      el('div', { className: 'split-2-1' }, [
        el('article', { className: 'card' }, [
          el('div', { className: 'card-header' }, [
            el('div', null, [el('h2', { className: 'card-title' }, ms.code + ' — ' + ms.name), el('p', { className: 'card-subtitle' }, 'Hạn nộp: ' + ms.deadline)]),
            badge(ms.lockedFields.length ? 'warn' : 'teal', ms.status, ms.lockedFields.length ? 'lock' : 'check')
          ]),
          el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
            ...Object.entries(draftData).map(([fk, fv]) => {
              const locked = ms.lockedFields.includes(fk);
              const fid = 'ms-f-' + fk;
              const isUrl = urlFields.has(fk);
              return el('div', { className: 'field' }, [
                el('label', { for: fid }, [labelMap[fk] || fk, locked ? badge('warn', 'Đã khóa sau hạn Mốc 2', 'lock') : null]),
                isUrl
                  ? el('input', { id: fid, type: 'url', className: 'input mono', disabled: locked, placeholder: 'https://...', value: String(fv || ''), onInput: e => { draftData[fk] = e.target.value; persistDraftLocally(); } })
                  : el('textarea', { id: fid, className: 'textarea', rows: 2, disabled: locked, value: String(fv || ''), onInput: e => { draftData[fk] = e.target.value; persistDraftLocally(); } })
              ]);
            }),
            el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', paddingTop: '6px', borderTop: '1px solid var(--border-subtle)' } }, [
              draftStatusEl,
              el('button', { type: 'button', className: 'btn btn-primary', onClick: saveVer }, 'Nộp phiên bản ' + (ms.version + 1))
            ])
          ])
        ]),
        el('article', { className: 'card' }, [
          el('div', { className: 'card-header' }, [el('h2', { className: 'card-title' }, 'Lịch sử nộp · ' + ms.code)]),
          el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '8px' } }, ms.history.map(h =>
            el('div', { className: 'card-subtle', style: { padding: '9px 11px' } }, [
              el('div', { style: { display: 'flex', justifyContent: 'space-between' } }, [el('strong', { className: 'mono', style: { fontSize: '12px', color: 'var(--accent)' } }, 'Phiên bản ' + h.ver), badge(h.late ? 'warn' : 'success', h.late ? 'Nộp sau hạn' : 'Đúng hạn')]),
              el('div', { style: { fontSize: '12.5px', marginTop: '3px' } }, h.note),
              el('div', { style: { fontSize: '11.5px', color: 'var(--ink-muted)' } }, h.actor + ' · ' + h.time)
            ])
          ))
        ])
      ])
    ]);
  }

  /* ---------- SCREEN: MEDIA HUB (SV-01..05) ---------- */
  function renderMediaHub(readOnly) {
    const msBundle = STATE.cache.milestones;
    if (!msBundle || !msBundle.milestones.M4) return el('div', { className: 'page-wrap' }, 'Đang tải kho Slide & Video...');
    const m4Key = msBundle.team.id + ':' + msBundle.milestones.M4.version;
    if (!STATE.drafts.media || STATE.drafts.media._k !== m4Key) {
      STATE.drafts.media = { _k: m4Key, ...msBundle.milestones.M4.data };
    }
    const m4Data = STATE.drafts.media;
    const previewsWrap = el('div', { className: 'split-1-1' });
    function drawPreviews() {
      previewsWrap.textContent = '';
      previewsWrap.appendChild(renderPreviewBox('Slide trình chiếu (Mốc 4)', m4Data.slideUrl));
      previewsWrap.appendChild(renderPreviewBox('Video dự phòng (Mốc 4)', m4Data.backupVideoUrl));
    }
    drawPreviews();

    const myContrib = readOnly && STATE.cache.contributions
      ? STATE.cache.contributions.find(c => c.loginId && STATE.effectiveUser && c.loginId.toLowerCase() === STATE.effectiveUser.loginId.toLowerCase())
      : null;

    return el('div', { className: 'page-wrap' }, [
      el('div', { className: 'page-header' }, [
        el('div', null, [
          el('h1', { className: 'page-title' }, readOnly ? 'Slide, Video & Điểm đóng góp của bạn' : 'Kho Slide Trình chiếu & Video Dự phòng'),
          el('p', { className: 'page-desc' }, 'Hỗ trợ xem trước trực tiếp từ Google Slides, Google Drive và YouTube. Hãy mở quyền "Bất kỳ ai có liên kết đều xem được" trước khi nộp.')
        ]),
        !readOnly ? el('button', { type: 'button', className: 'btn btn-sm', onClick: () => { STATE.activeMilestone = 'M4'; goToPage('leader-checkpoints'); } }, [icon('checkSq', 14), 'Mở đầy đủ Mốc 4']) : null
      ]),
      !readOnly ? renderLeaderStepsBar(3) : null,
      readOnly ? el('article', { className: 'card' }, [
        el('div', { className: 'card-body', style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' } }, [
          el('div', null, [
            el('div', { style: { fontSize: '12px', color: 'var(--ink-muted)' } }, 'Điểm đóng góp khảo sát cá nhân của ' + STATE.effectiveUser.name),
            el('div', { style: { fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: '700', color: 'var(--accent)' } }, myContrib ? ('+' + myContrib.points + ' điểm · ' + myContrib.tier) : '+0 điểm · Chưa gửi khảo sát')
          ]),
          el('button', { type: 'button', className: 'btn btn-primary btn-sm', onClick: () => goToPage('survey-hub') }, ['Điền khảo sát nhận điểm cộng', icon('arrowRight', 13)])
        ])
      ]) : null,
      !readOnly ? el('article', { className: 'card' }, [
        el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '10px' } }, [
          el('div', { className: 'form-grid' }, [
            el('div', { className: 'field' }, [el('label', { for: 'media-slide' }, 'Liên kết Slide trình chiếu (Mốc 4)'), el('input', { id: 'media-slide', type: 'url', className: 'input mono', placeholder: 'https://docs.google.com/presentation/d/...', value: m4Data.slideUrl || '', onInput: e => { m4Data.slideUrl = e.target.value; drawPreviews(); } })]),
            el('div', { className: 'field' }, [el('label', { for: 'media-video' }, 'Liên kết Video thuyết trình dự phòng (Mốc 4)'), el('input', { id: 'media-video', type: 'url', className: 'input mono', placeholder: 'https://youtu.be/... hoặc Google Drive', value: m4Data.backupVideoUrl || '', onInput: e => { m4Data.backupVideoUrl = e.target.value; drawPreviews(); } })])
          ]),
          el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' } }, [
            el('span', { style: { fontSize: '12px', color: 'var(--ink-muted)' } }, 'Lưu ý: Liên kết GitHub không hỗ trợ nhúng xem trước — hãy dùng Google Slides/Drive hoặc YouTube để Ban Giám Khảo xem nhanh.'),
            el('button', {
              type: 'button', className: 'btn btn-primary btn-sm',
              onClick: async () => {
                try {
                  await api('PUT', '/api/milestones/M4', { data: { slideUrl: m4Data.slideUrl, backupVideoUrl: m4Data.backupVideoUrl }, note: 'Cập nhật liên kết Slide & Video dự phòng' });
                  STATE.drafts.media = null;
                  showToast('Đã lưu liên kết Slide & Video vào Mốc 4!');
                  await loadPageData(); renderApp();
                } catch (err) { showToast(err.message, true); }
              }
            }, 'Lưu liên kết vào Mốc 4')
          ])
        ])
      ]) : null,
      previewsWrap
    ]);
  }

  /* ---------- SCREEN: MEMBER PROGRESS (TV-01..10 — ACTION CARD, CLICKABLE MILESTONES, TEAM ROSTER, CALL COACH) ---------- */
  function renderMemberProgress() {
    const team = STATE.cache.myTeam;
    const msBundle = STATE.cache.milestones;
    const rooms = STATE.cache.rooms || [];
    const cl = STATE.cache.checklist;
    if (!team || !msBundle) return el('div', { className: 'page-wrap' }, 'Đang tải tiến trình đội...');
    const myRoom = rooms.find(r => r.code === team.roomCode) || rooms[0];
    const zoneIdx = Math.max(0, (parseInt((team.zone.match(/(\d+)/) || [0, 1])[1], 10) || 1) - 1);

    function openMilestoneDetailDrawer(m) {
      openSideDrawer({
        title: m.code + ' — ' + m.name + ' (Phiên bản ' + m.version + ')',
        content: el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
          el('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } }, [
            badge('teal', m.status),
            badge('neutral', 'Hạn: ' + m.deadline)
          ]),
          m.review ? el('div', { className: 'alert ' + (m.review.decision === 'Đạt' ? 'alert-success' : 'alert-warn') }, [
            icon(m.review.decision === 'Đạt' ? 'check' : 'warn', 15),
            el('div', null, [el('strong', null, 'Nhận xét Key Coach (' + m.review.decision + '): '), m.review.comment || 'Đạt yêu cầu'])
          ]) : null,
          ...Object.entries(m.data || {}).map(([k, v]) => el('div', { className: 'card-subtle', style: { padding: '9px 11px' } }, [
            el('div', { style: { fontSize: '11.5px', fontWeight: '600', color: 'var(--ink-muted)' } }, MILESTONE_FIELD_LABELS[k] || k),
            /^https?:\/\//i.test(String(v || ''))
              ? el('a', { href: String(v), target: '_blank', rel: 'noopener noreferrer', className: 'mono', style: { fontSize: '12px', color: 'var(--accent)', wordBreak: 'break-all' } }, String(v))
              : el('div', { style: { fontSize: '13px', marginTop: '2px' } }, String(v || '—'))
          ]))
        ]),
        footer: [el('button', { type: 'button', className: 'btn', onClick: closeSideDrawer }, 'Đóng')]
      });
    }

    async function toggleCallCoach() {
      if (team.callingCoach) {
        try {
          await api('PATCH', '/api/teams/' + encodeURIComponent(team.id) + '/ops', { callingCoach: false, callingReason: '' });
          team.callingCoach = false;
          team.callingReason = '';
          showToast('Đã tắt tín hiệu gọi Key Coach.');
          renderApp();
        } catch (err) { showToast(err.message, true); }
        return;
      }
      const dlg = document.getElementById('action-dialog');
      document.getElementById('action-dialog-title').textContent = 'Gọi Key Coach tới bàn đội ' + team.name;
      const body = document.getElementById('action-dialog-body'), footer = document.getElementById('action-dialog-footer');
      body.textContent = ''; footer.textContent = '';
      let reason = 'Gặp lỗi kỹ thuật / kết nối AI';
      const quickReasons = ['Gặp lỗi kỹ thuật / kết nối AI', 'Cần hỏi thể lệ 4 Mốc nộp bài', 'Cần kiểm tra Slide & Video dự phòng', 'Hỗ trợ ghép đội / điểm danh'];
      body.appendChild(el('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } }, [
        el('div', { style: { fontSize: '12.5px', color: 'var(--ink-secondary)' } }, 'Chọn nhanh nội dung cần hỗ trợ để Key Coach (Lead phòng) chuẩn bị trước khi tới bàn:'),
        ...quickReasons.map(r => el('label', { style: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' } }, [
          el('input', { type: 'radio', name: 'call-coach-reason', checked: reason === r, onChange: () => { reason = r; } }), r
        ]))
      ]));
      footer.appendChild(el('button', { type: 'button', className: 'btn', onClick: () => dlg.close() }, 'Hủy'));
      footer.appendChild(el('button', {
        type: 'button', className: 'btn btn-primary',
        onClick: async () => {
          try {
            await api('PATCH', '/api/teams/' + encodeURIComponent(team.id) + '/ops', { callingCoach: true, callingReason: reason });
            team.callingCoach = true;
            team.callingReason = reason;
            dlg.close();
            showToast('Đã bật tín hiệu gọi Key Coach (' + reason + ')!');
            renderApp();
          } catch (err) { showToast(err.message, true); }
        }
      }, 'Gọi Key Coach ngay'));
      dlg.showModal();
    }

    const nextTask = cl && cl.nextItem ? cl.nextItem : null;

    return el('div', { className: 'page-wrap' }, [
      el('div', { className: 'page-header' }, [
        el('div', null, [
          el('h1', { className: 'page-title' }, 'Đội ' + team.name + ' · ' + team.room + ' · ' + team.zone),
          el('p', { className: 'page-desc' }, 'Xin chào ' + STATE.effectiveUser.name + ' (' + STATE.effectiveUser.loginId + ') — Theo dõi tiến trình nộp bài, vị trí chỗ ngồi và hỗ trợ từ Key Coach (Lead phòng).')
        ]),
        el('div', { className: 'header-actions' }, [
          el('button', {
            type: 'button', className: 'btn btn-sm ' + (team.callingCoach ? 'btn-warn' : ''),
            onClick: toggleCallCoach
          }, [icon('bell', 13), team.callingCoach ? 'Đang gọi Key Coach · Tắt' : 'Gọi Key Coach tới bàn']),
          el('button', {
            type: 'button', className: 'btn btn-primary btn-sm',
            onClick: () => { STATE.activeChannel = 'student-coach'; goToPage('comm-hub'); }
          }, [icon('message', 13), 'Hỏi Key Coach phòng'])
        ])
      ]),

      // TV-01: Top personal action card
      el('div', { className: 'alert alert-teal', style: { justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' } }, [
        el('div', { style: { display: 'flex', gap: '10px', alignItems: 'flex-start', flex: '1', minWidth: '240px' } }, [
          icon('clock', 18),
          el('div', null, [
            el('strong', { style: { fontSize: '13.5px' } }, nextTask ? ('Việc tiếp theo của bạn: ' + nextTask.title) : 'Bạn đã hoàn thành mọi việc cần làm!'),
            el('div', { style: { fontSize: '12.5px', marginTop: '2px' } }, nextTask ? (nextTask.day + ' · ' + nextTask.time + ' — ' + nextTask.desc) : 'Hãy tiếp tục hỗ trợ nhóm hoàn thiện bản trình bày.')
          ])
        ]),
        nextTask ? el('button', { type: 'button', className: 'btn btn-primary btn-sm', onClick: () => goToPage(nextTask.targetPage) }, [nextTask.targetLabel, icon('arrowRight', 13)]) : null
      ]),

      el('div', { className: 'split-1-1' }, [
        el('div', { style: { display: 'flex', flexDirection: 'column', gap: '14px' } }, [
          el('article', { className: 'card' }, [
            el('div', { className: 'card-header' }, [
              el('div', null, [el('h2', { className: 'card-title' }, 'Trạng thái 4 Mốc kiểm tra'), el('p', { className: 'card-subtitle' }, 'Bấm vào từng mốc để xem chi tiết nội dung Nhóm trưởng đã nộp')])
            ]),
            el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '8px' } }, Object.values(msBundle.milestones).map(m =>
              el('button', {
                type: 'button', className: 'channel-btn',
                onClick: () => openMilestoneDetailDrawer(m)
              }, [
                el('div', { style: { display: 'flex', justifyContent: 'space-between', width: '100%', gap: '8px', alignItems: 'center' } }, [
                  el('strong', { style: { fontSize: '13px' } }, m.code + ' — ' + m.name),
                  badge(m.lockedFields.length ? 'warn' : 'success', 'Bản ' + m.version)
                ]),
                el('span', { style: { fontSize: '12px', color: 'var(--ink-secondary)' } }, (m.history[0] ? m.history[0].time + ' · ' + m.history[0].note : m.status))
              ])
            ))
          ]),
          // TV-04: Teammates Roster card
          el('article', { className: 'card' }, [
            el('div', { className: 'card-header' }, [
              el('h2', { className: 'card-title' }, 'Thành viên Đội & Key Coach'),
              badge('neutral', 'Key Coach: ' + (team.coachName || 'Lead phòng'))
            ]),
            el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '6px' } }, (team.members || []).map((m, idx) =>
              el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', padding: '6px 10px', borderRadius: 'var(--r-control)', background: 'var(--bg-canvas)' } }, [
                el('span', null, [el('strong', null, m.name), ' ', badge(idx === 0 ? 'teal' : 'neutral', idx === 0 ? 'Nhóm trưởng' : 'Thành viên')]),
                el('span', { className: 'mono', style: { fontSize: '12px', color: 'var(--ink-muted)' } }, m.studentId)
              ])
            ))
          ])
        ]),
        myRoom ? el('article', { className: 'card' }, [
          el('div', { className: 'card-header' }, [
            el('div', null, [
              el('h2', { className: 'card-title' }, 'Vị trí ngồi: ' + team.room + ' · ' + team.zone),
              el('p', { className: 'card-subtitle' }, 'Thẻ màu xanh đậm đánh dấu vị trí đội bạn trong sơ đồ phòng')
            ])
          ]),
          el('div', { className: 'card-body' }, renderFloorPlanCanvas(myRoom, zoneIdx, null, { myTeamId: team.id }))
        ]) : null
      ])
    ]);
  }

  /* ---------- SCREEN: LEADER VOTE (QUỸ 100 ĐIỂM — PV-01..09 ZERO DEFAULT, CONTEXT, CONFIRM) ---------- */
  function renderLeaderVote() {
    const cb = STATE.cache.clusterBallot;
    if (!cb) return el('div', { className: 'page-wrap' }, 'Đang tải phiếu Quỹ 100 điểm...');
    const ballotStorageKey = 'hackos_ballot_' + (cb.teamId || 'my');
    if (!cb._restoredLocal && !cb.submitted) {
      cb._restoredLocal = true;
      try {
        const saved = JSON.parse(localStorage.getItem(ballotStorageKey) || 'null');
        if (saved && typeof saved === 'object') Object.assign(cb.allocations, saved);
      } catch { /* ignore */ }
    }
    const alloc = cb.allocations;
    const persistBallot = () => { try { localStorage.setItem(ballotStorageKey, JSON.stringify(alloc)); } catch { /* ignore */ } };
    const peers = cb.teams.filter(t => !t.isSelf);
    const selfTeam = cb.teams.find(t => t.isSelf);
    const sum = peers.reduce((a, t) => a + Number(alloc[t.key] || 0), 0);
    const rem = 100 - sum;

    function confirmSubmitBallot() {
      const summaryLines = peers.map(t => t.name + ': ' + (alloc[t.key] || 0) + ' điểm').join(' · ');
      openConfirmDialog({
        title: 'Xác nhận nộp Quỹ Đầu Tư 100 điểm?',
        message: 'Phân bổ điểm của đội bạn tại Phòng ' + (cb.roomCode || 'H209') + ' · ' + (cb.zoneName || 'Cụm 4') + ': ' + summaryLines + '.',
        confirmLabel: 'Xác nhận nộp phiếu',
        onConfirm: async () => {
          try {
            await api('POST', '/api/voting/cluster-ballot', { allocations: alloc });
            cb.submitted = true;
            try { localStorage.removeItem(ballotStorageKey); } catch { /* ignore */ }
            showToast('Đã nộp phiếu Quỹ 100 điểm hợp lệ!');
            renderApp();
          } catch (err) { showToast(err.message, true); }
        }
      });
    }

    return el('div', { className: 'page-wrap' }, [
      el('div', { className: 'page-header' }, [el('div', null, [
        el('h1', { className: 'page-title' }, 'Quỹ Đầu Tư 100 điểm · Vòng Cụm'),
        el('p', { className: 'page-desc' }, 'Phòng ' + (cb.roomCode || 'H209') + ' · ' + (cb.zoneName || 'Cụm 4') + ' · Khóa sổ ' + (cb.deadline || '16:30 Thứ Bảy') + '. Chia đúng 100 điểm cho các đội bạn dựa trên chất lượng sản phẩm.')
      ])]),
      renderLeaderStepsBar(4),
      el('div', { className: 'mobile-frame-wrap' }, el('div', { className: 'mobile-frame', style: { maxWidth: '560px' } }, [
        el('div', { className: 'mobile-frame-bar' }, [
          el('span', null, 'Phòng ' + (cb.roomCode || 'H209') + ' · ' + (cb.zoneName || 'Cụm 4')),
          el('span', { className: 'mono' }, sum + ' / 100 điểm')
        ]),
        el('div', { style: { padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' } }, [
          cb.submitted ? badge('success', 'Đã nộp phiếu hợp lệ (bạn có thể cập nhật lại trước giờ khóa sổ)', 'check') : el('div', { style: { fontSize: '12.5px', color: 'var(--ink-secondary)' } }, 'Bắt đầu từ 0 điểm — hãy phân bổ đúng 100 điểm cho các đội cùng cụm bên dưới.'),
          ...peers.map(t => el('div', { className: 'ballot-row' }, [
            el('div', { style: { flex: '1', minWidth: '0' } }, [
              el('div', { style: { display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' } }, [
                el('strong', { style: { fontSize: '13.5px' } }, t.name),
                el('span', { style: { fontSize: '11.5px', color: 'var(--ink-muted)' } }, t.slot)
              ]),
              el('div', { style: { fontSize: '12px', color: 'var(--ink-secondary)', marginTop: '2px' } }, t.productTagline || 'Sản phẩm dự thi cùng cụm'),
              (t.slideUrl || t.videoUrl) ? el('div', { style: { display: 'flex', gap: '8px', marginTop: '4px' } }, [
                t.slideUrl ? el('a', { href: t.slideUrl, target: '_blank', rel: 'noopener noreferrer', style: { fontSize: '11.5px', color: 'var(--accent)', fontWeight: '600' } }, 'Xem Slide') : null,
                t.videoUrl ? el('a', { href: t.videoUrl, target: '_blank', rel: 'noopener noreferrer', style: { fontSize: '11.5px', color: 'var(--accent)', fontWeight: '600' } }, 'Xem Video') : null
              ]) : null
            ]),
            el('div', { className: 'stepper-controls' }, [
              el('button', { type: 'button', className: 'step-btn', disabled: (alloc[t.key] || 0) <= 0, 'aria-label': 'Giảm 5 điểm cho ' + t.name, onClick: () => { alloc[t.key] = Math.max(0, (alloc[t.key] || 0) - 5); persistBallot(); renderApp(); } }, '−5'),
              el('input', {
                type: 'number', min: 0, max: 100, className: 'input mono',
                'aria-label': 'Số điểm cho ' + t.name,
                style: { width: '62px', padding: '6px', textAlign: 'center', fontSize: '14px', fontWeight: '700' },
                value: alloc[t.key] || 0,
                onChange: e => { alloc[t.key] = Math.max(0, Math.min(100, parseInt(e.target.value, 10) || 0)); persistBallot(); renderApp(); }
              }),
              el('button', { type: 'button', className: 'step-btn', 'aria-label': 'Tăng 5 điểm cho ' + t.name, onClick: () => { alloc[t.key] = Math.min(100, (alloc[t.key] || 0) + 5); persistBallot(); renderApp(); } }, '+5'),
              rem > 0 ? el('button', { type: 'button', className: 'btn btn-sm', title: 'Cộng toàn bộ số điểm còn lại (' + rem + ') cho đội này', onClick: () => { alloc[t.key] = Math.min(100, (alloc[t.key] || 0) + rem); persistBallot(); renderApp(); } }, '+' + rem) : null
            ])
          ])),
          selfTeam ? el('div', { className: 'ballot-row is-self', style: { padding: '8px 12px' } }, [
            el('span', { style: { fontSize: '12.5px', color: 'var(--ink-muted)' } }, selfTeam.name),
            badge('neutral', '0 điểm · Khóa đội nhà', 'lock')
          ]) : null,
          // Sticky bottom progress bar
          el('div', { className: 'sticky-bottom-bar', style: { flexDirection: 'column', alignItems: 'stretch', gap: '8px' } }, [
            el('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', fontWeight: '600' } }, [
              el('span', null, 'Đã chia: ' + sum + ' / 100 điểm'),
              el('span', { style: { color: rem === 0 ? 'var(--sem-success)' : rem < 0 ? 'var(--sem-danger)' : 'var(--sem-warn)' } },
                rem === 0 ? 'Đủ 100 điểm · Sẵn sàng nộp' : rem > 0 ? ('Còn lại: ' + rem + ' điểm') : ('Vượt quá ' + Math.abs(rem) + ' điểm')
              )
            ]),
            el('div', { className: 'meter', style: { height: '7px' } }, el('div', { className: 'meter-fill' + (rem < 0 ? ' danger' : rem === 0 ? ' success' : ''), style: { width: Math.min(100, sum) + '%' } })),
            el('button', {
              type: 'button', className: 'btn btn-primary', style: { width: '100%' }, disabled: rem !== 0,
              onClick: confirmSubmitBallot
            }, rem === 0 ? 'Nộp phiếu Quỹ 100 điểm' : (rem > 0 ? 'Cần chia thêm ' + rem + ' điểm nữa' : 'Cần giảm ' + Math.abs(rem) + ' điểm'))
          ])
        ])
      ]))
    ]);
  }

  /* ---------- SCREEN: JUDGE DESK (BG-01..17 — BLANK DEFAULT, RUBRIC, FEEDBACK, CALIBRATION TABLE) ---------- */
  function renderJudgeDesk() {
    const jData = STATE.cache.judge;
    if (!jData || !jData.finalists.length) return el('div', { className: 'page-wrap' }, 'Đang tải bàn chấm thi...');
    const finIdx = Math.max(0, jData.finalists.findIndex(f => f.name === STATE.judgeSelectedTeam));
    const fin = jData.finalists[finIdx] || jData.finalists[0];
    const sc = fin.score;
    const isLocked = Boolean(jData.finalsLocked);
    const judgeDraftKey = 'hackos_judge_' + jData.roomCode + '_' + fin.name;
    if (!sc._restoredLocal && !sc.saved && !isLocked) {
      sc._restoredLocal = true;
      try {
        const localSc = JSON.parse(localStorage.getItem(judgeDraftKey) || 'null');
        if (localSc && typeof localSc === 'object') Object.assign(sc, localSc);
      } catch { /* ignore */ }
    }
    const persistJudgeDraft = () => {
      if (isLocked) return;
      try {
        localStorage.setItem(judgeDraftKey, JSON.stringify({
          pain: sc.pain, ai: sc.ai, eval: sc.eval, pitch: sc.pitch,
          strengths: sc.strengths || '', improvements: sc.improvements || '', privateNote: sc.privateNote || ''
        }));
      } catch { /* ignore */ }
    };

    const isComplete = () => sc.pain !== null && sc.ai !== null && sc.eval !== null && sc.pitch !== null;
    const calcTotal = () => isComplete() ? (Number(sc.pain) + Number(sc.ai) + Number(sc.eval) + Number(sc.pitch)) : null;

    const savedBadgeWrap = el('span');
    const totalEl = el('span', { className: 'mono', style: { fontSize: '22px', fontWeight: '700', color: 'var(--accent)' } }, '— / 100');

    async function saveScore(andNext) {
      if (!isComplete()) {
        showToast('Vui lòng nhập điểm cho cả 4 tiêu chí trước khi lưu.', true);
        return;
      }
      try {
        const tot = calcTotal();
        await api('POST', '/api/judge/scores', {
          roomCode: jData.roomCode,
          teamName: fin.name,
          pain: sc.pain, ai: sc.ai, eval: sc.eval, pitch: sc.pitch,
          strengths: sc.strengths || '', improvements: sc.improvements || '', privateNote: sc.privateNote || ''
        });
        sc.saved = true;
        try { localStorage.removeItem(judgeDraftKey); } catch { /* ignore */ }
        showToast('Đã lưu phiếu chấm ' + tot + '/100 cho đội ' + fin.name + '!');
        if (andNext && finIdx + 1 < jData.finalists.length) {
          STATE.judgeSelectedTeam = jData.finalists[finIdx + 1].name;
          renderApp();
        } else {
          syncJudgeDisplays();
          renderApp();
        }
      } catch (err) { showToast(err.message, true); }
    }

    const saveBtn = el('button', { type: 'button', className: 'btn', disabled: isLocked, onClick: () => saveScore(false) }, 'Lưu phiếu');
    const saveNextBtn = finIdx + 1 < jData.finalists.length
      ? el('button', { type: 'button', className: 'btn btn-primary', disabled: isLocked, onClick: () => saveScore(true) }, ['Lưu & sang đội tiếp', icon('arrowRight', 13)])
      : el('button', { type: 'button', className: 'btn btn-primary', disabled: isLocked, onClick: () => saveScore(false) }, 'Lưu phiếu điểm cuối');

    function syncJudgeDisplays() {
      const tot = calcTotal();
      totalEl.textContent = tot === null ? '— / 100' : (tot + ' / 100');
      saveBtn.disabled = isLocked || tot === null;
      saveNextBtn.disabled = isLocked || tot === null;
      savedBadgeWrap.textContent = '';
      savedBadgeWrap.appendChild(badge(sc.saved ? 'success' : tot === null ? 'neutral' : 'warn', sc.saved ? 'Đã lưu' : tot === null ? 'Chưa chấm' : 'Chưa lưu', sc.saved ? 'check' : null));
    }
    syncJudgeDisplays();

    const criteria = [
      ['pain', '1. Bài toán & Bằng chứng người dùng', 25, '0–10: Mơ hồ · 11–18: Có nhu cầu rõ · 19–25: Có khảo sát & phỏng vấn thực tế thuyết phục'],
      ['ai', '2. Chạy AI thật & Xử lý tình huống khó', 30, '0–12: Mô phỏng / lỗi · 13–22: Chạy thật ổn định · 23–30: Xử lý tốt ca khó & độ trễ thấp'],
      ['eval', '3. Kiểm thử Lượt 1 → 2 & Chi phí', 25, '0–10: Thiếu đo lường · 11–18: Có bảng so sánh · 19–25: Cải thiện định lượng rõ & tính chi phí chuẩn'],
      ['pitch', '4. Thuyết trình & Hỏi đáp', 20, '0–8: Lan man · 9–14: Đúng giờ, rõ ý · 15–20: Trả lời sắc bén, minh bạch giới hạn sản phẩm']
    ];

    const wt = jData.warroomTimer;

    return el('div', { className: 'page-wrap' + (STATE.judgeDarkMode ? ' judge-dark-wrap' : '') }, [
      el('div', { className: 'page-header' }, [
        el('div', null, [
          el('h1', { className: 'page-title' }, 'Bàn Chấm Chung kết · Phòng ' + jData.roomCode),
          el('p', { className: 'page-desc' }, 'Mỗi đội bắt đầu từ phiếu trống để đảm bảo chấm độc lập. Ghi nhận xét ngắn gọn để gửi lại học viên sau cuộc thi.')
        ]),
        el('div', { className: 'header-actions' }, [
          el('button', {
            type: 'button', className: 'btn btn-sm', 'aria-pressed': String(Boolean(STATE.judgeDarkMode)),
            onClick: () => { STATE.judgeDarkMode = !STATE.judgeDarkMode; renderApp(); }
          }, STATE.judgeDarkMode ? 'Chế độ sáng' : 'Chế độ phòng tối'),
          wt ? badge(wt.running ? 'teal' : 'neutral', 'Đồng hồ phòng: Chặng ' + wt.stage + ' · ' + formatClock(wt.seconds), 'clock') : null,
          el('div', { className: 'segmented' }, jData.finalists.map(f => {
            const ft = (f.score.pain !== null && f.score.ai !== null && f.score.eval !== null && f.score.pitch !== null)
              ? (f.score.pain + f.score.ai + f.score.eval + f.score.pitch) : null;
            return el('button', {
              type: 'button', className: 'seg-btn', 'aria-pressed': String(fin.name === f.name),
              onClick: () => { STATE.judgeSelectedTeam = f.name; renderApp(); }
            }, f.name + (f.score.saved && ft !== null ? (' (' + ft + ')') : ''));
          }))
        ])
      ]),

      isLocked ? el('div', { className: 'alert alert-warn' }, [icon('lock', 16), el('div', null, 'Kết quả Chung kết Phòng ' + jData.roomCode + ' đã được Ban Tổ Chức chốt khóa — phiếu chấm đang ở chế độ chỉ xem.')]) : null,

      el('div', { className: 'split-1-1' }, [
        // Left column: Tabbed media & team summary (BG-15)
        el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
          el('article', { className: 'card' }, [
            el('div', { className: 'card-header' }, [
              el('div', null, [
                el('h2', { className: 'card-title' }, fin.name + ' · ' + fin.track),
                el('p', { className: 'card-subtitle' }, fin.product)
              ]),
              el('div', { className: 'segmented', role: 'group', 'aria-label': 'Chọn tài liệu xem trước' }, [
                ['slide', 'Slide'], ['video', 'Video'], ['info', 'Thông tin']
              ].map(([k, lbl]) => el('button', { type: 'button', className: 'seg-btn', 'aria-pressed': String(STATE.judgeMediaTab === k), onClick: () => { STATE.judgeMediaTab = k; renderApp(); } }, lbl)))
            ]),
            el('div', { className: 'card-body' }, [
              STATE.judgeMediaTab === 'slide' ? renderPreviewBox('Slide trình chiếu · ' + fin.name, fin.slideUrl)
                : STATE.judgeMediaTab === 'video' ? renderPreviewBox('Video dự phòng · ' + fin.name, fin.videoUrl)
                : el('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' } }, [
                    el('div', null, [el('strong', null, 'Bài toán đội giải quyết: '), el('div', { style: { color: 'var(--ink-secondary)', marginTop: '2px' } }, fin.problem || fin.product)]),
                    el('div', null, [el('strong', null, 'Đánh giá Lượt 1 → 2 & Chi phí: '), el('div', { style: { color: 'var(--accent)', fontWeight: '500', marginTop: '2px' } }, fin.evalSummary)]),
                    fin.members && fin.members.length ? el('div', null, [el('strong', null, 'Thành viên: '), fin.members.join(', ')]) : null,
                    fin.repoUrl ? el('a', { href: fin.repoUrl, target: '_blank', rel: 'noopener noreferrer', className: 'btn btn-sm', style: { alignSelf: 'flex-start' } }, [icon('ext', 13), 'Mở kho mã nguồn GitHub']) : null
                  ])
            ])
          ]),
          // BG-08: Self-calibration comparison table across all finalists
          el('article', { className: 'card' }, [
            el('div', { className: 'card-header' }, [el('h2', { className: 'card-title' }, 'Bảng đối chiếu nhanh các đội trong phòng')]),
            el('div', { className: 'table-wrap' }, el('table', { className: 'data-table' }, [
              el('thead', null, el('tr', null, [el('th', null, 'Đội thi'), el('th', { className: 'num' }, 'TC1'), el('th', { className: 'num' }, 'TC2'), el('th', { className: 'num' }, 'TC3'), el('th', { className: 'num' }, 'TC4'), el('th', { className: 'num' }, 'Tổng'), el('th', null, 'Lưu')])),
              el('tbody', null, jData.finalists.map(f => {
                const fs = f.score;
                const ft = (fs.pain !== null && fs.ai !== null && fs.eval !== null && fs.pitch !== null) ? (fs.pain + fs.ai + fs.eval + fs.pitch) : null;
                return el('tr', { className: 'row-clickable' + (f.name === fin.name ? ' row-flagged' : ''), onClick: () => { STATE.judgeSelectedTeam = f.name; renderApp(); } }, [
                  el('td', { style: { fontWeight: '600' } }, f.name),
                  el('td', { className: 'num mono' }, fs.pain === null ? '—' : String(fs.pain)),
                  el('td', { className: 'num mono' }, fs.ai === null ? '—' : String(fs.ai)),
                  el('td', { className: 'num mono' }, fs.eval === null ? '—' : String(fs.eval)),
                  el('td', { className: 'num mono' }, fs.pitch === null ? '—' : String(fs.pitch)),
                  el('td', { className: 'num mono', style: { fontWeight: '700', color: 'var(--accent)' } }, ft === null ? '—' : String(ft)),
                  el('td', null, badge(fs.saved ? 'success' : 'neutral', fs.saved ? 'Đã lưu' : 'Chưa'))
                ]);
              }))
            ]))
          ])
        ]),

        // Right column: Blank-start Rubric + Synced Number/Slider + Feedback
        el('article', { className: 'card' }, [
          el('div', { className: 'card-header' }, [
            el('div', { style: { display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-start' } }, [
              el('h2', { className: 'card-title' }, 'Phiếu chấm 4 tiêu chí · ' + fin.name),
              savedBadgeWrap
            ]),
            totalEl
          ]),
          el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '14px' } }, [
            ...criteria.map(([k, l, m, rubricDesc]) => {
              const numInput = el('input', {
                type: 'number', min: 0, max: m, disabled: isLocked,
                className: 'input mono', 'aria-label': 'Điểm số ' + l,
                placeholder: '—',
                style: { width: '64px', padding: '5px 6px', textAlign: 'center', fontWeight: '700' },
                value: sc[k] === null ? '' : String(sc[k])
              });
              const rangeInput = el('input', {
                id: 'judge-rng-' + k, type: 'range', min: 0, max: m, disabled: isLocked,
                value: sc[k] === null ? 0 : sc[k]
              });
              function applyVal(next) {
                const clamped = Math.max(0, Math.min(m, Number(next)));
                sc[k] = clamped;
                sc.saved = false;
                numInput.value = String(clamped);
                rangeInput.value = String(clamped);
                persistJudgeDraft();
                syncJudgeDisplays();
              }
              rangeInput.addEventListener('input', e => applyVal(e.target.value));
              numInput.addEventListener('input', e => {
                if (e.target.value === '') { sc[k] = null; sc.saved = false; persistJudgeDraft(); syncJudgeDisplays(); return; }
                applyVal(parseInt(e.target.value, 10) || 0);
              });

              return el('div', { className: 'field', style: { paddingBottom: '10px', borderBottom: '1px solid var(--border-subtle)' } }, [
                el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } }, [
                  el('label', { for: 'judge-rng-' + k, style: { margin: 0 } }, l + ' (tối đa ' + m + ')'),
                  el('div', { style: { display: 'flex', alignItems: 'center', gap: '4px' } }, [
                    el('button', { type: 'button', className: 'btn btn-sm', disabled: isLocked, 'aria-label': 'Giảm 1 điểm', onClick: () => applyVal((sc[k] === null ? 0 : sc[k]) - 1) }, '−1'),
                    numInput,
                    el('button', { type: 'button', className: 'btn btn-sm', disabled: isLocked, 'aria-label': 'Tăng 1 điểm', onClick: () => applyVal((sc[k] === null ? 0 : sc[k]) + 1) }, '+1')
                  ])
                ]),
                el('div', { style: { fontSize: '11.5px', color: 'var(--ink-muted)' } }, rubricDesc),
                rangeInput
              ]);
            }),
            el('div', { className: 'form-grid' }, [
              el('div', { className: 'field' }, [
                el('label', { for: 'judge-str' }, 'Điểm mạnh nổi bật'),
                el('textarea', { id: 'judge-str', className: 'textarea', rows: 2, disabled: isLocked, placeholder: 'Ví dụ: Demo mượt, dữ liệu kiểm thử trung thực...', value: sc.strengths || '', onInput: e => { sc.strengths = e.target.value; sc.saved = false; persistJudgeDraft(); } })
              ]),
              el('div', { className: 'field' }, [
                el('label', { for: 'judge-imp' }, 'Góp ý cần cải thiện'),
                el('textarea', { id: 'judge-imp', className: 'textarea', rows: 2, disabled: isLocked, placeholder: 'Ví dụ: Cần tối ưu thời gian phản hồi...', value: sc.improvements || '', onInput: e => { sc.improvements = e.target.value; sc.saved = false; persistJudgeDraft(); } })
              ])
            ]),
            el('div', { className: 'field' }, [
              el('label', { for: 'judge-priv' }, 'Ghi chú riêng của Ban Giám Khảo (không gửi học viên)'),
              el('input', { id: 'judge-priv', className: 'input', disabled: isLocked, placeholder: 'Ghi chú đối chiếu nội bộ...', value: sc.privateNote || '', onInput: e => { sc.privateNote = e.target.value; sc.saved = false; persistJudgeDraft(); } })
            ]),
            el('div', { style: { display: 'flex', justifyContent: 'flex-end', gap: '8px', flexWrap: 'wrap' } }, [saveBtn, saveNextBtn])
          ])
        ])
      ])
    ]);
  }

  /* ---------- SCREEN: ROOM LEAD WARROOM (DH-01..17 — 3-COL QUEUE + SYNCED OVERTIME TIMER + REAL TIE + INCIDENTS) ---------- */
  function renderRoomLeadWarroom() {
    const ph = TIMER_PHASES[STATE.timerPhaseIdx] || TIMER_PHASES[1];
    const wr = STATE.cache.warroom || { roomCode: userRoomCode(), tieMode: 'wildcard', queue: [], incidents: [], tiedTeams: [], judgeProgress: [], ballotProgress: { submitted: 0, total: 0 } };
    const rc = wr.roomCode || userRoomCode();
    const timerCls = STATE.timerSec <= 0 ? ' danger' : STATE.timerSec <= 30 ? ' danger' : STATE.timerSec <= 60 ? ' warn' : '';
    const queue = wr.queue || [];
    if (!STATE.warroomTieDraft) STATE.warroomTieDraft = wr.tieMode || 'wildcard';

    async function syncTimer(stageIdx, secs, running) {
      STATE.timerPhaseIdx = stageIdx;
      STATE.timerSec = secs;
      STATE.timerRunning = running;
      renderApp();
      try {
        await api('PATCH', '/api/warroom', { roomCode: rc, timerStage: stageIdx + 1, timerSeconds: secs, timerRunning: running });
      } catch { /* non-blocking timer sync */ }
    }

    async function reorderQueue(idx, delta) {
      const target = idx + delta;
      if (target < 0 || target >= queue.length) return;
      const nextQueue = [...queue];
      const tmp = nextQueue[idx];
      nextQueue[idx] = nextQueue[target];
      nextQueue[target] = tmp;
      try {
        await api('PATCH', '/api/warroom', { roomCode: rc, queue: nextQueue });
        await loadPageData(); renderApp();
      } catch (err) { showToast(err.message, true); }
    }

    async function advanceQueue() {
      if (!queue.length) return;
      const curIdx = queue.findIndex(q => q.status === 'presenting');
      const nextQueue = queue.map((item, idx) => {
        if (idx === curIdx) return { ...item, status: 'done' };
        if (idx === curIdx + 1 || (curIdx === -1 && idx === 0)) return { ...item, status: 'presenting' };
        if (idx === curIdx + 2 || (curIdx === -1 && idx === 1)) return { ...item, status: 'next' };
        return item;
      });
      try {
        await api('PATCH', '/api/warroom', { roomCode: rc, queue: nextQueue, timerStage: 1, timerSeconds: TIMER_PHASES[0].dur, timerRunning: false });
        STATE.timerPhaseIdx = 0; STATE.timerSec = TIMER_PHASES[0].dur; STATE.timerRunning = false;
        showToast('Đã chuyển sang đội trình bày tiếp theo & đặt lại đồng hồ Chặng 1!');
        await loadPageData(); renderApp();
      } catch (err) { showToast(err.message, true); }
    }

    const timerCard = el('article', { className: 'card', id: 'warroom-timer-card' }, [
      el('div', { className: 'card-header' }, [
        el('div', null, [
          el('h2', { className: 'card-title' }, 'Đồng hồ 3 chặng'),
          el('p', { className: 'card-subtitle' }, 'Phím Space: Bắt đầu / Tạm dừng · Tự chạy giờ quá hạn (+MM:SS)')
        ]),
        el('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } }, [
          el('button', {
            type: 'button', className: 'btn btn-sm', 'aria-pressed': String(Boolean(STATE.warroomChime)),
            onClick: () => { STATE.warroomChime = !STATE.warroomChime; showToast(STATE.warroomChime ? 'Đã bật chuông báo hết giờ (00:00).' : 'Đã tắt chuông báo hết giờ.'); renderApp(); }
          }, STATE.warroomChime ? 'Chuông: Bật' : 'Chuông: Tắt'),
          el('button', {
            type: 'button', className: 'btn btn-sm',
            onClick: () => { if (timerCard.requestFullscreen) timerCard.requestFullscreen().catch(() => {}); }
          }, [icon('tv', 13), 'Phóng to'])
        ])
      ]),
      el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
        el('div', { className: 'segmented', style: { width: '100%' } }, TIMER_PHASES.map((_, i) =>
          el('button', { type: 'button', className: 'seg-btn', style: { flex: '1' }, 'aria-pressed': String(STATE.timerPhaseIdx === i), onClick: () => syncTimer(i, TIMER_PHASES[i].dur, false) }, 'Chặng ' + (i + 1))
        )),
        el('div', { style: { fontSize: '12.5px', fontWeight: '600', color: 'var(--accent)' } }, ph.label),
        el('div', { className: 'timer-digits tabular' + timerCls, id: 'rl-clock', style: { textAlign: 'center', padding: '10px 0' } }, formatClock(STATE.timerSec)),
        STATE.timerSec < 0 ? badge('danger', 'ĐANG QUÁ GIỜ TRÌNH BÀY', 'warn') : null,
        el('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center' } }, [
          el('button', { type: 'button', className: 'btn btn-primary', onClick: () => syncTimer(STATE.timerPhaseIdx, STATE.timerSec, !STATE.timerRunning) }, STATE.timerRunning ? 'Tạm dừng' : 'Bắt đầu'),
          el('button', { type: 'button', className: 'btn', onClick: () => syncTimer(STATE.timerPhaseIdx, STATE.timerSec - 30, STATE.timerRunning) }, '−30 giây'),
          el('button', { type: 'button', className: 'btn', onClick: () => syncTimer(STATE.timerPhaseIdx, STATE.timerSec + 30, STATE.timerRunning) }, '+30 giây'),
          el('button', { type: 'button', className: 'btn', onClick: () => syncTimer(STATE.timerPhaseIdx, ph.dur, false) }, 'Đặt lại')
        ])
      ])
    ]);

    return el('div', { className: 'page-wrap' }, [
      el('div', { className: 'page-header' }, [
        el('div', null, [
          el('h1', { className: 'page-title' }, 'Điều hành Ngày thi · Phòng ' + rc),
          el('p', { className: 'page-desc' }, 'Quản lý hàng đợi trình bày, đồng hồ bấm giờ đồng bộ, xử lý hòa điểm và nhật ký sự cố trực tiếp.')
        ]),
        el('div', { className: 'header-actions' }, [
          badge(wr.finalsLocked ? 'success' : 'teal', wr.finalsLocked ? 'Đã chốt điểm Vòng 2' : 'Đang diễn ra Chung kết Phòng', wr.finalsLocked ? 'lock' : 'clock'),
          el('button', { type: 'button', className: 'btn btn-sm', onClick: () => goToPage('rl-stage') }, [icon('tv', 14), 'Mở Màn chiếu'])
        ])
      ]),

      el('div', { className: 'warroom-grid' }, [
        // Col 1: Presentation Queue (DH-01)
        el('article', { className: 'card' }, [
          el('div', { className: 'card-header' }, [
            el('h2', { className: 'card-title' }, 'Hàng đợi trình bày'),
            el('button', { type: 'button', className: 'btn btn-sm btn-primary', onClick: advanceQueue }, ['Đội tiếp theo', icon('arrowRight', 12)])
          ]),
          el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '8px' } },
            queue.length ? queue.map((q, i) => el('div', {
              className: 'card-subtle',
              style: {
                padding: '9px 11px',
                borderColor: q.status === 'presenting' ? 'var(--accent)' : undefined,
                background: q.status === 'presenting' ? 'var(--accent-tint)' : undefined
              }
            }, [
              el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' } }, [
                el('strong', { style: { fontSize: '13px' } }, '#' + (i + 1) + ' ' + q.teamName),
                el('div', { style: { display: 'flex', alignItems: 'center', gap: '4px' } }, [
                  i > 0 ? el('button', { type: 'button', className: 'btn btn-sm', style: { padding: '2px 6px' }, 'aria-label': 'Đưa lên trước', onClick: () => reorderQueue(i, -1) }, '↑') : null,
                  i < queue.length - 1 ? el('button', { type: 'button', className: 'btn btn-sm', style: { padding: '2px 6px' }, 'aria-label': 'Đưa xuống sau', onClick: () => reorderQueue(i, 1) }, '↓') : null,
                  badge(q.status === 'presenting' ? 'teal' : q.status === 'done' ? 'success' : q.status === 'next' ? 'warn' : 'neutral',
                    q.status === 'presenting' ? 'Đang trình bày' : q.status === 'done' ? 'Đã xong' : q.status === 'next' ? 'Tiếp theo' : 'Chờ lượt')
                ])
              ]),
              el('div', { style: { fontSize: '11.5px', color: 'var(--ink-muted)', marginTop: '2px' } }, q.zone)
            ])) : [el('div', { style: { fontSize: '12.5px', color: 'var(--ink-muted)' } }, 'Chưa có danh sách trình bày.')]
          )
        ]),

        // Col 2: Synced 3-stage Timer
        timerCard,

        // Col 3: Tie Breaker + Grading/Ballot Progress + Incident Logger
        el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
          el('article', { className: 'card' }, [
            el('div', { className: 'card-header' }, [
              el('h2', { className: 'card-title' }, 'Xử lý Hòa điểm Vòng Cụm'),
              wr.tieAppliedAt ? badge('success', 'Đã áp dụng · ' + wr.tieAppliedAt, 'check') : null
            ]),
            el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '8px' } }, [
              (wr.tiedTeams && wr.tiedTeams.length) ? el('div', { className: 'alert alert-warn', style: { padding: '8px 10px', fontSize: '12px' } }, [
                icon('warn', 14),
                el('div', null, wr.tiedTeams[0].zone + ': ' + wr.tiedTeams[0].teams.join(' — ') + ' đồng ' + wr.tiedTeams[0].score + ' điểm.')
              ]) : el('div', { style: { fontSize: '12px', color: 'var(--ink-muted)' } }, 'Chưa phát sinh ca hòa điểm mới tại Phòng ' + rc + '.'),
              ...[['wildcard', 'Mở suất đặc cách: Cả 2 đội lên Chung kết Phòng'],
                  ['pick_eval', 'Chọn đội có điểm kiểm thử (Lượt 2) cao hơn'],
                  ['pick_qa', 'Hỏi đáp phụ trực tiếp 2 phút tại phòng']
              ].map(([v, l]) => el('label', { style: { display: 'flex', gap: '8px', fontSize: '12.5px', cursor: 'pointer' } }, [
                el('input', { type: 'radio', name: 'tie', checked: STATE.warroomTieDraft === v, onChange: () => { STATE.warroomTieDraft = v; } }), l
              ])),
              el('button', {
                type: 'button', className: 'btn btn-sm btn-primary', style: { alignSelf: 'flex-end' },
                onClick: async () => {
                  try {
                    const next = await api('PATCH', '/api/warroom', { roomCode: rc, tieMode: STATE.warroomTieDraft, applyTie: true });
                    STATE.cache.warroom = { ...wr, ...next };
                    showToast('Đã áp dụng & lưu quyết định hòa điểm Phòng ' + rc + '!');
                    renderApp();
                  } catch (err) { showToast(err.message, true); }
                }
              }, 'Áp dụng phương án')
            ])
          ]),

          el('article', { className: 'card' }, [
            el('div', { className: 'card-header' }, [el('h2', { className: 'card-title' }, 'Tiến độ Chấm & Phiếu Phòng ' + rc)]),
            el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px' } }, [
              el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } }, [
                el('span', null, 'Phiếu Vòng Cụm (Quỹ 100đ):'),
                el('strong', { className: 'mono' }, (wr.ballotProgress ? wr.ballotProgress.submitted : 0) + ' / ' + (wr.ballotProgress ? wr.ballotProgress.total : 0) + ' đội')
              ]),
              ...(wr.judgeProgress || []).map(jp => el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } }, [
                el('span', null, 'Giảng viên ' + jp.name + ':'),
                badge(jp.scored >= jp.total ? 'success' : 'warn', jp.scored + ' / ' + jp.total + ' đội')
              ]))
            ])
          ])
        ])
      ]),

      // Incident Logger (DH-17)
      el('article', { className: 'card' }, [
        el('div', { className: 'card-header' }, [
          el('h2', { className: 'card-title' }, 'Nhật ký Sự cố Phòng ' + rc),
          badge('neutral', (wr.incidents || []).length + ' ghi nhận')
        ]),
        el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '10px' } }, [
          el('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } }, [
            el('select', { className: 'select', 'aria-label': 'Mức độ sự cố', style: { width: 'auto' }, value: STATE.warroomIncidentSev, onChange: e => { STATE.warroomIncidentSev = e.target.value; } },
              ['Thấp', 'Trung bình', 'Cao'].map(s => el('option', { value: s, selected: s === STATE.warroomIncidentSev }, 'Mức: ' + s))),
            el('input', { className: 'input', style: { flex: '1', minWidth: '220px' }, 'aria-label': 'Mô tả sự cố', placeholder: 'Ghi nhanh sự cố (mất mạng, lỗi HDMI, đội thiếu người...)...', value: STATE.warroomIncidentDraft, onInput: e => { STATE.warroomIncidentDraft = e.target.value; } }),
            el('button', {
              type: 'button', className: 'btn btn-primary btn-sm',
              onClick: async () => {
                if (!STATE.warroomIncidentDraft.trim()) { showToast('Vui lòng nhập mô tả sự cố.', true); return; }
                try {
                  await api('POST', '/api/warroom/incidents', { roomCode: rc, severity: STATE.warroomIncidentSev, note: STATE.warroomIncidentDraft.trim() });
                  STATE.warroomIncidentDraft = '';
                  showToast('Đã ghi nhận sự cố vào nhật ký phòng!');
                  await loadPageData(); renderApp();
                } catch (err) { showToast(err.message, true); }
              }
            }, 'Ghi nhật ký')
          ]),
          ...(wr.incidents || []).map(inc => {
            const isRes = inc.status === 'Đã xử lý' || inc.resolved;
            return el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', padding: '7px 10px', borderRadius: 'var(--r-control)', background: 'var(--bg-canvas)', fontSize: '12.5px', opacity: isRes ? '0.72' : '1' } }, [
              el('div', { style: { display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' } }, [
                badge(isRes ? 'success' : (inc.severity === 'Cao' ? 'danger' : inc.severity === 'Trung bình' ? 'warn' : 'neutral'), isRes ? 'Đã xử lý' : inc.severity),
                el('span', { style: isRes ? { textDecoration: 'line-through' } : null }, inc.note)
              ]),
              el('div', { style: { display: 'flex', gap: '8px', alignItems: 'center' } }, [
                el('span', { className: 'mono', style: { fontSize: '11.5px', color: 'var(--ink-muted)' } }, inc.time + ((inc.reporter || inc.actor) ? (' · ' + (inc.reporter || inc.actor)) : '')),
                inc.id ? el('button', {
                  type: 'button', className: 'btn btn-sm',
                  onClick: async () => {
                    try {
                      await api('PATCH', '/api/warroom/incidents/' + encodeURIComponent(inc.id), { status: isRes ? 'Đang xử lý' : 'Đã xử lý' });
                      await loadPageData(); renderApp();
                    } catch (err) { showToast(err.message, true); }
                  }
                }, isRes ? 'Mở lại' : 'Đã xử lý') : null
              ])
            ]);
          })
        ])
      ])
    ]);
  }

  /* ---------- SCREEN: STAGE PROJECTION (MC-01..10 — CLEAN PUBLIC DATA, FULLSCREEN CONTROLS HIDDEN, STANDBY MODE) ---------- */
  function renderStageProjection() {
    const wr = STATE.cache.warroom || { roomCode: userRoomCode(), stageRevealed: 0, winners: [], finalsLocked: false };
    const rc = wr.roomCode || userRoomCode();
    const winners = (wr.winners && wr.winners.length) ? wr.winners : [
      { rank: 1, title: 'Giải Nhất Phòng ' + rc, team: 'Đội dẫn đầu Phòng ' + rc, product: 'Sản phẩm xuất sắc Chung kết Phòng', members: [] },
      { rank: 2, title: 'Giải Nhì Phòng ' + rc, team: 'Đội hạng Nhì Phòng ' + rc, product: 'Sản phẩm ấn tượng Chung kết Phòng', members: [] },
      { rank: 3, title: 'Giải Ba Phòng ' + rc, team: 'Đội hạng Ba Phòng ' + rc, product: 'Sản phẩm tiêu biểu Chung kết Phòng', members: [] }
    ];
    const rev = wr.stageRevealed;
    const isVis = r => rev === 0 ? false : rev === 1 ? r === 3 : rev === 2 ? r >= 2 : true;

    async function setReveal(val) {
      if (val > 0 && !wr.finalsLocked && !STATE._stageUnlockedAck) {
        openConfirmDialog({
          title: 'Bảng điểm Phòng ' + rc + ' chưa chốt khóa!',
          message: 'Kết quả Vòng 2 của Phòng ' + rc + ' chưa được Ban Tổ Chức chốt khóa chính thức. Bạn có chắc muốn hé lộ thử trên màn chiếu?',
          confirmLabel: 'Vẫn hé lộ', danger: true,
          onConfirm: async () => {
            STATE._stageUnlockedAck = true;
            try {
              const next = await api('PATCH', '/api/warroom', { roomCode: rc, stageRevealed: val });
              STATE.cache.warroom = { ...wr, ...next };
              renderApp();
            } catch (err) { showToast(err.message, true); }
          }
        });
        return;
      }
      try {
        const next = await api('PATCH', '/api/warroom', { roomCode: rc, stageRevealed: val });
        STATE.cache.warroom = { ...wr, ...next };
        renderApp();
      } catch (err) { showToast(err.message, true); }
    }

    const stageEl = el('div', { className: 'stage-canvas', id: 'stage-canvas' }, [
      el('div', { className: 'stage-top' }, [
        el('span', { className: 'stage-tag' }, STATE.stageStandby ? ('HACKATHON KHÓA 5 · PHÒNG ' + rc) : ('VINH DANH TRAO GIẢI · PHÒNG ' + rc)),
        el('span', { style: { color: '#94A3B8', fontSize: '13px' } }, STATE.stageStandby ? 'Màn chờ giữa giờ · Chúc các đội hoàn thành xuất sắc' : 'Trình tự công bố: Giải Ba → Giải Nhì → Giải Nhất')
      ]),
      STATE.stageStandby
        ? el('div', { style: { textAlign: 'center', padding: '48px 16px', display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center' } }, [
            el('div', { style: { fontFamily: 'var(--font-display)', fontSize: '34px', fontWeight: '700', color: '#F8FAFC' } }, 'Lễ Vinh danh Sắp Bắt Đầu'),
            el('div', { style: { fontSize: '16px', color: '#CBD5E1', maxWidth: '520px' } }, 'Ban Giám Khảo đang hoàn tất kiểm toán phiếu chấm 60/40 cho Phòng ' + rc + '. Mời các đội ổn định vị trí.')
          ])
        : el('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } }, winners.map(w => {
            const vis = isVis(w.rank);
            return el('div', { className: 'podium-item' + (vis ? '' : ' is-hidden') }, [
              el('div', { className: 'podium-rank r' + w.rank }, '#' + w.rank),
              el('div', null, [
                el('div', { style: { fontSize: '12px', color: '#2DD4BF', fontWeight: '600' } }, w.title),
                el('div', { style: { fontFamily: 'var(--font-display)', fontSize: '23px', fontWeight: '700' } }, vis ? w.team : 'Đang giữ bí mật'),
                el('div', { style: { fontSize: '13px', color: '#CBD5E1', marginTop: '2px' } }, vis ? w.product : 'Nhấn mũi tên phải hoặc nút Hé lộ để công bố'),
                vis && w.members && w.members.length ? el('div', { style: { fontSize: '12px', color: '#94A3B8', marginTop: '4px' } }, 'Thành viên: ' + w.members.join(' · ')) : null
              ]),
              el('span', { style: { fontSize: '12px', color: '#94A3B8', fontWeight: '600' } }, vis ? 'ĐÃ CÔNG BỐ' : 'ĐANG ẨN')
            ]);
          })),
      el('div', { className: 'stage-controls', style: { display: 'flex', justifyContent: 'flex-end', gap: '8px', flexWrap: 'wrap' } }, [
        el('button', { type: 'button', className: 'btn btn-sm btn-ghost-dark', onClick: () => { STATE.stageStandby = !STATE.stageStandby; renderApp(); } }, STATE.stageStandby ? 'Về màn trao giải' : 'Màn chờ giữa giờ'),
        el('button', { type: 'button', className: 'btn btn-sm btn-ghost-dark', onClick: () => { if (stageEl.requestFullscreen) stageEl.requestFullscreen().catch(() => {}); } }, [icon('tv', 14), 'Toàn màn hình (tự ẩn nút)']),
        !STATE.stageStandby ? el('button', { type: 'button', className: 'btn btn-sm btn-ghost-dark', onClick: () => setReveal(0) }, 'Ẩn tất cả') : null,
        !STATE.stageStandby ? el('button', { type: 'button', className: 'btn btn-sm btn-primary', onClick: () => setReveal(Math.min(3, rev + 1)) }, rev < 3 ? 'Hé lộ giải tiếp theo (→)' : 'Đã công bố đủ 3 giải') : null
      ])
    ]);

    return el('div', { className: 'page-wrap' }, [
      el('div', { className: 'page-header' }, [el('div', null, [
        el('h1', { className: 'page-title' }, 'Màn chiếu Sân khấu (16:9) · Phòng ' + rc),
        el('p', { className: 'page-desc' }, 'Chỉ hiển thị tên đội, mô tả sản phẩm công khai và thành viên. Khi bật Toàn màn hình, thanh điều khiển tự ẩn — dùng phím mũi tên phải (→) để hé lộ.')
      ])]),
      !wr.finalsLocked ? el('div', { className: 'alert alert-warn' }, [
        icon('warn', 16),
        el('div', null, 'Lưu ý: Bảng điểm Vòng 2 của Phòng ' + rc + ' chưa được Ban Tổ Chức chốt khóa chính thức. Hãy xác nhận lại trước khi chiếu công khai.')
      ]) : null,
      stageEl
    ]);
  }

  /* ---------- SCREEN: ADMIN FINALS AUDIT & REAL EXPORTS (KT-01..09) ---------- */
  function renderAdminFinals() {
    const fa = STATE.cache.finalsAudit;
    if (!fa) return el('div', { className: 'page-wrap' }, 'Đang tải bảng kiểm toán Vòng 2...');
    const fmtScore = n => Number(n || 0).toFixed(2).replace('.', ',');
    const isAdmin = effRoleKey() === 'admin';
    const flagVariant = b => {
      if (b.excluded) return 'danger';
      if (b.flag.includes('Cảnh báo') || b.flag.includes('lệch') || b.flag.includes('Lệch')) return 'warn';
      if (b.flag.includes('hợp lệ') || b.flag.includes('Chuẩn')) return 'success';
      return 'neutral';
    };
    const sum = fa.summary || {};
    const t1Name = sum.team1Name || 'Đội 1';
    const t2Name = sum.team2Name || 'Đội 2';

    return el('div', { className: 'page-wrap' }, [
      el('div', { className: 'page-header' }, [
        el('div', null, [
          el('h1', { className: 'page-title' }, 'Kiểm toán Vòng 2 & Chốt Kết quả Phòng'),
          el('p', { className: 'page-desc' }, 'Rà soát phiếu chấm 60% Giảng viên + 40% Đội bạn từng phòng thi, ghi lý do khi loại phiếu bất thường và khóa kết quả chính thức trước khi vinh danh.')
        ]),
        el('div', { className: 'header-actions' }, [
          el('a', { href: '/api/exports/contributions.csv', className: 'btn', download: 'hackos-k5-dong-gop-khao-sat.csv' }, [icon('download', 14), 'Tải CSV Đóng góp']),
          el('a', { href: '/api/exports/winners-report.json', className: 'btn', download: 'hackos-k5-bao-cao-tong-ket.json' }, [icon('download', 14), 'Xuất Báo cáo (JSON)']),
          isAdmin ? el('button', {
            type: 'button',
            className: 'btn ' + (fa.locked ? '' : 'btn-primary'),
            onClick: () => openConfirmDialog({
              title: fa.locked ? ('Mở khóa bảng điểm Phòng ' + fa.roomCode + '?') : ('Chốt & Khóa kết quả Phòng ' + fa.roomCode + '?'),
              message: fa.locked
                ? 'Mở khóa cho phép Ban Tổ Chức tiếp tục điều chỉnh trạng thái phiếu kiểm toán của phòng này.'
                : ('Sau khi chốt khóa, kết quả dẫn đầu thuộc về đội ' + sum.leader + ' (' + fmtScore(Math.max(sum.team1, sum.team2)) + ' điểm). Giảng viên và kiểm toán viên sẽ không thể thay đổi phiếu của Phòng ' + fa.roomCode + '.'),
              confirmLabel: fa.locked ? 'Mở khóa lại' : 'Chốt & Khóa kết quả',
              danger: !fa.locked,
              onConfirm: async () => {
                try {
                  await api('POST', '/api/finals/audit/lock', { roomCode: fa.roomCode, locked: !fa.locked });
                  showToast(fa.locked ? ('Đã mở khóa bảng điểm Phòng ' + fa.roomCode) : ('Đã chốt & khóa kết quả chính thức Phòng ' + fa.roomCode + '!'));
                  await loadPageData(); renderApp();
                } catch (err) { showToast(err.message, true); }
              }
            })
          }, [icon('lock', 14), fa.locked ? 'Mở khóa phòng ' + fa.roomCode : 'Chốt & Khóa kết quả phòng']) : null
        ])
      ]),

      // Multi-room selector tabs (KT-02)
      (fa.roomsSummary && fa.roomsSummary.length) ? el('div', { className: 'chip-bar', role: 'group', 'aria-label': 'Chọn phòng kiểm toán Vòng 2' }, fa.roomsSummary.map(r =>
        el('button', {
          type: 'button',
          className: 'chip-btn',
          'aria-pressed': String(r.roomCode === fa.roomCode),
          onClick: async () => { STATE.finalsRoomCode = r.roomCode; await loadPageData(); renderApp(); }
        }, [
          'Phòng ' + r.roomCode,
          r.locked ? badge('success', 'Đã chốt', 'lock') : r.warnings ? badge('warn', r.warnings + ' cảnh báo', 'warn') : badge('neutral', r.totalBallots + ' phiếu')
        ])
      )) : null,

      // Result summary cards — each team in its own clear comparison card!
      (() => {
        const rankedTeams = [
          { name: t1Name, total: Number(sum.team1 || 0), judgeAvg: Number(sum.judgeAvg1 || 0), peerAvg: Number(sum.peerAvg1 || 0) },
          { name: t2Name, total: Number(sum.team2 || 0), judgeAvg: Number(sum.judgeAvg2 || 0), peerAvg: Number(sum.peerAvg2 || 0) }
        ].sort((a, b) => b.total - a.total);
        const maxTot = rankedTeams[0].total <= 30 ? 25 : 100;
        const gap = Math.abs(rankedTeams[0].total - (rankedTeams[1] ? rankedTeams[1].total : 0));

        return el('article', { className: 'card' }, [
          el('div', { className: 'card-header' }, [
            el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } }, [
              icon(fa.locked ? 'lock' : 'scale', 16),
              el('h2', { className: 'card-title' }, 'Kết quả tổng hợp 60/40 · Phòng ' + fa.roomCode),
              badge('teal', 'Chênh lệch: ' + fmtScore(gap) + ' điểm')
            ]),
            fa.locked
              ? badge('success', 'Đã chốt khóa bởi ' + (fa.lockedBy || 'Điều phối tổng') + (fa.lockedAt ? ' · ' + fa.lockedAt : ''), 'lock')
              : badge('warn', 'Chưa chốt khóa · Có thể rà soát phiếu')
          ]),
          el('div', {
            className: 'card-body',
            style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }
          }, rankedTeams.map((tm, idx) => {
            const isLead = idx === 0;
            const jPart = tm.judgeAvg * 0.6;
            const pPart = tm.peerAvg * 0.4;
            const pct = Math.min(100, Math.round((tm.total / maxTot) * 100));
            return el('div', {
              className: 'card-subtle',
              style: {
                padding: '12px 14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                borderColor: isLead ? 'var(--accent)' : 'var(--border-subtle)',
                background: isLead ? 'var(--accent-tint)' : 'var(--bg-canvas)'
              }
            }, [
              el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' } }, [
                el('div', { style: { display: 'flex', alignItems: 'center', gap: '6px' } }, [
                  badge(isLead ? 'teal' : 'neutral', isLead ? '#1 Dẫn đầu' : ('#' + (idx + 1))),
                  el('strong', { style: { fontSize: '15px' } }, tm.name)
                ]),
                el('span', { className: 'mono', style: { fontSize: '20px', fontWeight: '700', color: isLead ? 'var(--accent)' : 'var(--ink-primary)' } }, fmtScore(tm.total))
              ]),
              el('div', { className: 'meter', style: { height: '7px' } }, el('div', { className: 'meter-fill' + (isLead ? '' : ' success'), style: { width: pct + '%' } })),
              el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', color: 'var(--ink-secondary)' } }, [
                el('div', null, [
                  el('div', { style: { fontSize: '11px', color: 'var(--ink-muted)' } }, 'Giảng viên (60%)'),
                  el('strong', { className: 'mono' }, fmtScore(tm.judgeAvg)),
                  el('span', { className: 'mono', style: { fontSize: '11px', color: 'var(--ink-muted)' } }, ' → ' + fmtScore(jPart))
                ]),
                el('div', null, [
                  el('div', { style: { fontSize: '11px', color: 'var(--ink-muted)' } }, 'Đội bạn (40%)'),
                  el('strong', { className: 'mono' }, fmtScore(tm.peerAvg)),
                  el('span', { className: 'mono', style: { fontSize: '11px', color: 'var(--ink-muted)' } }, ' → ' + fmtScore(pPart))
                ])
              ])
            ]);
          }))
        ]);
      })(),

      el('article', { className: 'card' }, [
        el('div', { className: 'card-header' }, [
          el('div', null, [
            el('h2', { className: 'card-title' }, 'Chi tiết phiếu chấm Vòng 2 · Phòng ' + fa.roomCode),
            el('p', { className: 'card-subtitle' }, 'Bỏ chọn phiếu có dấu hiệu bất thường sẽ yêu cầu nhập lý do và ghi nhật ký người điều chỉnh.')
          ]),
          badge('neutral', fa.ballots.filter(b => !b.excluded).length + ' / ' + fa.ballots.length + ' phiếu đang tính')
        ]),
        el('div', { className: 'table-wrap' }, el('table', { className: 'data-table' }, [
          el('thead', null, el('tr', null, [
            el('th', null, 'Tính điểm'),
            el('th', null, 'Người chấm'),
            el('th', { className: 'num' }, t1Name),
            el('th', { className: 'num' }, t2Name),
            el('th', null, 'Chẩn đoán & Nhật ký điều chỉnh')
          ])),
          el('tbody', null, (() => {
            const judgeBallots = fa.ballots.filter(b => b.isJudge);
            const peerBallots = fa.ballots.filter(b => !b.isJudge);
            const makeRow = b => el('tr', { className: b.excluded ? 'row-danger' : (flagVariant(b) === 'warn' ? 'row-flagged' : '') }, [
              el('td', null, el('input', {
                type: 'checkbox',
                'aria-label': 'Tính phiếu của ' + b.voter,
                checked: !b.excluded,
                disabled: fa.locked,
                onChange: e => {
                  const wantExclude = !e.target.checked;
                  e.target.checked = !b.excluded;
                  openConfirmDialog({
                    title: wantExclude ? ('Loại phiếu của ' + b.voter + '?') : ('Khôi phục phiếu của ' + b.voter + '?'),
                    message: wantExclude
                      ? 'Điểm tổng 60/40 của Phòng ' + fa.roomCode + ' sẽ tự động tính lại sau khi loại phiếu này.'
                      : 'Khôi phục phiếu này vào phép tính 60/40 của Phòng ' + fa.roomCode + '.',
                    confirmLabel: wantExclude ? 'Loại phiếu này' : 'Khôi phục phiếu',
                    danger: wantExclude,
                    requireReason: true,
                    reasonPlaceholder: wantExclude ? 'Ví dụ: Phiếu chấm lệch thang quá 30 điểm so với nhóm Giảng viên...' : 'Ví dụ: Đã đối chiếu lại biên bản phòng thi...',
                    onConfirm: async reason => {
                      try {
                        await api('PATCH', '/api/finals/audit/' + b.id, { excluded: wantExclude, reason });
                        showToast(wantExclude ? 'Đã loại phiếu & cập nhật điểm phòng ' + fa.roomCode : 'Đã khôi phục phiếu vào bảng điểm!');
                        await loadPageData(); renderApp();
                      } catch (err) { showToast(err.message, true); }
                    }
                  });
                }
              })),
              el('td', null, [
                el('strong', null, b.voter),
                el('div', { style: { fontSize: '12px', color: 'var(--ink-muted)' } }, b.role)
              ]),
              el('td', { className: 'num mono', title: b.ck1 === null ? 'Đội không chấm điểm chính mình' : '' }, b.ck1 === null ? '—' : String(b.ck1)),
              el('td', { className: 'num mono', title: b.ck2 === null ? 'Đội không chấm điểm chính mình' : '' }, b.ck2 === null ? '—' : String(b.ck2)),
              el('td', null, [
                el('div', { style: { display: 'flex', flexDirection: 'column', gap: '3px', alignItems: 'flex-start' } }, [
                  badge(flagVariant(b), b.excluded ? 'Đã loại khỏi tổng điểm' : b.flag),
                  b.reason ? el('span', { style: { fontSize: '11.5px', color: 'var(--ink-secondary)' } }, 'Lý do: ' + b.reason + (b.updatedBy ? ' (' + b.updatedBy + ')' : '')) : null
                ])
              ])
            ]);
            const rowsOut = [];
            if (judgeBallots.length) {
              rowsOut.push(el('tr', { className: 'group-row' }, el('td', { colspan: 5 }, 'Nhóm phiếu Giảng viên · Trọng số 60% (' + judgeBallots.length + ' phiếu)')));
              judgeBallots.forEach(b => rowsOut.push(makeRow(b)));
            }
            if (peerBallots.length) {
              rowsOut.push(el('tr', { className: 'group-row' }, el('td', { colspan: 5 }, 'Nhóm phiếu Chấm chéo Đội bạn · Trọng số 40% (' + peerBallots.length + ' phiếu)')));
              peerBallots.forEach(b => rowsOut.push(makeRow(b)));
            }
            return rowsOut.length ? rowsOut : [el('tr', null, el('td', { colspan: 5, style: { textAlign: 'center', padding: '18px', color: 'var(--ink-muted)' } }, 'Chưa có phiếu chấm Vòng 2 nào cho Phòng ' + fa.roomCode + '.'))];
          })())
        ]))
      ]),
      (fa.auditLogs && fa.auditLogs.length) ? el('details', { className: 'card' }, [
        el('summary', { style: { padding: '12px 16px', cursor: 'pointer', fontWeight: '600', fontSize: '13.5px', color: 'var(--ink-secondary)' } }, 'Biên bản kiểm toán & Nhật ký chốt điểm (' + fa.auditLogs.length + ')'),
        el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '0' } }, fa.auditLogs.map(lg =>
          el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', padding: '7px 10px', borderRadius: 'var(--r-control)', background: 'var(--bg-canvas)', fontSize: '12.5px' } }, [
            el('div', null, [el('strong', null, lg.actor), ' · ', lg.action, lg.detail ? (' — ' + lg.detail) : '']),
            el('span', { className: 'mono', style: { fontSize: '11.5px', color: 'var(--ink-muted)' } }, lg.time)
          ])
        ))
      ]) : null
    ]);
  }

  /* ---------- SCREEN: COMMUNICATION HUB + ANTI-MISS-INFO UNREAD RADAR (LL-01..24) ---------- */
  function renderCommHub() {
    const rk = effRoleKey();
    const staff = isStaffRole(rk);
    const comms = STATE.cache.comms || { counts: {}, openCounts: {}, messages: [] };
    const anns = STATE.cache.mandatoryAnns || [];

    const channels = [
      { id: 'student-coach', name: 'Học viên ↔ Key Coach', desc: 'Hỏi thể lệ, nộp bài & kỹ thuật theo đội và phòng thi', visible: true, canPost: true },
      { id: 'coach-judge', name: 'Nội bộ Nhân sự', desc: 'Điều hành chấm thi, hòa điểm và sự cố phòng (Ẩn với Học viên)', visible: staff, canPost: staff, internal: true },
      { id: 'peer-students', name: 'Kết nối giữa Học viên', desc: 'Tìm thành viên ghép đủ 4 người · Mời dùng thử & phỏng vấn chéo', visible: true, canPost: true },
      { id: 'announcements', name: 'Thông báo Ban Tổ Chức', desc: 'Thông báo chính thức ghim đầu màn hình & theo dõi xác nhận đọc', visible: true, canPost: false }
    ].filter(c => c.visible);

    const curCh = channels.find(c => c.id === STATE.activeChannel) || channels[0];

    function openBroadcastModal() {
      const dlg = document.getElementById('action-dialog');
      document.getElementById('action-dialog-title').textContent = 'Phát thông báo chính thức';
      const body = document.getElementById('action-dialog-body'), footer = document.getElementById('action-dialog-footer');
      body.textContent = ''; footer.textContent = '';
      let title = '', text = '', scope = 'all', deadlineLabel = '', urgency = 'important', mandatory = false;
      const templates = [
        ['Nhắc hạn Mốc 4', 'Nhắc toàn bộ 169 đội hoàn thiện Slide & Video dự phòng Mốc 4 trước 12:30 hôm nay. Mở quyền Xem công khai cho mọi đường dẫn.'],
        ['Mở cổng Quỹ 100 điểm', 'Cổng bình chọn Vòng Cụm (Quỹ 100 điểm) đã mở! Mỗi Nhóm trưởng nộp 1 phiếu đại diện trước 16:30.'],
        ['Triệu tập Chung kết Phòng', 'Các đội dẫn đầu mỗi cụm vui lòng di chuyển lên bàn thuyết trình chính để kiểm tra máy chiếu trong 5 phút tới.']
      ];
      const titleInput = el('input', { id: 'bc-title', className: 'input', placeholder: 'Tiêu đề ngắn gọn (tự cắt từ nội dung nếu để trống)...', onInput: e => { title = e.target.value; } });
      const bodyInput = el('textarea', { id: 'bc-body', className: 'textarea', rows: 3, placeholder: 'Nhập nội dung thông báo rõ ràng, kèm mốc giờ và việc cần làm...', onInput: e => { text = e.target.value; } });

      body.appendChild(el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
        el('div', null, [
          el('div', { style: { fontSize: '12px', fontWeight: '600', color: 'var(--ink-secondary)', marginBottom: '6px' } }, 'Mẫu thông báo nhanh:'),
          el('div', { className: 'chip-bar' }, templates.map(([tLbl, tBody]) =>
            el('button', {
              type: 'button', className: 'chip-btn',
              onClick: () => { title = tLbl; text = tBody; titleInput.value = tLbl; bodyInput.value = tBody; }
            }, tLbl)
          ))
        ]),
        el('div', { className: 'form-grid' }, [
          el('div', { className: 'field' }, [
            el('label', { for: 'bc-scope' }, 'Đối tượng nhận'),
            el('select', { id: 'bc-scope', className: 'select', value: scope, onChange: e => { scope = e.target.value; } }, [
              el('option', { value: 'all', selected: true }, 'Toàn bộ sự kiện (7 phòng)'),
              el('option', { value: 'staff' }, 'Chỉ Key Coach & Giảng viên'),
              el('option', { value: 'students' }, 'Chỉ Nhóm trưởng & Thành viên')
            ])
          ]),
          el('div', { className: 'field' }, [
            el('label', { for: 'bc-urgency' }, 'Mức độ ưu tiên'),
            el('select', { id: 'bc-urgency', className: 'select', value: urgency, onChange: e => { urgency = e.target.value; } }, [
              el('option', { value: 'normal' }, 'Thông tin thường'),
              el('option', { value: 'important', selected: true }, 'Quan trọng'),
              el('option', { value: 'urgent' }, 'Khẩn cấp (cần xử lý ngay)')
            ])
          ])
        ]),
        el('div', { className: 'field' }, [el('label', { for: 'bc-title' }, 'Tiêu đề thông báo'), titleInput]),
        el('div', { className: 'field' }, [el('label', { for: 'bc-body' }, 'Nội dung chi tiết'), bodyInput]),
        el('div', { className: 'form-grid' }, [
          el('div', { className: 'field' }, [
            el('label', { for: 'bc-deadline' }, 'Hạn thực hiện (tùy chọn)'),
            el('input', { id: 'bc-deadline', className: 'input', placeholder: 'Ví dụ: Trước 16:30 hôm nay', onInput: e => { deadlineLabel = e.target.value; } })
          ]),
          el('div', { className: 'field', style: { justifyContent: 'flex-end' } }, [
            el('label', { style: { display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', padding: '8px 10px', borderRadius: 'var(--r-control)', border: '1px solid var(--border-subtle)', background: 'var(--bg-canvas)' } }, [
              el('input', { type: 'checkbox', checked: mandatory, onChange: e => { mandatory = e.target.checked; } }),
              el('span', { style: { fontSize: '12.5px', fontWeight: '600', color: 'var(--sem-warn)' } }, 'Bắt buộc xác nhận đã đọc')
            ])
          ])
        ])
      ]));
      footer.appendChild(el('button', { type: 'button', className: 'btn', onClick: () => dlg.close() }, 'Hủy'));
      footer.appendChild(el('button', {
        type: 'button', className: 'btn btn-primary',
        onClick: async () => {
          if (!text.trim()) { showToast('Vui lòng nhập nội dung thông báo.', true); return; }
          try {
            if (mandatory) {
              await api('POST', '/api/announcements/mandatory', { title: title.trim(), body: text.trim(), scope, deadlineLabel, urgency });
              showToast('Đã phát thông báo ghim bắt buộc xác nhận đọc!');
            } else {
              await api('POST', '/api/comms/messages', { channel: 'announcements', text: (title.trim() ? title.trim() + ' — ' : '') + text.trim(), tag: 'Thông báo chung' });
              showToast('Đã đăng thông báo vào kênh Ban Tổ Chức!');
            }
            dlg.close();
            STATE.activeChannel = 'announcements';
            await refreshSession(); await loadPageData(); renderApp();
          } catch (err) { showToast(err.message, true); }
        }
      }, [icon('send', 14), 'Phát thông báo']));
      dlg.showModal();
    }

    async function sendMsg() {
      const txt = STATE.commDraft.trim();
      if (!txt) { showToast('Vui lòng nhập nội dung tin nhắn trước khi gửi.', true); return; }
      try {
        await api('POST', '/api/comms/messages', { channel: curCh.id, text: txt, tag: STATE.commTagDraft });
        showToast('Đã gửi tin nhắn vào kênh "' + curCh.name + '"');
        STATE.commDraft = '';
        await loadPageData();
        renderApp();
      } catch (err) { showToast(err.message, true); }
    }

    function openReplyModal(m) {
      const dlg = document.getElementById('action-dialog');
      document.getElementById('action-dialog-title').textContent = 'Trả lời · ' + m.sender;
      const body = document.getElementById('action-dialog-body'), footer = document.getElementById('action-dialog-footer');
      body.textContent = ''; footer.textContent = '';
      let replyText = '';
      body.appendChild(el('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } }, [
        el('div', { className: 'card-subtle', style: { padding: '10px 12px', fontSize: '12.5px', color: 'var(--ink-secondary)' } }, m.text),
        el('div', { className: 'field' }, [
          el('label', { for: 'reply-ta' }, 'Nội dung phản hồi'),
          el('textarea', { id: 'reply-ta', className: 'textarea', rows: 3, placeholder: 'Nhập câu trả lời trực tiếp vào luồng này...', onInput: e => { replyText = e.target.value; } })
        ])
      ]));
      footer.appendChild(el('button', { type: 'button', className: 'btn', onClick: () => dlg.close() }, 'Hủy'));
      footer.appendChild(el('button', {
        type: 'button', className: 'btn btn-primary',
        onClick: async () => {
          if (!replyText.trim()) { showToast('Vui lòng nhập nội dung trả lời.', true); return; }
          try {
            await api('POST', '/api/comms/messages/' + encodeURIComponent(m.id) + '/reply', { text: replyText.trim() });
            dlg.close(); showToast('Đã gửi phản hồi vào luồng!');
            await loadPageData(); renderApp();
          } catch (err) { showToast(err.message, true); }
        }
      }, 'Gửi phản hồi'));
      dlg.showModal();
    }

    function renderUnreadRadarCard() {
      return el('article', { className: 'card' }, [
        el('div', { className: 'card-header' }, [
          el('div', null, [
            el('h2', { className: 'card-title' }, staff ? 'Theo dõi Xác nhận Đọc (Thông báo ghim trên hệ thống)' : 'Thông báo Quan trọng dành cho bạn'),
            el('p', { className: 'card-subtitle' }, staff ? 'Theo dõi chính xác tài khoản chưa xác nhận đọc để nhắc trực tiếp trên hệ thống.' : 'Thông báo ghim cố định ở đầu màn hình cho đến khi bạn xác nhận đã đọc.')
          ]),
          badge('teal', anns.length + ' thông báo ghim', 'bell')
        ]),
        el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, anns.map(ma =>
          el('div', { className: 'thread-card', style: !ma.myAck && ma.isMyTarget !== false ? { borderColor: 'var(--sem-warn-border)', background: 'var(--sem-warn-bg)' } : null }, [
            el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', flexWrap: 'wrap' } }, [
              el('div', null, [
                el('div', { style: { display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '3px' } }, [
                  staff ? badge(ma.unreadCount ? 'warn' : 'success', ma.unreadCount ? 'Còn ' + ma.unreadCount + ' chưa đọc' : '100% đã đọc', ma.unreadCount ? 'warn' : 'check') : null,
                  ma.urgency === 'urgent' ? badge('danger', 'Khẩn cấp') : null,
                  badge('neutral', ma.scopeLabel),
                  ma.deadlineLabel ? badge('teal', 'Hạn: ' + ma.deadlineLabel, 'clock') : null,
                  el('span', { className: 'mono', style: { fontSize: '11px', color: 'var(--ink-muted)' } }, ma.time)
                ]),
                el('strong', { style: { fontSize: '13.5px' } }, ma.title)
              ]),
              !ma.myAck && ma.isMyTarget !== false
                ? el('button', { type: 'button', className: 'btn btn-sm btn-primary', onClick: () => ackAlert(ma.id) }, [icon('check', 13), 'Tôi đã đọc'])
                : ma.myAck ? badge('success', 'Đã xác nhận · ' + ma.myAck, 'check') : badge('neutral', 'Ngoài phạm vi vai trò')
            ]),
            el('div', { style: { fontSize: '12.5px', color: 'var(--ink-secondary)', lineHeight: '1.55' } }, ma.body),
            staff ? el('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '6px', borderTop: '1px solid var(--border-subtle)' } }, [
              el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', fontSize: '12px' } }, [
                el('span', null, ['Xác nhận đọc: ', el('strong', { className: 'tabular' }, ma.readCount + ' / ' + ma.totalTargets + ' tài khoản (' + ma.readPercent + '%)')]),
                ma.unreadCount ? el('button', {
                  type: 'button', className: 'btn btn-sm btn-warn',
                  onClick: async () => {
                    try {
                      const r = await api('POST', '/api/announcements/mandatory/' + encodeURIComponent(ma.id) + '/remind', { allUnread: true });
                      showToast('Đã gửi nhắc trên hệ thống tới ' + r.remindedCount + ' tài khoản chưa đọc!');
                      await loadPageData(); renderApp();
                    } catch (err) { showToast(err.message, true); }
                  }
                }, [icon('send', 13), 'Nhắc tất cả chưa đọc (' + ma.unreadCount + ')']) : null
              ]),
              el('div', { className: 'meter' }, el('div', { className: 'meter-fill' + (ma.readPercent < 75 ? ' warn' : ' success'), style: { width: ma.readPercent + '%' } })),
              (ma.unreadUsers && ma.unreadUsers.length) ? el('details', { open: ma.unreadCount <= 8 }, [
                el('summary', { style: { cursor: 'pointer', fontSize: '12px', fontWeight: '600', color: 'var(--sem-warn)' } }, 'Danh sách chưa đọc (' + ma.unreadCount + ' tài khoản)'),
                el('div', { className: 'table-wrap', style: { marginTop: '6px' } }, el('table', { className: 'data-table' }, [
                  el('thead', null, el('tr', null, [el('th', null, 'Họ tên'), el('th', null, 'Vai trò & Phòng'), el('th', null, 'Nhắc nhở'), el('th', null, 'Thao tác')])),
                  el('tbody', null, ma.unreadUsers.map(u => el('tr', null, [
                    el('td', null, [el('strong', null, u.name), el('div', { className: 'mono', style: { fontSize: '11px', color: 'var(--ink-muted)' } }, u.loginId)]),
                    el('td', null, u.roleLabel + ' · ' + u.room),
                    el('td', null, u.remindedCount > 0 ? badge('teal', 'Đã nhắc ' + u.remindedCount + ' lần') : el('span', { style: { fontSize: '12px', color: 'var(--ink-muted)' } }, 'Chưa nhắc')),
                    el('td', null, el('button', {
                      type: 'button', className: 'btn btn-sm',
                      onClick: async () => {
                        try {
                          await api('POST', '/api/announcements/mandatory/' + encodeURIComponent(ma.id) + '/remind', { userId: u.id });
                          showToast('Đã gửi nhắc tới ' + u.name);
                          await loadPageData(); renderApp();
                        } catch (err) { showToast(err.message, true); }
                      }
                    }, [icon('bell', 13), 'Nhắc lại']))
                  ])))
                ]))
              ]) : null,
              el('details', { style: { fontSize: '12px', color: 'var(--ink-secondary)' } }, [
                el('summary', { style: { cursor: 'pointer', fontWeight: '600', color: 'var(--accent)' } }, 'Xem ' + ma.readCount + ' người đã xác nhận đọc'),
                el('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px' } }, (ma.readUsers || []).map(u =>
                  badge('neutral', u.name + ' (' + u.ackTime + ')', 'check')
                ))
              ])
            ]) : null
          ])
        ))
      ]);
    }

    return el('div', { className: 'page-wrap' }, [
      el('div', { className: 'page-header' }, [
        el('div', null, [
          el('h1', { className: 'page-title' }, 'Liên lạc & Hỗ trợ'),
          el('p', { className: 'page-desc' }, staff ? 'Trao đổi phân kênh rõ ràng theo vai trò và theo dõi xác nhận đọc thông báo.' : 'Đặt câu hỏi cho Key Coach (Lead phòng), kết nối đội bạn và xem thông báo chính thức.')
        ]),
        el('div', { className: 'header-actions' }, [
          rk === 'admin' ? el('button', { type: 'button', className: 'btn btn-primary', onClick: openBroadcastModal }, [icon('send', 14), 'Phát thông báo']) : null
        ])
      ]),
      el('div', { className: 'comm-layout' }, [
        el('article', { className: 'card' }, [
          el('div', { className: 'card-header' }, [el('h2', { className: 'card-title' }, 'Kênh trao đổi')]),
          el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '6px', padding: '10px' } }, channels.map(ch => {
            const openCnt = comms.openCounts ? (comms.openCounts[ch.id] || 0) : 0;
            const totalCnt = ch.id === 'announcements' ? anns.length : (comms.counts[ch.id] || 0);
            const unreadAnns = ch.id === 'announcements' ? STATE.unreadMandatory.length : 0;
            return el('button', {
              type: 'button', className: 'channel-btn', 'aria-pressed': String(ch.id === curCh.id),
              onClick: async () => { STATE.activeChannel = ch.id; STATE.commFilter = 'all'; STATE.commSearch = ''; await loadPageData(); renderApp(); }
            }, [
              el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: '6px' } }, [
                el('strong', { style: { fontSize: '12.5px' } }, ch.name),
                unreadAnns > 0 ? badge('danger', unreadAnns + ' chưa đọc')
                  : openCnt > 0 ? badge('warn', openCnt + ' chờ')
                  : badge(ch.internal ? 'warn' : 'neutral', String(totalCnt), ch.internal ? 'lock' : null)
              ]),
              el('span', { style: { fontSize: '11.5px', color: 'var(--ink-muted)' } }, ch.desc)
            ]);
          }))
        ]),
        el('div', { style: { display: 'flex', flexDirection: 'column', gap: '14px' } }, [
          curCh.id === 'announcements' ? renderUnreadRadarCard() : null,
          el('article', { className: 'card' }, [
            el('div', { className: 'card-header' }, [
              el('div', null, [el('h2', { className: 'card-title' }, curCh.name), el('p', { className: 'card-subtitle' }, curCh.desc)]),
              curCh.id !== 'announcements' ? el('div', { className: 'segmented', role: 'group', 'aria-label': 'Lọc trạng thái luồng' }, ['all', 'Chờ tiếp nhận', 'Đang hỗ trợ', 'Đã giải đáp'].map(st =>
                el('button', { type: 'button', className: 'seg-btn', 'aria-pressed': String(STATE.commFilter === st), onClick: async () => { STATE.commFilter = st; await loadPageData(); renderApp(); } }, st === 'all' ? 'Tất cả' : st)
              )) : null
            ]),
            curCh.id !== 'announcements' ? el('div', { className: 'smart-toolbar' }, [
              el('input', {
                className: 'input search-box', 'aria-label': 'Tìm tin nhắn trong kênh',
                placeholder: 'Tìm theo nội dung, tên người gửi hoặc chủ đề...',
                value: STATE.commSearch,
                onInput: e => { STATE.commSearch = e.target.value; },
                onKeydown: async e => { if (e.key === 'Enter') { await loadPageData(); renderApp(); } }
              }),
              el('button', { type: 'button', className: 'btn btn-sm', onClick: async () => { await loadPageData(); renderApp(); } }, 'Tìm')
            ]) : null,
            curCh.canPost ? el('div', { className: 'card-body', style: { borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-canvas)', display: 'flex', flexDirection: 'column', gap: '8px' } }, [
              el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' } }, [
                el('span', { style: { fontSize: '12px', color: 'var(--ink-secondary)' } }, ['Gửi với tư cách: ', el('strong', null, STATE.effectiveUser.name + ' · ' + STATE.effectiveUser.scope)]),
                el('select', { className: 'select', 'aria-label': 'Chọn chủ đề tin nhắn', style: { width: 'auto', padding: '4px 8px', fontSize: '12px' }, value: STATE.commTagDraft, onChange: e => { STATE.commTagDraft = e.target.value; } }, [
                  'Hỏi về Mốc kiểm tra', 'Đăng ký & Tài khoản', 'Mời dùng thử & Phỏng vấn', 'Tìm thành viên ghép đội', 'Xử lý hòa điểm / Phòng thi'
                ].map(t => el('option', { value: t, selected: STATE.commTagDraft === t }, t)))
              ]),
              el('div', { style: { display: 'flex', gap: '8px' } }, [
                el('input', { className: 'input', 'aria-label': 'Nội dung tin nhắn', placeholder: 'Nhập câu hỏi, lời mời dùng thử hoặc báo cáo nhanh...', value: STATE.commDraft, onInput: e => { STATE.commDraft = e.target.value; }, onKeydown: e => { if (e.key === 'Enter') sendMsg(); } }),
                el('button', { type: 'button', className: 'btn btn-primary', onClick: sendMsg }, 'Gửi')
              ])
            ]) : null,
            el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
              comms.messages.length ? comms.messages.map(m => el('div', { className: 'thread-card' }, [
                el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', flexWrap: 'wrap' } }, [
                  el('div', null, [el('strong', { style: { fontSize: '13px' } }, m.sender), ' ', el('span', { style: { fontSize: '12px', color: 'var(--ink-muted)' } }, '— ' + m.senderRole)]),
                  el('div', { style: { display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' } }, [
                    badge('neutral', m.tag),
                    badge(m.status === 'Đã giải đáp' || m.status === 'Đã ghim' ? 'success' : m.status === 'Chờ tiếp nhận' ? 'warn' : 'teal', m.status),
                    el('span', { style: { fontSize: '11.5px', color: 'var(--ink-muted)' } }, m.time)
                  ])
                ]),
                el('div', { style: { fontSize: '13px' } }, m.text),
                ...m.replies.map(r => el('div', { className: 'thread-reply' }, [
                  el('div', { style: { fontWeight: '600', fontSize: '12px', color: 'var(--accent)', marginBottom: '2px' } }, r.sender + ' · ' + r.time),
                  el('div', null, r.text)
                ])),
                curCh.id !== 'announcements' ? el('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px', paddingTop: '4px', alignItems: 'center' } }, [
                  el('button', { type: 'button', className: 'btn btn-sm', onClick: () => openReplyModal(m) }, [icon('message', 13), 'Trả lời']),
                  staff ? el('select', {
                    className: 'select', 'aria-label': 'Cập nhật trạng thái luồng',
                    style: { width: 'auto', padding: '4px 8px', fontSize: '12px' },
                    value: m.status,
                    onChange: async e => {
                      try {
                        await api('PATCH', '/api/comms/messages/' + encodeURIComponent(m.id) + '/status', { status: e.target.value });
                        showToast('Đã chuyển trạng thái thành "' + e.target.value + '"');
                        await loadPageData(); renderApp();
                      } catch (err) { showToast(err.message, true); }
                    }
                  }, ['Chờ tiếp nhận', 'Đang hỗ trợ', 'Đã giải đáp'].map(st => el('option', { value: st, selected: m.status === st }, st))) : null,
                  staff && curCh.id === 'student-coach' ? el('button', {
                    type: 'button', className: 'btn btn-sm',
                    onClick: async () => { try { await api('POST', '/api/comms/messages/' + encodeURIComponent(m.id) + '/escalate', {}); showToast('Đã chuyển lên kênh nội bộ Nhân sự'); await loadPageData(); renderApp(); } catch (err) { showToast(err.message, true); } }
                  }, 'Chuyển lên Giảng viên') : null,
                  rk === 'admin' && !m.promotedToFaq && curCh.id === 'student-coach' ? el('button', {
                    type: 'button', className: 'btn btn-sm',
                    onClick: async () => { try { await api('POST', '/api/comms/messages/' + encodeURIComponent(m.id) + '/promote-faq', {}); showToast('Đã chuyển vào kho Hỏi đáp Thường gặp!'); await loadPageData(); renderApp(); } catch (err) { showToast(err.message, true); } }
                  }, [icon('help', 13), 'Đưa vào FAQ']) : null
                ]) : null
              ])) : [el('div', { style: { textAlign: 'center', padding: '24px', color: 'var(--ink-muted)' } }, 'Chưa có tin nhắn nào khớp bộ lọc hiện tại.')]
            )
          ])
        ])
      ])
    ]);
  }

  /* ---------- SCREEN: SURVEYS, CONTRIBUTION TRACKING & QUALITY TAB (KS-01..26) ---------- */
  function renderSurveyHub() {
    const surveys = STATE.cache.surveys || [];
    const contribs = STATE.cache.contributions || [];
    const curSurvey = surveys.find(s => s.id === STATE.selectedSurveyId) || surveys[0];
    const ratingLabels = ['1 · Rất chưa rõ', '2 · Chưa rõ', '3 · Bình thường', '4 · Rõ ràng', '5 · Rất tốt'];

    let tabBody;
    if (STATE.surveyTab === 'take' && curSurvey) {
      const done = Boolean(curSurvey.submittedByMe);
      const isOwnPeerSurvey = Boolean(curSurvey.createdBy && STATE.effectiveUser && curSurvey.createdBy === STATE.effectiveUser.id && !curSurvey.isBtc);
      const isClosed = curSurvey.active === false;
      const lockedForm = done || isOwnPeerSurvey || isClosed;
      if (done && curSurvey.myAnswers) {
        for (const [qid, val] of Object.entries(curSurvey.myAnswers)) {
          if (STATE.surveyAnswers[curSurvey.id + ':' + qid] === undefined) {
            STATE.surveyAnswers[curSurvey.id + ':' + qid] = val;
          }
        }
      }
      const answeredCount = curSurvey.questions.filter(q => {
        const v = STATE.surveyAnswers[curSurvey.id + ':' + q.id];
        return Array.isArray(v) ? v.length > 0 : (v !== undefined && v !== null && String(v).trim() !== '');
      }).length;
      const totalQ = curSurvey.questions.length;

      tabBody = el('div', { className: 'split-1-2' }, [
        el('article', { className: 'card' }, [
          el('div', { className: 'card-header' }, [el('h2', { className: 'card-title' }, 'Khảo sát đang mở (' + surveys.length + ')')]),
          el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '8px', padding: '10px' } }, surveys.map(s =>
            el('button', { type: 'button', className: 'channel-btn', 'aria-pressed': String(s.id === curSurvey.id), onClick: () => { STATE.selectedSurveyId = s.id; renderApp(); } }, [
              el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: '6px' } }, [
                badge(s.submittedByMe ? 'success' : 'teal', s.submittedByMe ? 'Đã hoàn thành' : '+' + s.points + ' điểm', s.submittedByMe ? 'check' : null),
                el('span', { className: 'mono', style: { fontSize: '11px', color: 'var(--ink-muted)' } }, s.responses + ' phản hồi')
              ]),
              el('strong', { style: { fontSize: '13px', marginTop: '2px' } }, s.title),
              el('span', { style: { fontSize: '11.5px', color: 'var(--ink-muted)' } }, 'Tạo bởi: ' + s.owner)
            ])
          ))
        ]),
        el('article', { className: 'card' }, [
          el('div', { className: 'card-header' }, [
            el('div', null, [
              el('h2', { className: 'card-title' }, curSurvey.title),
              el('p', { className: 'card-subtitle' }, 'Đối tượng: ' + curSurvey.audience + ' · ' + curSurvey.responses + ' lượt phản hồi · Hoàn thành nhận +' + curSurvey.points + ' điểm đóng góp')
            ]),
            badge(done ? 'success' : isClosed ? 'neutral' : 'teal', done ? 'Đã hoàn thành' : isClosed ? 'Đã đóng' : ('Đã điền ' + answeredCount + '/' + totalQ + ' câu'), done ? 'check' : null)
          ]),
          el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
            el('p', { style: { margin: 0, fontSize: '13px', color: 'var(--ink-secondary)' } }, curSurvey.description),
            isOwnPeerSurvey ? el('div', { className: 'alert alert-teal', style: { justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' } }, [
              el('span', null, 'Đây là khảo sát do bạn tạo — tự động khóa tự điền để đảm bảo khách quan.'),
              el('button', {
                type: 'button', className: 'btn btn-sm',
                onClick: async () => {
                  try {
                    await api('PATCH', '/api/surveys/' + encodeURIComponent(curSurvey.id), { active: isClosed });
                    showToast(isClosed ? 'Đã mở lại khảo sát!' : 'Đã đóng khảo sát!');
                    await loadPageData(); renderApp();
                  } catch (err) { showToast(err.message, true); }
                }
              }, isClosed ? 'Mở lại khảo sát' : 'Đóng khảo sát')
            ]) : null,
            !lockedForm && totalQ ? el('div', { className: 'meter', style: { height: '6px' } }, el('div', { className: 'meter-fill', style: { width: Math.round((answeredCount / totalQ) * 100) + '%' } })) : null,
            ...curSurvey.questions.map((q, idx) => {
              const ansKey = curSurvey.id + ':' + q.id;
              const val = STATE.surveyAnswers[ansKey];
              let ctrl;
              if (q.type === 'rating') {
                ctrl = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } }, [
                  el('div', { className: 'rating-row', role: 'group', 'aria-label': q.text }, [1, 2, 3, 4, 5].map(n =>
                    el('button', {
                      type: 'button', className: 'rating-btn', disabled: lockedForm, 'aria-pressed': String(val === n),
                      title: ratingLabels[n - 1],
                      onClick: () => { STATE.surveyAnswers[ansKey] = n; renderApp(); }
                    }, String(n))
                  )),
                  el('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--ink-muted)' } }, [
                    el('span', null, '1: Rất chưa rõ'),
                    el('span', null, val ? ('Bạn đang chọn: ' + ratingLabels[val - 1]) : '3: Bình thường'),
                    el('span', null, '5: Rất tốt')
                  ])
                ]);
              } else if (q.type === 'single') {
                ctrl = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } }, (q.options || []).map(opt =>
                  el('label', { style: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: lockedForm ? 'default' : 'pointer' } }, [
                    el('input', { type: 'radio', name: ansKey, disabled: lockedForm, checked: val === opt, onChange: () => { STATE.surveyAnswers[ansKey] = opt; renderApp(); } }), opt
                  ])
                ));
              } else if (q.type === 'multi') {
                const arr = Array.isArray(val) ? val : [];
                ctrl = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } }, (q.options || []).map(opt =>
                  el('label', { style: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: lockedForm ? 'default' : 'pointer' } }, [
                    el('input', { type: 'checkbox', disabled: lockedForm, checked: arr.includes(opt), onChange: e => { STATE.surveyAnswers[ansKey] = e.target.checked ? [...arr, opt] : arr.filter(x => x !== opt); renderApp(); } }), opt
                  ])
                ));
              } else {
                ctrl = el('textarea', { className: 'textarea', rows: 2, disabled: lockedForm, placeholder: 'Nhập câu trả lời của bạn...', value: val || '', onInput: e => { STATE.surveyAnswers[ansKey] = e.target.value; } });
              }
              return el('div', { className: 'survey-q-card' }, [
                el('div', { style: { fontWeight: '600', fontSize: '13px', display: 'flex', justifyContent: 'space-between', gap: '8px' } }, [(idx + 1) + '. ' + q.text, q.required ? badge('warn', 'Bắt buộc') : badge('neutral', 'Tùy chọn')]),
                ctrl
              ]);
            }),
            el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' } }, [
              el('span', { style: { fontSize: '12px', color: 'var(--ink-muted)' } }, 'Mỗi tài khoản chỉ gửi 1 lần trên mỗi khảo sát.'),
              el('button', {
                type: 'button', className: 'btn btn-primary', disabled: lockedForm,
                onClick: async () => {
                  const payload = {};
                  for (const q of curSurvey.questions) payload[q.id] = STATE.surveyAnswers[curSurvey.id + ':' + q.id];
                  try {
                    const res = await api('POST', '/api/surveys/' + encodeURIComponent(curSurvey.id) + '/submit', { answers: payload });
                    showToast('Đã gửi khảo sát & cộng +' + res.pointsAwarded + ' điểm đóng góp!');
                    await loadPageData(); renderApp();
                  } catch (err) { showToast(err.message, true); }
                }
              }, done ? 'Đã gửi khảo sát' : isOwnPeerSurvey ? 'Khảo sát do bạn tạo' : isClosed ? 'Khảo sát đã đóng' : 'Gửi khảo sát')
            ])
          ])
        ])
      ]);
    } else if (STATE.surveyTab === 'create') {
      const ns = STATE.newSurvey;
      ns.questions.forEach(q => {
        if (!Array.isArray(q.options)) {
          q.options = String(q.optionsText || '').split(',').map(x => x.trim()).filter(Boolean);
        }
      });

      async function publishSurvey() {
        try {
          const res = await api('POST', '/api/surveys', ns);
          STATE.selectedSurveyId = res.id;
          STATE.surveyTab = 'take';
          ns.title = ''; ns.description = '';
          showToast('Đã xuất bản khảo sát mới!');
          await loadPageData(); renderApp();
        } catch (err) { showToast(err.message, true); }
      }

      tabBody = el('article', { className: 'card' }, [
        el('div', { className: 'card-header' }, [
          el('div', null, [el('h2', { className: 'card-title' }, 'Tạo Khảo sát mới'), el('p', { className: 'card-subtitle' }, 'Thiết kế câu hỏi trực quan và thu phản hồi ngay trên HackOS')]),
          el('button', { type: 'button', className: 'btn btn-primary', onClick: publishSurvey }, 'Xuất bản khảo sát')
        ]),
        el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '14px' } }, [
          el('div', { className: 'form-grid' }, [
            el('div', { className: 'field' }, [el('label', { for: 'ns-title' }, 'Tiêu đề khảo sát'), el('input', { id: 'ns-title', className: 'input', value: ns.title, placeholder: 'Ví dụ: Khảo sát trải nghiệm dùng thử sản phẩm', onInput: e => { ns.title = e.target.value; } })]),
            el('div', { className: 'form-grid' }, [
              el('div', { className: 'field' }, [el('label', null, 'Đối tượng'), el('select', { className: 'select', value: ns.audience, onChange: e => { ns.audience = e.target.value; } }, ['Toàn bộ học viên', 'Học viên ngoài nhóm (Kiểm chứng sản phẩm)', 'Chỉ Key Coach & Giảng viên'].map(a => el('option', { value: a, selected: ns.audience === a }, a)))]),
              el('div', { className: 'field' }, [el('label', null, 'Điểm đóng góp'), el('select', { className: 'select', value: ns.points, onChange: e => { ns.points = +e.target.value; } }, [el('option', { value: 1, selected: ns.points === 1 }, '+1 điểm'), el('option', { value: 2, selected: ns.points === 2 }, '+2 điểm')])])
            ])
          ]),
          el('div', { className: 'field' }, [el('label', null, 'Mô tả mục đích khảo sát'), el('input', { className: 'input', value: ns.description, placeholder: 'Nêu rõ khảo sát tốn khoảng 2 phút và dùng để làm gì...', onInput: e => { ns.description = e.target.value; } })]),
          ...ns.questions.map((q, idx) => el('div', { className: 'survey-q-card' }, [
            el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' } }, [
              el('strong', { style: { fontSize: '12.5px', color: 'var(--accent)' } }, 'Câu hỏi ' + (idx + 1)),
              el('div', { style: { display: 'flex', gap: '8px', alignItems: 'center' } }, [
                el('label', { style: { display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px' } }, [el('input', { type: 'checkbox', checked: q.required, onChange: e => { q.required = e.target.checked; } }), 'Bắt buộc']),
                ns.questions.length > 1 ? el('button', { type: 'button', className: 'btn btn-sm', onClick: () => { ns.questions.splice(idx, 1); renderApp(); } }, [icon('trash', 13), 'Xóa']) : null
              ])
            ]),
            el('div', { className: 'form-grid' }, [
              el('div', { className: 'field' }, [el('label', null, 'Nội dung câu hỏi'), el('input', { className: 'input', value: q.text, onInput: e => { q.text = e.target.value; } })]),
              el('div', { className: 'field' }, [el('label', null, 'Loại câu hỏi'), el('select', {
                className: 'select', value: q.type,
                onChange: e => {
                  q.type = e.target.value;
                  if ((q.type === 'single' || q.type === 'multi') && (!q.options || q.options.length < 2)) {
                    q.options = ['Lựa chọn 1', 'Lựa chọn 2'];
                  }
                  renderApp();
                }
              }, [['single', 'Trắc nghiệm 1 lựa chọn'], ['multi', 'Chọn nhiều đáp án'], ['rating', 'Thang điểm 1 đến 5'], ['text', 'Văn bản tự do']].map(([v, l]) => el('option', { value: v, selected: q.type === v }, l)))])
            ]),
            (q.type === 'single' || q.type === 'multi') ? el('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } }, [
              el('div', { style: { fontSize: '12px', fontWeight: '600', color: 'var(--ink-secondary)' } }, 'Danh sách lựa chọn:'),
              ...q.options.map((opt, oIdx) => el('div', { style: { display: 'flex', gap: '6px', alignItems: 'center' } }, [
                el('span', { className: 'mono', style: { fontSize: '11.5px', color: 'var(--ink-muted)', width: '20px' } }, (oIdx + 1) + '.'),
                el('input', { className: 'input', value: opt, placeholder: 'Nhập lựa chọn...', onInput: e => { q.options[oIdx] = e.target.value; } }),
                q.options.length > 2 ? el('button', { type: 'button', className: 'btn btn-sm', 'aria-label': 'Xóa lựa chọn', onClick: () => { q.options.splice(oIdx, 1); renderApp(); } }, '×') : null
              ])),
              el('button', { type: 'button', className: 'btn btn-sm', style: { alignSelf: 'flex-start' }, onClick: () => { q.options.push('Lựa chọn ' + (q.options.length + 1)); renderApp(); } }, [icon('plus', 13), 'Thêm lựa chọn'])
            ]) : null
          ])),
          el('div', { style: { display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' } }, [
            el('button', { type: 'button', className: 'btn', onClick: () => { ns.questions.push({ text: '', type: 'single', required: false, options: ['Lựa chọn 1', 'Lựa chọn 2'] }); renderApp(); } }, [icon('plus', 14), 'Thêm câu hỏi mới']),
            el('button', { type: 'button', className: 'btn btn-primary', onClick: publishSurvey }, 'Xuất bản khảo sát')
          ])
        ])
      ]);
    } else if (STATE.surveyTab === 'tracking') {
      const inspected = surveys.find(s => s.id === STATE.surveyTrackingId) || surveys[0];
      const contribWrap = el('div');

      function drawContribTable() {
        const q = STATE.contribQuery.trim().toLowerCase();
        const rows = contribs.filter(c => !q || (c.name + ' ' + c.loginId + ' ' + c.team + ' ' + c.room).toLowerCase().includes(q));
        rows.sort((a, b) => STATE.contribSort === 'name_asc' ? a.name.localeCompare(b.name, 'vi') : STATE.contribSort === 'room' ? a.room.localeCompare(b.room) : b.points - a.points);
        contribWrap.textContent = '';
        contribWrap.appendChild(renderGroupedTable(
          rows,
          STATE.contribGroupBy === 'none' ? null : r => r[STATE.contribGroupBy],
          ['Học viên & Mã học viên', 'Đội & Phòng', 'Khảo sát Ban Tổ Chức', 'Hỗ trợ Đội bạn', 'Điểm đóng góp', 'Mức ghi nhận'],
          r => el('tr', null, [
            el('td', null, [el('strong', null, r.name), el('div', { className: 'mono', style: { fontSize: '11.5px', color: 'var(--ink-muted)' } }, r.loginId)]),
            el('td', null, r.team + ' · ' + r.room),
            el('td', { className: 'num mono' }, r.btcSurveys + ' phiếu'),
            el('td', { className: 'num mono' }, r.peerSurveys + ' phiếu'),
            el('td', { className: 'num mono', style: { fontWeight: '700', color: 'var(--accent)' } }, '+' + r.points + ' điểm'),
            el('td', null, badge(r.points >= 5 ? 'success' : r.points >= 3 ? 'teal' : 'warn', r.tier))
          ])
        ));
      }
      drawContribTable();

      tabBody = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '16px' } }, [
        inspected ? el('article', { className: 'card' }, [
          el('div', { className: 'card-header' }, [
            el('div', null, [
              el('h2', { className: 'card-title' }, 'Kết quả chi tiết: ' + inspected.title),
              el('p', { className: 'card-subtitle' }, 'Tổng hợp ' + inspected.responses + ' phản hồi hợp lệ · Tạo bởi: ' + inspected.owner)
            ]),
            el('div', { style: { display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' } }, [
              el('select', {
                className: 'select', 'aria-label': 'Chọn khảo sát xem kết quả',
                style: { width: 'auto', maxWidth: '280px', fontSize: '12.5px', padding: '5px 9px' },
                value: inspected.id,
                onChange: e => { STATE.surveyTrackingId = e.target.value; renderApp(); }
              }, surveys.map(s => el('option', { value: s.id, selected: s.id === inspected.id }, s.title + ' (' + s.responses + ')'))),
              isStaffRole(effRoleKey()) ? el('a', { href: '/api/exports/contributions.csv', className: 'btn btn-sm', download: 'hackos-k5-dong-gop-khao-sat.csv' }, [icon('download', 14), 'Tải CSV đóng góp']) : null
            ])
          ]),
          el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '14px' } }, inspected.questions.map((q, qIdx) => {
            if (q.type === 'rating' && q.ratingDist) {
              const maxR = Math.max(1, ...q.ratingDist);
              return el('div', { className: 'survey-q-card' }, [
                el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' } }, [
                  el('strong', { style: { fontSize: '13px' } }, (qIdx + 1) + '. ' + q.text),
                  badge('teal', 'Trung bình: ' + (q.avgRating != null ? String(q.avgRating).replace('.', ',') : '—') + ' / 5,0')
                ]),
                ...[5, 4, 3, 2, 1].map(star => {
                  const cnt = q.ratingDist[star - 1] || 0;
                  return el('div', { className: 'bar-row' }, [
                    el('span', { style: { fontWeight: '500' } }, star + ' sao'),
                    el('div', { className: 'meter', style: { height: '9px' } }, el('div', { className: 'meter-fill', style: { width: Math.round((cnt / maxR) * 100) + '%' } })),
                    el('span', { className: 'mono', style: { textAlign: 'right', color: 'var(--ink-secondary)' } }, cnt + ' lượt')
                  ]);
                })
              ]);
            }
            if ((q.type === 'single' || q.type === 'multi') && q.options && q.options.length) {
              const stats = q.stats || q.options.map(() => 0);
              const maxS = Math.max(1, ...stats);
              return el('div', { className: 'survey-q-card' }, [
                el('strong', { style: { fontSize: '13px' } }, (qIdx + 1) + '. ' + q.text),
                ...q.options.map((opt, i) => {
                  const cnt = stats[i] || 0;
                  return el('div', { className: 'bar-row' }, [
                    el('span', { style: { fontWeight: '500' } }, opt),
                    el('div', { className: 'meter', style: { height: '9px' } }, el('div', { className: 'meter-fill', style: { width: Math.round((cnt / maxS) * 100) + '%' } })),
                    el('span', { className: 'mono', style: { textAlign: 'right', color: 'var(--ink-secondary)' } }, cnt + ' lượt')
                  ]);
                })
              ]);
            }
            const samples = q.textSamples || [];
            return el('div', { className: 'survey-q-card' }, [
              el('strong', { style: { fontSize: '13px' } }, (qIdx + 1) + '. ' + q.text),
              samples.length
                ? el('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } }, samples.map(txt => el('div', { className: 'thread-reply', style: { marginLeft: '0' } }, '"' + txt + '"')))
                : el('div', { style: { fontSize: '12px', color: 'var(--ink-muted)' } }, 'Chưa có phản hồi văn bản nào.')
            ]);
          }))
        ]) : null,
        el('article', { className: 'card' }, [
          el('div', { className: 'card-header' }, [el('div', null, [el('h2', { className: 'card-title' }, 'Ghi nhận Đóng góp Tham gia Khảo sát'), el('p', { className: 'card-subtitle' }, 'Cập nhật tự động ngay sau mỗi phiếu khảo sát hợp lệ')])]),
          el('div', { className: 'smart-toolbar' }, [
            el('input', { className: 'input search-box', 'aria-label': 'Tìm nhanh học viên đóng góp', placeholder: 'Tìm nhanh tên, Mã học viên, đội hoặc phòng...', value: STATE.contribQuery, onInput: e => { STATE.contribQuery = e.target.value; drawContribTable(); } }),
            el('select', { className: 'select', 'aria-label': 'Sắp xếp danh sách đóng góp', value: STATE.contribSort, onChange: e => { STATE.contribSort = e.target.value; drawContribTable(); } }, [
              el('option', { value: 'points_desc', selected: STATE.contribSort === 'points_desc' }, 'Điểm cao → thấp'),
              el('option', { value: 'name_asc', selected: STATE.contribSort === 'name_asc' }, 'Tên A → Z'),
              el('option', { value: 'room', selected: STATE.contribSort === 'room' }, 'Theo Phòng học')
            ]),
            el('select', { className: 'select', 'aria-label': 'Gom nhóm danh sách đóng góp', value: STATE.contribGroupBy, onChange: e => { STATE.contribGroupBy = e.target.value; drawContribTable(); } }, [
              el('option', { value: 'none', selected: STATE.contribGroupBy === 'none' }, 'Không gom nhóm'),
              el('option', { value: 'room', selected: STATE.contribGroupBy === 'room' }, 'Gom theo Phòng'),
              el('option', { value: 'tier', selected: STATE.contribGroupBy === 'tier' }, 'Gom theo Mức đóng góp')
            ])
          ]),
          contribWrap
        ])
      ]);
    } else if (STATE.surveyTab === 'quality') {
      tabBody = renderQualityInsightsBlocks();
    }

    const canCreateSurvey = ['admin', 'room-lead', 'leader'].includes(effRoleKey());
    const surveyTabs = [
      ['take', 'Điền Khảo sát (' + surveys.length + ')'],
      ...(canCreateSurvey ? [['create', 'Tạo Khảo sát']] : []),
      ['tracking', 'Theo dõi Đóng góp'],
      ['quality', 'Đánh giá Chất lượng']
    ];

    return el('div', { className: 'page-wrap' }, [
      el('div', { className: 'page-header' }, [
        el('div', null, [
          el('h1', { className: 'page-title' }, 'Khảo sát & Ghi nhận Đóng góp'),
          el('p', { className: 'page-desc' }, 'Điền khảo sát nhận điểm đóng góp, tạo phiếu lấy ý kiến sản phẩm và xem tổng hợp chất lượng tổ chức.')
        ]),
        el('div', { className: 'header-actions' }, [
          el('div', { className: 'segmented', role: 'group', 'aria-label': 'Chuyển mục khảo sát' }, surveyTabs.map(([k, lbl]) =>
            el('button', { type: 'button', className: 'seg-btn', 'aria-pressed': String(STATE.surveyTab === k), onClick: async () => { STATE.surveyTab = k; await loadPageData(); renderApp(); } }, lbl)
          ))
        ])
      ]),
      tabBody || el('div', null, 'Đang tải...')
    ]);
  }

  /* ---------- SCREEN: POST-EVENT QUALITY VISUALIZATIONS (CL-01..15, MB-07) ---------- */
  function renderQualityInsightsBlocks() {
    const qData = STATE.cache.quality;
    if (!qData) return el('div', null, 'Đang tải dữ liệu đánh giá chất lượng...');
    const canEdit = effRoleKey() === 'admin';
    const kpi = qData.kpis;

    function openAddImp() {
      const dlg = document.getElementById('action-dialog');
      document.getElementById('action-dialog-title').textContent = 'Ghi nhận đề xuất cải thiện cho Khóa 6';
      const body = document.getElementById('action-dialog-body'), footer = document.getElementById('action-dialog-footer');
      body.textContent = ''; footer.textContent = '';
      let category = 'Liên lạc & Chống sót tin', priority = 'Cao', theme = '', quote = '', action = '', assignee = STATE.effectiveUser.name, dueDate = '15/01/2027';

      body.appendChild(el('div', { style: { display: 'flex', flexDirection: 'column', gap: '11px' } }, [
        el('div', { className: 'form-grid' }, [
          el('div', { className: 'field' }, [el('label', null, 'Nhóm khâu tổ chức'), el('select', { className: 'select', value: category, onChange: e => { category = e.target.value; } }, ['Liên lạc & Chống sót tin', 'Phòng thi & Hậu cần', 'Nộp bài & Kỹ thuật', 'Chấm điểm & Bình chọn'].map(c => el('option', { value: c, selected: c === category }, c)))]),
          el('div', { className: 'field' }, [el('label', null, 'Mức ưu tiên'), el('select', { className: 'select', value: priority, onChange: e => { priority = e.target.value; } }, ['Cao', 'Trung bình'].map(p => el('option', { value: p, selected: p === priority }, p)))])
        ]),
        el('div', { className: 'form-grid' }, [
          el('div', { className: 'field' }, [el('label', null, 'Người phụ trách'), el('input', { className: 'input', value: assignee, onInput: e => { assignee = e.target.value; } })]),
          el('div', { className: 'field' }, [el('label', null, 'Hạn hoàn thành'), el('input', { className: 'input', value: dueDate, onInput: e => { dueDate = e.target.value; } })])
        ]),
        el('div', { className: 'field' }, [el('label', null, 'Vấn đề được phản ánh'), el('input', { className: 'input', placeholder: 'Tóm tắt ngắn gọn vấn đề cốt lõi...', onInput: e => { theme = e.target.value; } })]),
        el('div', { className: 'field' }, [el('label', null, 'Trích dẫn góp ý tiêu biểu'), el('input', { className: 'input', placeholder: 'Ví dụ: "Nhóm em cần thêm ổ cắm..."', onInput: e => { quote = e.target.value; } })]),
        el('div', { className: 'field' }, [el('label', null, 'Hành động cải thiện cụ thể'), el('textarea', { className: 'textarea', rows: 2, placeholder: 'Mô tả giải pháp cụ thể cho Khóa 6...', onInput: e => { action = e.target.value; } })])
      ]));
      footer.appendChild(el('button', { type: 'button', className: 'btn', onClick: () => dlg.close() }, 'Hủy'));
      footer.appendChild(el('button', {
        type: 'button', className: 'btn btn-primary',
        onClick: async () => {
          try {
            await api('POST', '/api/quality/improvements', { category, priority, theme, quote, action, assignee, dueDate });
            dlg.close(); showToast('Đã lưu đề xuất cải thiện mới!');
            await loadPageData(); renderApp();
          } catch (err) { showToast(err.message, true); }
        }
      }, 'Lưu đề xuất'));
      dlg.showModal();
    }

    const boardWrap = el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '10px' } });
    function drawBoard() {
      const q = STATE.impQuery.trim().toLowerCase();
      let list = (qData.improvements || []).filter(item => {
        if (STATE.impCatFilter !== 'Tất cả khâu' && item.category !== STATE.impCatFilter) return false;
        if (STATE.impStatusFilter !== 'Tất cả trạng thái' && item.status !== STATE.impStatusFilter) return false;
        if (STATE.impAssigneeFilter === 'mine' && !(item.assignee || '').toLowerCase().includes((STATE.effectiveUser.name || '').toLowerCase())) return false;
        if (q && !(item.theme + ' ' + item.quote + ' ' + item.action + ' ' + item.category + ' ' + (item.assignee || '')).toLowerCase().includes(q)) return false;
        return true;
      });
      list.sort((a, b) => STATE.impSort === 'priority' ? ((a.priority === 'Cao' ? 0 : 1) - (b.priority === 'Cao' ? 0 : 1)) || (b.mentions - a.mentions) : b.mentions - a.mentions);
      boardWrap.textContent = '';
      if (!list.length) {
        boardWrap.appendChild(el('div', { style: { textAlign: 'center', padding: '20px', color: 'var(--ink-muted)' } }, 'Không có đề xuất cải thiện nào khớp bộ lọc.'));
        return;
      }
      for (const item of list) {
        boardWrap.appendChild(el('div', { className: 'thread-card' }, [
          el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', flexWrap: 'wrap' } }, [
            el('div', { style: { display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' } }, [
              badge('teal', item.category),
              badge(item.priority === 'Cao' ? 'danger' : 'neutral', 'Ưu tiên ' + item.priority),
              badge('neutral', item.mentions + ' lượt góp ý'),
              item.assignee ? badge('neutral', 'Phụ trách: ' + item.assignee) : null,
              item.dueDate ? badge('neutral', 'Hạn: ' + item.dueDate, 'clock') : null
            ]),
            canEdit
              ? el('select', {
                  className: 'select', style: { width: 'auto', padding: '4px 9px', fontSize: '12px', fontWeight: '600' },
                  'aria-label': 'Đổi trạng thái xử lý', value: item.status,
                  onChange: async e => {
                    try {
                      await api('PATCH', '/api/quality/improvements/' + encodeURIComponent(item.id), { status: e.target.value });
                      showToast('Đã cập nhật trạng thái: ' + e.target.value);
                      await loadPageData(); renderApp();
                    } catch (err) { showToast(err.message, true); }
                  }
                }, ['Chờ duyệt', 'Đưa vào kế hoạch Khóa 6', 'Đã xử lý trong HackOS 4.0'].map(st => el('option', { value: st, selected: item.status === st }, st)))
              : badge(item.status.includes('Đã xử lý') ? 'success' : item.status.includes('kế hoạch') ? 'teal' : 'warn', item.status)
          ]),
          el('strong', { style: { fontSize: '13.5px' } }, item.theme),
          el('div', { className: 'thread-reply', style: { marginLeft: '0', fontStyle: 'italic', color: 'var(--ink-secondary)' } }, item.quote),
          el('div', { style: { fontSize: '12.5px' } }, [el('strong', { style: { color: 'var(--accent)' } }, 'Hướng cải thiện: '), item.action])
        ]));
      }
    }
    drawBoard();

    const subTab = STATE.qualityTab || 'overview';
    const subTabsBar = el('div', { className: 'chip-bar', role: 'group', 'aria-label': 'Chọn phần phân tích chất lượng' }, [
      ['overview', 'Tổng quan & 5 Trụ cột'],
      ['rooms', 'Theo 7 Phòng & Phân bố Sao'],
      ['actions', 'Hành động Cải thiện (' + (qData.improvements || []).length + ')']
    ].map(([k, lbl]) => el('button', { type: 'button', className: 'chip-btn', 'aria-pressed': String(subTab === k), onClick: () => { STATE.qualityTab = k; renderApp(); } }, lbl)));

    const kpiStrip = el('section', { className: 'kpi-strip' }, [
      el('div', { className: 'kpi-card kpi-lead' }, [
        el('div', { className: 'kpi-label' }, 'Điểm hài lòng tổng thể'),
        el('div', { className: 'kpi-value tabular' }, String(kpi.overallScore).replace('.', ',') + ' / 5,0'),
        el('div', { className: 'kpi-foot' }, [
          el('span', null, 'Chuẩn mục tiêu ' + String(kpi.targetScore).replace('.', ',')),
          badge(kpi.scoreDelta >= 0 ? 'success' : 'warn', (kpi.scoreDelta >= 0 ? '+' : '') + String(kpi.scoreDelta).replace('.', ',') + ' điểm')
        ])
      ]),
      el('div', { className: 'kpi-card' }, [
        el('div', { className: 'kpi-label' }, 'Chỉ số khuyến nghị (NPS)'),
        el('div', { className: 'kpi-value tabular' }, '+' + kpi.nps),
        el('div', { className: 'kpi-foot' }, [el('span', null, '72% Ủng hộ · 8% Góp ý'), badge('teal', 'Mức Tốt')])
      ]),
      el('div', { className: 'kpi-card' }, [
        el('div', { className: 'kpi-label' }, 'Tỷ lệ phản hồi'),
        el('div', { className: 'kpi-value tabular' }, kpi.responseRate + '%'),
        el('div', { className: 'kpi-foot' }, [el('span', null, kpi.respondents + ' / ' + kpi.totalStudents + ' học viên'), badge('success', 'Tin cậy cao')])
      ]),
      el('div', { className: 'kpi-card' }, [
        el('div', { className: 'kpi-label' }, 'Đề xuất đã duyệt'),
        el('div', { className: 'kpi-value tabular' }, kpi.finalizedCount + ' / ' + kpi.totalImprovements),
        el('div', { className: 'kpi-foot' }, [el('span', null, 'Nguồn: Khảo sát cuối buổi'), badge('warn', (kpi.totalImprovements - kpi.finalizedCount) + ' chờ duyệt')])
      ])
    ]);

    const pillarsCard = el('article', { className: 'card' }, [
      el('div', { className: 'card-header' }, [
        el('div', null, [
          el('h2', { className: 'card-title' }, '5 Trụ cột Chất lượng Tổ chức (Thang 5,0)'),
          el('p', { className: 'card-subtitle' }, 'Nguồn: ' + kpi.respondents + ' phiếu khảo sát cuối buổi · Đường nét đứt đánh dấu chuẩn mục tiêu 4,2/5,0')
        ]),
        (effRoleKey() === 'admin' || effRoleKey() === 'room-lead') ? el('a', { href: '/api/exports/winners-report.json', className: 'btn btn-sm', download: 'hackos-k5-bao-cao-tong-ket.json' }, [icon('download', 14), 'Tải báo cáo']) : null
      ]),
      el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '16px', paddingTop: '20px' } }, qData.pillars.map((p, idx) => {
        const pct = Math.round((p.score / 5) * 100);
        const below = p.score < 4.2;
        return el('div', { className: 'score-bar-row' }, [
          el('div', null, [el('div', { style: { fontWeight: '600', fontSize: '13px' } }, p.name), el('div', { style: { fontSize: '11.5px', color: below ? 'var(--sem-warn)' : 'var(--ink-muted)' } }, p.delta)]),
          el('div', { className: 'score-track' }, [
            el('div', { className: 'meter-fill' + (below ? ' warn' : ''), style: { width: pct + '%' } }),
            el('div', { className: 'score-target-mark' }, idx === 0 ? el('span', { className: 'score-target-label' }, 'Chuẩn 4,2') : null)
          ]),
          el('div', { className: 'mono', style: { textAlign: 'right', fontWeight: '700', color: below ? 'var(--sem-warn)' : 'var(--accent)' } }, p.score.toFixed(1).replace('.', ',') + ' / 5')
        ]);
      }))
    ]);

    const roomsAndStars = el('div', { className: 'split-1-1' }, [
      el('article', { className: 'card' }, [
        el('div', { className: 'card-header' }, [el('div', null, [el('h2', { className: 'card-title' }, 'So sánh 7 Phòng thi'), el('p', { className: 'card-subtitle' }, 'Phát hiện nhanh phòng quá tải (C401) và phòng có sự cố chấm điểm (D305)')])]),
        el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '11px' } }, qData.rooms.map(r => {
          const pct = Math.round((r.score / 5) * 100);
          const warn = r.score < 4.2;
          return el('div', { style: { display: 'flex', flexDirection: 'column', gap: '4px' } }, [
            el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12.5px' } }, [
              el('span', null, [el('strong', null, r.room), ' ', el('span', { style: { color: 'var(--ink-muted)' } }, '(' + r.teams + ' đội)')]),
              el('span', { className: 'mono', style: { fontWeight: '700', color: warn ? 'var(--sem-warn)' : 'var(--accent)' } }, r.score.toFixed(1).replace('.', ',') + ' / 5,0')
            ]),
            el('div', { className: 'score-track', style: { height: '9px' } }, [el('div', { className: 'meter-fill' + (warn ? ' warn' : ''), style: { width: pct + '%' } }), el('div', { className: 'score-target-mark' })]),
            el('div', { style: { fontSize: '11.5px', color: warn ? 'var(--sem-warn)' : 'var(--ink-muted)' } }, r.note)
          ]);
        }))
      ]),
      el('article', { className: 'card' }, [
        el('div', { className: 'card-header' }, [el('div', null, [el('h2', { className: 'card-title' }, 'Phân bố 1 → 5 sao (' + kpi.respondents + ' phiếu)'), el('p', { className: 'card-subtitle' }, '84% đánh giá 4–5 sao; 6% đánh giá 1–2 sao tập trung ở khâu thông báo và phòng C401')])]),
        el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '16px' } }, [
          el('div', { className: 'dist-grid', role: 'img', 'aria-label': 'Biểu đồ cột phân bố đánh giá từ 5 sao đến 1 sao' }, qData.starDistribution.map(d =>
            el('div', { className: 'dist-col' }, [
              el('span', { className: 'mono', style: { fontSize: '11.5px', fontWeight: '600', color: d.warn ? 'var(--sem-warn)' : 'var(--ink-primary)' } }, d.pct + '%'),
              el('div', { className: 'dist-bar' + (d.warn ? ' warn' : ''), style: { height: Math.max(12, Math.round((d.pct / 60) * 96)) + 'px' } }),
              el('span', { style: { fontSize: '12px', fontWeight: '600', color: 'var(--ink-secondary)' } }, d.label),
              el('span', { className: 'mono', style: { fontSize: '10.5px', color: 'var(--ink-muted)' } }, d.count + ' phiếu')
            ])
          )),
          el('div', { className: 'alert alert-teal' }, [icon('barChart', 16), el('div', null, [el('strong', null, 'Kết luận: '), 'Chất lượng đề bài và hỗ trợ từ Key Coach đạt 4,6–4,7/5,0. Ba điểm nghẽn chính đã được giao người phụ trách cụ thể ở mục Hành động Cải thiện.'])])
        ])
      ])
    ]);

    const actionsCard = el('article', { className: 'card' }, [
      el('div', { className: 'card-header' }, [
        el('div', null, [el('h2', { className: 'card-title' }, 'Hành động Cải thiện cho Khóa 6'), el('p', { className: 'card-subtitle' }, 'Chuyển hóa góp ý tự do thành đầu việc có người phụ trách và hạn hoàn thành')]),
        canEdit ? el('button', { type: 'button', className: 'btn btn-sm btn-primary', onClick: openAddImp }, [icon('plus', 14), 'Thêm đề xuất']) : null
      ]),
      el('div', { className: 'smart-toolbar' }, [
        el('input', { className: 'input search-box', 'aria-label': 'Tìm nhanh đề xuất cải thiện', placeholder: 'Tìm vấn đề, trích dẫn, phụ trách...', value: STATE.impQuery, onInput: e => { STATE.impQuery = e.target.value; drawBoard(); } }),
        el('select', { className: 'select', 'aria-label': 'Lọc theo khâu tổ chức', value: STATE.impCatFilter, onChange: e => { STATE.impCatFilter = e.target.value; drawBoard(); } }, ['Tất cả khâu', 'Liên lạc & Chống sót tin', 'Phòng thi & Hậu cần', 'Nộp bài & Kỹ thuật', 'Chấm điểm & Bình chọn'].map(c => el('option', { value: c, selected: STATE.impCatFilter === c }, c))),
        el('select', { className: 'select', 'aria-label': 'Lọc theo trạng thái cải thiện', value: STATE.impStatusFilter, onChange: e => { STATE.impStatusFilter = e.target.value; drawBoard(); } }, ['Tất cả trạng thái', 'Chờ duyệt', 'Đưa vào kế hoạch Khóa 6', 'Đã xử lý trong HackOS 4.0'].map(s => el('option', { value: s, selected: STATE.impStatusFilter === s }, s))),
        el('button', { type: 'button', className: 'chip-btn', 'aria-pressed': String(STATE.impAssigneeFilter === 'mine'), onClick: () => { STATE.impAssigneeFilter = STATE.impAssigneeFilter === 'mine' ? 'all' : 'mine'; drawBoard(); renderApp(); } }, 'Việc của tôi')
      ]),
      boardWrap
    ]);

    return el('div', { style: { display: 'flex', flexDirection: 'column', gap: '16px' } }, [
      kpiStrip,
      subTabsBar,
      subTab === 'overview' ? pillarsCard : null,
      subTab === 'rooms' ? roomsAndStars : null,
      subTab === 'actions' ? actionsCard : null
    ]);
  }

  function renderQualityInsights() {
    return el('div', { className: 'page-wrap' }, [
      el('div', { className: 'page-header' }, [
        el('div', null, [
          el('h1', { className: 'page-title' }, 'Chất lượng & Cải thiện sau Cuộc thi'),
          el('p', { className: 'page-desc' }, 'Tổng hợp dữ liệu khảo sát 7 phòng thi và theo dõi kế hoạch cải thiện cho Khóa 6.')
        ]),
        el('div', { className: 'header-actions' }, [
          el('button', { type: 'button', className: 'btn', onClick: () => { STATE.surveyTab = 'tracking'; goToPage('survey-hub'); } }, [icon('clipboard', 15), 'Xem Theo dõi Đóng góp'])
        ])
      ]),
      renderQualityInsightsBlocks()
    ]);
  }

  /* ---------- SCREEN: VOTING HUB (BC-01..20 — BLIND VOTING + NO REDUNDANT LEADERBOARD) ---------- */
  function renderVotingHub() {
    const vData = STATE.cache.voting;
    if (!vData) return el('div', { className: 'page-wrap' }, 'Đang tải Trung tâm Bình chọn...');
    const rk = effRoleKey();
    const staff = isStaffRole(rk);
    const isAdmin = rk === 'admin';

    function openCreatePoll() {
      const dlg = document.getElementById('action-dialog');
      document.getElementById('action-dialog-title').textContent = 'Tạo Bình chọn Vận hành nhanh';
      const body = document.getElementById('action-dialog-body'), footer = document.getElementById('action-dialog-footer');
      body.textContent = ''; footer.textContent = '';
      let title = '', deadline = '17:00 Thứ Bảy', optionsText = 'Phương án A, Phương án B, Phương án C';

      body.appendChild(el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
        el('div', { className: 'field' }, [el('label', null, 'Câu hỏi bình chọn'), el('input', { className: 'input', placeholder: 'Nhập câu hỏi ngắn gọn...', onInput: e => { title = e.target.value; } })]),
        el('div', { className: 'field' }, [el('label', null, 'Giờ khóa sổ bình chọn'), el('input', { className: 'input', value: deadline, onInput: e => { deadline = e.target.value; } })]),
        el('div', { className: 'field' }, [el('label', null, 'Các lựa chọn (ngăn cách bằng dấu phẩy)'), el('textarea', { className: 'textarea', rows: 3, value: optionsText, onInput: e => { optionsText = e.target.value; } })])
      ]));
      footer.appendChild(el('button', { type: 'button', className: 'btn', onClick: () => dlg.close() }, 'Hủy'));
      footer.appendChild(el('button', {
        type: 'button', className: 'btn btn-primary',
        onClick: async () => {
          try {
            await api('POST', '/api/voting/quick-polls', { title, deadline, optionsText });
            dlg.close(); showToast('Đã mở bình chọn nhanh mới!');
            await loadPageData(); renderApp();
          } catch (err) { showToast(err.message, true); }
        }
      }, 'Mở bình chọn'));
      dlg.showModal();
    }

    let tabBody;
    if (STATE.votingTab === 'peoples_choice') {
      const blind = Boolean(vData.hideLiveCounts);
      const sumVotes = blind ? null : vData.peoplesChoice.reduce((s, c) => s + (c.votes || 0), 0);
      const pickedTeam = vData.peoplesChoice.find(c => c.id === vData.myPeoplesChoiceId);

      tabBody = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '16px' } }, [
        el('div', { className: 'alert alert-teal', style: { justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' } }, [
          el('div', { style: { display: 'flex', gap: '10px', alignItems: 'flex-start', flex: '1', minWidth: '240px' } }, [
            icon('shield', 16),
            el('div', null, [
              el('strong', null, blind ? 'Bình chọn kín (Chống hiệu ứng đám đông): ' : 'Giải Đội Được Yêu Thích Nhất: '),
              blind
                ? ('Số phiếu hiện đang được ẩn và thứ tự đội hiển thị ngẫu nhiên tới hạn khóa sổ ' + (vData.peoplesChoiceDeadline || '17:15 Thứ Bảy') + '. ')
                : ('Mỗi tài khoản có đúng 1 phiếu bầu (khóa sổ ' + (vData.peoplesChoiceDeadline || '17:15 Thứ Bảy') + '). Tổng ' + sumVotes + ' phiếu hợp lệ. '),
              vData.ownTeamName ? ('Tự động khóa không cho tự bình chọn đội của bạn (' + vData.ownTeamName + ').') : ''
            ])
          ]),
          isAdmin ? el('button', {
            type: 'button', className: 'btn btn-sm ' + (vData.blindMode ? 'btn-primary' : ''),
            onClick: () => openConfirmDialog({
              title: vData.blindMode ? 'Công bố số phiếu bình chọn trực tiếp?' : 'Ẩn số phiếu bình chọn lại?',
              message: vData.blindMode
                ? 'Toàn bộ học viên sẽ nhìn thấy bảng xếp hạng và số phiếu thực của Giải Đội Được Yêu Thích Nhất ngay lập tức.'
                : 'Số phiếu sẽ được ẩn khỏi học viên để tránh hiệu ứng đám đông.',
              confirmLabel: vData.blindMode ? 'Công bố ngay' : 'Ẩn số phiếu',
              onConfirm: async () => {
                try {
                  await api('POST', '/api/voting/config', { blindMode: !vData.blindMode });
                  showToast(vData.blindMode ? 'Đã công bố số phiếu trực tiếp tới toàn bộ người dùng!' : 'Đã bật chế độ ẩn số phiếu với Học viên!');
                  await loadPageData(); renderApp();
                } catch (err) { showToast(err.message, true); }
              }
            })
          }, vData.blindMode ? 'Đang ẩn số phiếu · Công bố kết quả' : 'Đang công bố · Ẩn số phiếu lại') : (
            pickedTeam ? badge('success', 'Bạn đã chọn: ' + pickedTeam.teamName, 'check') : badge('neutral', 'Bạn còn 1 phiếu')
          )
        ]),

        // Only show live leaderboard when NOT blind (Admin always sees, Students only after Reveal)
        !blind ? el('article', { className: 'card' }, [
          el('div', { className: 'card-header' }, [
            el('div', null, [
              el('h2', { className: 'card-title' }, 'Bảng xếp hạng Trực tiếp' + (vData.blindMode ? ' (Chỉ hiển thị với Điều phối tổng)' : '')),
              el('p', { className: 'card-subtitle' }, 'Tổng ' + sumVotes + ' phiếu hợp lệ trên toàn khóa')
            ]),
            !isAdmin && pickedTeam ? badge('success', 'Đã bầu: ' + pickedTeam.teamName, 'check') : null
          ]),
          el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '9px' } }, vData.peoplesChoice.map((c, idx) => {
            const pct = sumVotes ? Math.round(((c.votes || 0) / sumVotes) * 100) : 0;
            const maxVotes = Math.max(1, vData.peoplesChoice[0] ? (vData.peoplesChoice[0].votes || 1) : 1);
            const barW = Math.max(6, Math.round(((c.votes || 0) / maxVotes) * 100));
            return el('div', { className: 'bar-row' }, [
              el('span', { style: { fontWeight: '600', color: idx === 0 ? 'var(--accent)' : 'var(--ink-primary)' } }, '#' + (idx + 1) + ' ' + c.teamName),
              el('div', { className: 'meter', style: { height: '10px' } }, el('div', { className: 'meter-fill' + (idx === 0 ? '' : ' success'), style: { width: barW + '%' } })),
              el('span', { className: 'mono', style: { textAlign: 'right', color: 'var(--ink-secondary)' } }, c.votes + ' (' + pct + '%)')
            ]);
          }))
        ]) : null,

        el('div', { className: 'vote-grid' }, vData.peoplesChoice.map(c => {
          const isPicked = vData.myPeoplesChoiceId === c.id;
          return el('article', { className: 'vote-team-card' + (isPicked ? ' is-picked' : '') }, [
            el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' } }, [
              el('div', null, [
                el('div', { style: { fontFamily: 'var(--font-display)', fontSize: '15.5px', fontWeight: '700' } }, c.teamName),
                el('div', { style: { fontSize: '12px', color: 'var(--ink-muted)' } }, c.room + ' · ' + c.track)
              ]),
              !blind ? el('span', { className: 'mono', style: { fontSize: '13px', fontWeight: '700', color: 'var(--accent)' } }, c.votes + ' phiếu') : null
            ]),
            el('p', { style: { margin: 0, fontSize: '12.5px', color: 'var(--ink-secondary)', lineHeight: '1.55' } }, c.pitch),
            (c.slideUrl || c.videoUrl) ? el('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } }, [
              c.slideUrl ? el('a', { href: c.slideUrl, target: '_blank', rel: 'noopener noreferrer', className: 'btn btn-sm' }, [icon('ext', 12), 'Xem Slide']) : null,
              c.videoUrl ? el('a', { href: c.videoUrl, target: '_blank', rel: 'noopener noreferrer', className: 'btn btn-sm' }, [icon('video', 12), 'Xem Video']) : null
            ]) : null,
            el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: '6px' } }, [
              c.isOwnTeam ? badge('neutral', 'Đội của bạn · Khóa tự bầu', 'lock') : isPicked ? badge('teal', 'Lựa chọn của bạn', 'check') : el('span', null, ''),
              isAdmin ? badge('neutral', 'Chế độ quản trị', 'shield') : el('button', {
                type: 'button', className: 'btn btn-sm ' + (isPicked ? '' : 'btn-primary'), disabled: c.isOwnTeam,
                onClick: async () => {
                  try {
                    await api('POST', '/api/voting/peoples-choice', { candidateId: c.id });
                    showToast('Đã ghi nhận phiếu bình chọn cho đội ' + c.teamName + '!');
                    await loadPageData(); renderApp();
                  } catch (err) { showToast(err.message, true); }
                }
              }, c.isOwnTeam ? 'Đã khóa' : isPicked ? 'Đã chọn' : vData.myPeoplesChoiceId ? 'Đổi sang đội này' : 'Bình chọn')
            ])
          ]);
        }))
      ]);
    } else if (STATE.votingTab === 'quick_polls') {
      tabBody = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '14px' } }, [
        el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' } }, [
          el('span', { style: { fontSize: '13px', color: 'var(--ink-secondary)' } }, 'Lấy ý kiến nhanh toàn sự kiện, mỗi tài khoản giữ 1 lựa chọn.'),
          (rk === 'admin' || rk === 'room-lead') ? el('button', { type: 'button', className: 'btn btn-primary btn-sm', onClick: openCreatePoll }, [icon('plus', 14), 'Tạo bình chọn nhanh']) : null
        ]),
        ...vData.quickPolls.map(qp => el('article', { className: 'card' }, [
          el('div', { className: 'card-header' }, [
            el('div', null, [el('h2', { className: 'card-title' }, qp.title), el('p', { className: 'card-subtitle' }, 'Tạo bởi: ' + qp.owner + ' · Khóa sổ: ' + qp.deadline + ' · ' + qp.totalVotes + ' lượt chọn')]),
            badge(qp.myOptionId ? 'success' : 'teal', qp.myOptionId ? 'Bạn đã bình chọn' : qp.status, qp.myOptionId ? 'check' : null)
          ]),
          el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '9px' } }, qp.options.map(opt => {
            const pct = qp.totalVotes ? Math.round((opt.votes / qp.totalVotes) * 100) : 0;
            const isMine = qp.myOptionId === opt.id;
            return el('button', {
              type: 'button', className: 'channel-btn', 'aria-pressed': String(isMine),
              onClick: async () => {
                try {
                  await api('POST', '/api/voting/quick-polls/' + encodeURIComponent(qp.id) + '/vote', { optionId: opt.id });
                  showToast('Đã ghi nhận lựa chọn của bạn!');
                  await loadPageData(); renderApp();
                } catch (err) { showToast(err.message, true); }
              }
            }, [
              el('div', { style: { display: 'flex', justifyContent: 'space-between', width: '100%', gap: '10px', fontSize: '13px' } }, [
                el('span', { style: { fontWeight: isMine ? '600' : '500' } }, opt.label),
                el('span', { className: 'mono', style: { color: isMine ? 'var(--accent)' : 'var(--ink-secondary)', flexShrink: 0 } }, opt.votes + ' phiếu (' + pct + '%)')
              ]),
              el('div', { className: 'meter', style: { height: '7px' } }, el('div', { className: 'meter-fill', style: { width: pct + '%' } }))
            ]);
          }))
        ]))
      ]);
    } else {
      const bm = vData.ballotMonitor || [];
      const subSum = bm.reduce((s, z) => s + z.submitted, 0);
      const totSum = bm.reduce((s, z) => s + z.total, 0);
      const monitorRooms = (vData.availableRooms && vData.availableRooms.length) ? vData.availableRooms : ['H209', 'H210', 'H201', 'C401', 'D303', 'D304', 'D305'];
      tabBody = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '14px' } }, [
        el('div', { className: 'split-1-1' }, [
          el('article', { className: 'card' }, [
            el('div', { className: 'card-header' }, [el('h2', { className: 'card-title' }, 'Vòng 1 · Quỹ Đầu Tư 100 điểm'), badge('teal', '1 phiếu / đội')]),
            el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '10px' } }, [
              el('p', { style: { margin: 0, fontSize: '13px', color: 'var(--ink-secondary)' } }, 'Mỗi Nhóm trưởng chia đúng 100 điểm cho các đội cùng Cụm (khóa đội nhà ở 0 điểm).'),
              rk === 'leader' ? el('button', { type: 'button', className: 'btn btn-primary', onClick: () => goToPage('leader-vote') }, ['Mở phiếu Quỹ 100 điểm', icon('arrowRight', 14)])
                : badge('neutral', rk === 'member' ? 'Nhóm trưởng đại diện nộp phiếu cho đội của bạn' : 'Theo dõi tiến độ nộp phiếu bên dưới')
            ])
          ]),
          el('article', { className: 'card' }, [
            el('div', { className: 'card-header' }, [el('h2', { className: 'card-title' }, 'Vòng 2 · 60% Giảng viên + 40% Đội bạn'), badge('teal', 'Thang 100 điểm')]),
            el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '10px' } }, [
              el('p', { style: { margin: 0, fontSize: '13px', color: 'var(--ink-secondary)' } }, 'Giảng viên chấm 4 tiêu chí thang 100 điểm (60%), các đội Chung kết chấm chéo không tự bầu (40%).'),
              rk === 'judge' ? el('button', { type: 'button', className: 'btn btn-primary', onClick: () => goToPage('judge-desk') }, ['Mở Bàn Chấm thi', icon('arrowRight', 14)])
                : rk === 'admin' ? el('button', { type: 'button', className: 'btn btn-primary', onClick: () => goToPage('admin-finals') }, ['Mở Kiểm toán Vòng 2', icon('arrowRight', 14)])
                : badge('success', 'Công thức minh bạch & có kiểm toán', 'shield')
            ])
          ])
        ]),
        staff ? el('article', { className: 'card' }, [
          el('div', { className: 'card-header' }, [
            el('div', null, [
              el('h2', { className: 'card-title' }, 'Tiến độ Nộp Phiếu Vòng 1 · Phòng ' + (vData.monitorRoomCode || STATE.votingMonitorRoom)),
              el('p', { className: 'card-subtitle' }, 'Cập nhật trực tiếp theo từng cụm thi')
            ]),
            el('div', { style: { display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' } }, [
              isAdmin ? el('select', {
                className: 'select', 'aria-label': 'Chọn phòng theo dõi phiếu',
                style: { width: 'auto', padding: '5px 10px', fontSize: '12.5px' },
                value: vData.monitorRoomCode || STATE.votingMonitorRoom,
                onChange: async e => { STATE.votingMonitorRoom = e.target.value; await loadPageData(); renderApp(); }
              }, monitorRooms.map(rc => el('option', { value: rc, selected: rc === (vData.monitorRoomCode || STATE.votingMonitorRoom) }, 'Phòng ' + rc))) : null,
              badge(subSum === totSum ? 'success' : 'warn', subSum + ' / ' + totSum + ' đội đã nộp')
            ])
          ]),
          el('div', { className: 'table-wrap' }, el('table', { className: 'data-table' }, [
            el('thead', null, el('tr', null, [el('th', null, 'Cụm thi'), el('th', null, 'Đã nộp'), el('th', null, 'Đội chưa nộp phiếu'), el('th', null, 'Thao tác')])),
            el('tbody', null, bm.map(z => el('tr', { className: z.missing.length ? 'row-flagged' : '' }, [
              el('td', { style: { fontWeight: '600' } }, z.zone),
              el('td', { className: 'mono' }, z.submitted + ' / ' + z.total + ' đội'),
              el('td', null, z.missing.length ? (z.missing.slice(0, 3).join(', ') + (z.missing.length > 3 ? (' và +' + (z.missing.length - 3) + ' đội') : '')) : badge('success', 'Đủ 100%', 'check')),
              el('td', null, z.missing.length ? el('button', {
                type: 'button', className: 'btn btn-sm btn-warn',
                onClick: async () => {
                  try {
                    await api('POST', '/api/voting/ballot-remind', { roomCode: vData.monitorRoomCode, zone: z.zone });
                    showToast('Đã gửi nhắc nộp phiếu tới ' + z.zone + '!');
                  } catch (err) { showToast(err.message, true); }
                }
              }, [icon('bell', 13), 'Nhắc nộp phiếu']) : badge('neutral', 'Hoàn tất'))
            ])))
          ]))
        ]) : null
      ]);
    }

    return el('div', { className: 'page-wrap' }, [
      el('div', { className: 'page-header' }, [
        el('div', null, [
          el('h1', { className: 'page-title' }, 'Bình chọn Toàn Sự kiện'),
          el('p', { className: 'page-desc' }, 'Giải Đội Được Yêu Thích Nhất, bình chọn vận hành nhanh và giám sát phiếu thi đấu chính thức.')
        ]),
        el('div', { className: 'header-actions' }, [
          el('div', { className: 'segmented', role: 'group', 'aria-label': 'Chọn loại bình chọn' }, [
            ['peoples_choice', 'Được Yêu Thích Nhất'],
            ['quick_polls', 'Bình chọn Nhanh (' + vData.quickPolls.length + ')'],
            ['official', 'Thi đấu Chính thức']
          ].map(([k, lbl]) => el('button', { type: 'button', className: 'seg-btn', 'aria-pressed': String(STATE.votingTab === k), onClick: () => { STATE.votingTab = k; renderApp(); } }, lbl)))
        ])
      ]),
      tabBody
    ]);
  }

  /* ---------- SCREEN: ROLE-SPECIFIC TIMELINE CHECKLIST (CK-01..12) ---------- */
  function renderTimelineChecklist() {
    const cl = STATE.cache.checklist;
    if (!cl) return el('div', { className: 'page-wrap' }, 'Đang tải danh sách việc cần làm...');
    const roleLabel = ROLES[effRoleKey()] ? ROLES[effRoleKey()].label : '';
    const isAdmin = effRoleKey() === 'admin';

    function downloadIcs() {
      const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//HackOS VinUni K5//VI', 'X-WR-TIMEZONE:Asia/Ho_Chi_Minh'];
      cl.items.forEach((it, idx) => {
        const dtDate = it.day.includes('28/11') ? '20261128' : '20261129';
        const hm = (it.time.match(/(\d{1,2}):(\d{2})/) || [null, '09', '00']);
        const startH = Number(hm[1]), startM = Number(hm[2]);
        const endTotal = startH * 60 + startM + 30;
        const endH = String(Math.min(23, Math.floor(endTotal / 60))).padStart(2, '0');
        const endM = String(endTotal % 60).padStart(2, '0');
        const hh = String(startH).padStart(2, '0'), mm = String(startM).padStart(2, '0');
        lines.push('BEGIN:VEVENT');
        lines.push('UID:hackos-k5-' + it.id + '-' + idx + '@vinuni.edu.vn');
        lines.push('DTSTART;TZID=Asia/Ho_Chi_Minh:' + dtDate + 'T' + hh + mm + '00');
        lines.push('DTEND;TZID=Asia/Ho_Chi_Minh:' + dtDate + 'T' + endH + endM + '00');
        lines.push('SUMMARY:' + it.title.replace(/[,;\n]/g, ' '));
        lines.push('DESCRIPTION:' + it.desc.replace(/[,;\n]/g, ' '));
        lines.push('BEGIN:VALARM', 'TRIGGER:-PT15M', 'ACTION:DISPLAY', 'DESCRIPTION:Sắp tới hạn ' + it.title.replace(/[,;\n]/g, ' '), 'END:VALARM');
        lines.push('END:VEVENT');
      });
      lines.push('END:VCALENDAR');
      const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'hackos-k5-lich-trinh-' + effRoleKey() + '.ics';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      showToast('Đã tải tệp lịch trình (.ics) kèm nhắc trước 15 phút!');
    }

    function renderChecklistRow(item) {
      const isNow = !item.done && cl.nextItem && cl.nextItem.id === item.id;
      const cls = 'timeline-item' + (item.overdue ? ' is-overdue' : isNow ? ' is-now' : item.done ? ' is-done' : '');
      return el('article', { className: cls }, [
        el('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '3px' } }, [
          el('span', { className: 'timeline-time' }, item.time),
          el('span', { style: { fontSize: '11.5px', color: 'var(--ink-muted)' } }, item.day),
          item.overdue ? badge('danger', 'Quá hạn', 'warn')
            : isNow ? badge('teal', 'Đang tới hạn')
            : item.autoDone ? badge('success', 'Tự hoàn thành', 'check')
            : item.done ? badge('success', 'Đã xong', 'check')
            : badge('neutral', 'Sắp tới')
        ]),
        el('label', { style: { display: 'flex', gap: '10px', alignItems: 'flex-start', cursor: 'pointer' } }, [
          el('input', {
            type: 'checkbox', checked: item.done, style: { marginTop: '3px', width: '16px', height: '16px', accentColor: 'var(--accent)' },
            onChange: async e => {
              const prev = item.done;
              try {
                await api('PATCH', '/api/checklists/' + encodeURIComponent(item.id), { done: e.target.checked });
                showToast(e.target.checked ? 'Đã hoàn thành: ' + item.title : 'Đã mở lại: ' + item.title);
                await loadPageData(); renderApp();
              } catch (err) { e.target.checked = prev; showToast(err.message, true); }
            }
          }),
          el('div', null, [
            el('div', { style: { fontWeight: '600', fontSize: '14px', color: item.done ? 'var(--ink-secondary)' : 'var(--ink-primary)' } }, item.title),
            el('div', { style: { fontSize: '12.5px', color: 'var(--ink-secondary)', marginTop: '3px', lineHeight: '1.5' } }, item.desc)
          ])
        ]),
        el('button', { type: 'button', className: 'btn btn-sm ' + (isNow || item.overdue ? 'btn-primary' : ''), onClick: () => goToPage(item.targetPage) }, [item.targetLabel, icon('arrowRight', 13)])
      ]);
    }

    const pendingItems = cl.items.filter(i => !i.done);
    const doneItems = cl.items.filter(i => i.done);

    return el('div', { className: 'page-wrap' }, [
      el('div', { className: 'page-header' }, [
        el('div', null, [
          el('h1', { className: 'page-title' }, 'Việc cần làm · ' + roleLabel),
          el('p', { className: 'page-desc' }, 'Lịch trình cá nhân lưu riêng cho ' + STATE.effectiveUser.name + ' · ' + STATE.effectiveUser.scope)
        ]),
        el('div', { className: 'header-actions' }, [
          el('button', { type: 'button', className: 'btn btn-sm', onClick: downloadIcs }, [icon('download', 14), 'Xuất lịch (.ics)']),
          isAdmin && cl.staffProgress ? el('div', { className: 'segmented', role: 'group', 'aria-label': 'Chuyển chế độ checklist' }, [
            ['mine', 'Việc của tôi'],
            ['staff', 'Toàn đội vận hành (' + cl.staffProgress.length + ')']
          ].map(([k, lbl]) => el('button', { type: 'button', className: 'seg-btn', 'aria-pressed': String(STATE.checklistTab === k), onClick: () => { STATE.checklistTab = k; renderApp(); } }, lbl))) : null
        ])
      ]),

      (isAdmin && STATE.checklistTab === 'staff' && cl.staffProgress) ? el('article', { className: 'card' }, [
        el('div', { className: 'card-header' }, [
          el('div', null, [el('h2', { className: 'card-title' }, 'Tiến độ Thực hiện của Đội ngũ Vận hành'), el('p', { className: 'card-subtitle' }, 'Theo dõi tỷ lệ hoàn thành công việc của Key Coach (Lead phòng) và Giảng viên toàn sự kiện')])
        ]),
        el('div', { className: 'table-wrap' }, el('table', { className: 'data-table' }, [
          el('thead', null, el('tr', null, [el('th', null, 'Nhân sự'), el('th', null, 'Vai trò & Phòng'), el('th', null, 'Tiến độ'), el('th', null, 'Việc tiếp theo')])),
          el('tbody', null, cl.staffProgress.map(sp => el('tr', null, [
            el('td', { style: { fontWeight: '600' } }, sp.name),
            el('td', null, sp.roleLabel + ' · ' + sp.room),
            el('td', { className: 'mono' }, sp.done + ' / ' + sp.total + ' việc'),
            el('td', null, sp.done === sp.total ? badge('success', 'Hoàn thành 100%', 'check') : el('span', { style: { fontSize: '12.5px', color: 'var(--ink-secondary)' } }, sp.nextTitle))
          ])))
        ]))
      ]) : el('div', { style: { display: 'flex', flexDirection: 'column', gap: '14px' } }, [
        cl.nextItem ? el('div', { className: 'alert ' + (cl.nextItem.overdue ? 'alert-warn' : 'alert-teal'), style: { alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' } }, [
          el('div', { style: { display: 'flex', gap: '10px', alignItems: 'flex-start', flex: '1', minWidth: '240px' } }, [
            icon('clock', 18),
            el('div', null, [
              el('div', { style: { display: 'flex', gap: '7px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '2px' } }, [
                badge(cl.nextItem.overdue ? 'danger' : 'teal', cl.nextItem.overdue ? 'Quá hạn cần xử lý' : 'Việc tiếp theo'),
                el('span', { className: 'mono', style: { fontSize: '12px', fontWeight: '700' } }, cl.nextItem.day + ' · ' + cl.nextItem.time)
              ]),
              el('strong', { style: { fontSize: '14px' } }, cl.nextItem.title),
              el('div', { style: { fontSize: '12.5px', marginTop: '2px' } }, cl.nextItem.desc)
            ])
          ]),
          el('button', { type: 'button', className: 'btn btn-primary btn-sm', onClick: () => goToPage(cl.nextItem.targetPage) }, [cl.nextItem.targetLabel, icon('arrowRight', 14)])
        ]) : el('div', { className: 'alert alert-success' }, [icon('check', 16), 'Bạn đã hoàn thành 100% các đầu việc cho vai trò ' + roleLabel + '.']),

        el('article', { className: 'card' }, [
          el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '8px' } }, [
            el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', flexWrap: 'wrap', gap: '8px' } }, [
              el('span', null, ['Tiến độ hoàn thành (', el('strong', null, roleLabel), '):']),
              el('span', { className: 'mono', style: { fontWeight: '700', color: 'var(--accent)' } }, cl.doneCount + ' / ' + cl.totalCount + ' việc (' + cl.percent + '%)')
            ]),
            el('div', { className: 'meter', style: { height: '9px' } }, el('div', { className: 'meter-fill' + (cl.percent === 100 ? ' success' : ''), style: { width: cl.percent + '%' } }))
          ])
        ]),

        pendingItems.length ? el('div', { className: 'timeline-list' }, pendingItems.map(renderChecklistRow)) : null,

        doneItems.length ? el('details', { className: 'card', open: !pendingItems.length }, [
          el('summary', { style: { padding: '12px 16px', cursor: 'pointer', fontWeight: '600', fontSize: '13.5px', color: 'var(--ink-secondary)' } }, 'Đã hoàn thành (' + doneItems.length + ' việc)'),
          el('div', { className: 'timeline-list', style: { padding: '0 14px 14px' } }, doneItems.map(renderChecklistRow))
        ]) : null,

        // Personal tasks (R2-CK-05)
        (() => {
          let newTaskTitle = '';
          const pTasks = cl.personalTasks || [];
          return el('article', { className: 'card' }, [
            el('div', { className: 'card-header' }, [
              el('div', null, [
                el('h2', { className: 'card-title' }, 'Ghi chú việc cá nhân (' + pTasks.length + ')'),
                el('p', { className: 'card-subtitle' }, 'Tự thêm đầu việc nhỏ của riêng bạn (chỉ hiển thị với tài khoản của bạn)')
              ])
            ]),
            el('div', { className: 'card-body', style: { display: 'flex', flexDirection: 'column', gap: '10px' } }, [
              el('div', { style: { display: 'flex', gap: '8px' } }, [
                el('input', {
                  className: 'input', 'aria-label': 'Thêm việc cá nhân mới',
                  placeholder: 'Ví dụ: Mang dây HDMI dự phòng, kiểm tra lại tài khoản AI...',
                  onInput: e => { newTaskTitle = e.target.value; },
                  onKeydown: async e => {
                    if (e.key === 'Enter' && newTaskTitle.trim()) {
                      try {
                        await api('POST', '/api/checklists/personal', { title: newTaskTitle.trim() });
                        showToast('Đã thêm việc cá nhân!');
                        await loadPageData(); renderApp();
                      } catch (err) { showToast(err.message, true); }
                    }
                  }
                }),
                el('button', {
                  type: 'button', className: 'btn btn-primary btn-sm',
                  onClick: async () => {
                    if (!newTaskTitle.trim()) { showToast('Vui lòng nhập nội dung việc cần làm.', true); return; }
                    try {
                      await api('POST', '/api/checklists/personal', { title: newTaskTitle.trim() });
                      showToast('Đã thêm việc cá nhân!');
                      await loadPageData(); renderApp();
                    } catch (err) { showToast(err.message, true); }
                  }
                }, [icon('plus', 13), 'Thêm việc'])
              ]),
              ...(pTasks.length ? pTasks.map(pt => el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', padding: '7px 10px', borderRadius: 'var(--r-control)', background: 'var(--bg-canvas)' } }, [
                el('label', { style: { display: 'flex', alignItems: 'center', gap: '8px', flex: '1', cursor: 'pointer', fontSize: '13px', textDecoration: pt.done ? 'line-through' : 'none', color: pt.done ? 'var(--ink-muted)' : 'var(--ink-primary)' } }, [
                  el('input', {
                    type: 'checkbox', checked: Boolean(pt.done),
                    onChange: async e => {
                      try { await api('PATCH', '/api/checklists/personal/' + pt.id, { done: e.target.checked }); await loadPageData(); renderApp(); } catch (err) { showToast(err.message, true); }
                    }
                  }),
                  pt.title
                ]),
                el('button', {
                  type: 'button', className: 'btn btn-sm', 'aria-label': 'Xóa việc cá nhân',
                  onClick: async () => {
                    try { await api('DELETE', '/api/checklists/personal/' + pt.id); await loadPageData(); renderApp(); } catch (err) { showToast(err.message, true); }
                  }
                }, icon('trash', 13))
              ])) : [el('div', { style: { fontSize: '12px', color: 'var(--ink-muted)' } }, 'Chưa có ghi chú việc cá nhân nào.')])
            ])
          ]);
        })()
      ])
    ]);
  }

  /* ---------- SCREEN: FAQ HUB (FQ-01..14) ---------- */
  function renderFaqHub() {
    const canEdit = effRoleKey() === 'admin';
    const categories = ['Tất cả chủ đề', 'Đăng ký Đội & Tài khoản', 'Quy định 4 Mốc kiểm tra', 'Kỹ thuật & Bảo mật khóa kết nối', 'Phòng thi, Chấm điểm & Giải thưởng'];
    const allFaqs = STATE.cache.faqs || [];

    function openFaqModal(existing) {
      const dlg = document.getElementById('action-dialog');
      document.getElementById('action-dialog-title').textContent = existing ? 'Chỉnh sửa câu hỏi thường gặp' : 'Thêm câu hỏi thường gặp mới';
      const body = document.getElementById('action-dialog-body'), footer = document.getElementById('action-dialog-footer');
      body.textContent = ''; footer.textContent = '';
      let cat = existing ? existing.category : categories[1], q = existing ? existing.q : '', a = existing ? existing.a : '', pinned = existing ? existing.pinned : false;

      body.appendChild(el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, [
        el('div', { className: 'field' }, [el('label', null, 'Phân loại chủ đề'), el('select', { className: 'select', value: cat, onChange: e => { cat = e.target.value; } }, categories.slice(1).map(c => el('option', { value: c, selected: c === cat }, c)))]),
        el('div', { className: 'field' }, [el('label', null, 'Câu hỏi thường gặp'), el('input', { className: 'input', value: q, onInput: e => { q = e.target.value; } })]),
        el('div', { className: 'field' }, [el('label', null, 'Câu trả lời chính thức'), el('textarea', { className: 'textarea', rows: 4, value: a, onInput: e => { a = e.target.value; } })]),
        el('label', { style: { display: 'inline-flex', alignItems: 'center', gap: '7px', fontSize: '13px' } }, [el('input', { type: 'checkbox', checked: pinned, onChange: e => { pinned = e.target.checked; } }), 'Ghim vào mục Quan trọng đầu trang'])
      ]));
      footer.appendChild(el('button', { type: 'button', className: 'btn', onClick: () => dlg.close() }, 'Hủy'));
      footer.appendChild(el('button', {
        type: 'button', className: 'btn btn-primary',
        onClick: async () => {
          try {
            if (existing) await api('PUT', '/api/faqs/' + encodeURIComponent(existing.id), { category: cat, q, a, pinned });
            else await api('POST', '/api/faqs', { category: cat, q, a, pinned });
            dlg.close(); showToast('Đã lưu mục Hỏi đáp Thường gặp!');
            await loadPageData(); renderApp();
          } catch (err) { showToast(err.message, true); }
        }
      }, existing ? 'Lưu thay đổi' : 'Đăng câu hỏi'));
      dlg.showModal();
    }

    function renderFaqCard(f, defaultOpen) {
      return el('details', { className: 'faq-item', open: defaultOpen }, [
        el('summary', null, [
          el('span', null, f.q),
          el('div', { style: { display: 'flex', gap: '6px', alignItems: 'center', flexShrink: 0 } }, [
            f.pinned ? badge('teal', 'Ghim') : null,
            el('span', { style: { fontSize: '11.5px', color: 'var(--ink-muted)', fontWeight: '400' } }, f.updatedAt)
          ])
        ]),
        el('div', { className: 'faq-answer' }, [
          el('div', { style: { lineHeight: '1.6' } }, f.a),
          el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', paddingTop: '8px', borderTop: '1px solid var(--border-subtle)' } }, [
            el('div', { style: { display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', fontSize: '12px', color: 'var(--ink-muted)' } }, [
              el('span', null, 'Câu trả lời này có giúp ích không?'),
              el('button', {
                type: 'button', className: 'btn btn-sm ' + (f.myFeedback === true ? 'btn-primary' : ''),
                onClick: async () => {
                  try { await api('POST', '/api/faqs/' + encodeURIComponent(f.id) + '/feedback', { helpful: true }); showToast('Cảm ơn phản hồi của bạn!'); await loadPageData(); renderApp(); } catch (err) { showToast(err.message, true); }
                }
              }, 'Có' + (f.helpfulYes ? ' (' + f.helpfulYes + ')' : '')),
              el('button', {
                type: 'button', className: 'btn btn-sm ' + (f.myFeedback === false ? 'btn-warn' : ''),
                onClick: async () => {
                  try { await api('POST', '/api/faqs/' + encodeURIComponent(f.id) + '/feedback', { helpful: false }); showToast('Đã ghi nhận góp ý để Ban Tổ Chức bổ sung rõ hơn!'); await loadPageData(); renderApp(); } catch (err) { showToast(err.message, true); }
                }
              }, 'Chưa rõ' + (f.helpfulNo ? ' (' + f.helpfulNo + ')' : '')),
              el('button', {
                type: 'button', className: 'btn btn-sm',
                onClick: () => {
                  const link = window.location.origin + '/#faq-hub';
                  if (navigator.clipboard) navigator.clipboard.writeText(f.q + ' — ' + link).catch(() => {});
                  showToast('Đã sao chép câu hỏi để chia sẻ!');
                }
              }, [icon('copy', 12), 'Chép liên kết'])
            ]),
            canEdit && STATE.faqEditMode ? el('div', { style: { display: 'flex', gap: '6px' } }, [
              el('button', { type: 'button', className: 'btn btn-sm', onClick: () => openFaqModal(f) }, [icon('edit', 13), 'Sửa']),
              el('button', {
                type: 'button', className: 'btn btn-sm btn-warn',
                onClick: () => openConfirmDialog({
                  title: 'Xóa câu hỏi thường gặp?',
                  message: 'Xóa câu hỏi "' + f.q + '" khỏi kho Hỏi đáp chính thức?',
                  confirmLabel: 'Xóa câu hỏi',
                  danger: true,
                  onConfirm: async () => {
                    try { await api('DELETE', '/api/faqs/' + encodeURIComponent(f.id)); showToast('Đã xóa câu hỏi!'); await loadPageData(); renderApp(); } catch (err) { showToast(err.message, true); }
                  }
                })
              }, [icon('trash', 13), 'Xóa'])
            ]) : null
          ])
        ])
      ]);
    }

    const listWrap = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '18px' } });
    function drawFaqs() {
      const q = STATE.faqQuery.trim().toLowerCase();
      const filtered = allFaqs.filter(f => {
        const catMatch = STATE.faqCategory === 'Tất cả chủ đề'
          || f.category === STATE.faqCategory
          || (STATE.faqCategory.includes('Bảo mật') && f.category.includes('Bảo mật'));
        return catMatch && (!q || (f.q + ' ' + f.a + ' ' + f.category).toLowerCase().includes(q));
      });
      listWrap.textContent = '';
      if (!filtered.length) {
        listWrap.appendChild(el('div', { className: 'card', style: { padding: '28px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' } }, [
          el('div', { style: { fontWeight: '600', fontSize: '14px' } }, 'Không tìm thấy câu hỏi khớp "' + STATE.faqQuery + '"'),
          el('div', { style: { fontSize: '13px', color: 'var(--ink-secondary)' } }, 'Bạn có thể gửi thẳng câu hỏi này tới Key Coach (Lead phòng) của mình.'),
          el('button', {
            type: 'button', className: 'btn btn-primary btn-sm',
            onClick: () => { STATE.activeChannel = 'student-coach'; STATE.commDraft = STATE.faqQuery; goToPage('comm-hub'); }
          }, [icon('message', 14), 'Hỏi Key Coach ngay'])
        ]));
        return;
      }

      // Pinned highlights at top when browsing All without search (max 3) — avoid duplicating below (R2-FQ-01)
      const shownPinnedIds = new Set();
      if (!q && STATE.faqCategory === 'Tất cả chủ đề') {
        const pinnedTop = filtered.filter(f => f.pinned).slice(0, 3);
        if (pinnedTop.length) {
          pinnedTop.forEach(f => shownPinnedIds.add(f.id));
          listWrap.appendChild(el('section', { style: { display: 'flex', flexDirection: 'column', gap: '8px' } }, [
            el('h2', { style: { margin: 0, fontFamily: 'var(--font-display)', fontSize: '15px', color: 'var(--accent)' } }, 'Câu hỏi Quan trọng được ghim (' + pinnedTop.length + ')'),
            ...pinnedTop.map((f, idx) => renderFaqCard(f, idx === 0))
          ]));
        }
      }

      const grouped = {};
      for (const f of filtered) {
        if (shownPinnedIds.has(f.id)) continue;
        (grouped[f.category] = grouped[f.category] || []).push(f);
      }
      for (const [cat, items] of Object.entries(grouped)) {
        listWrap.appendChild(el('section', { style: { display: 'flex', flexDirection: 'column', gap: '8px' } }, [
          el('h2', { style: { margin: 0, fontFamily: 'var(--font-display)', fontSize: '15px', color: 'var(--ink-primary)' } }, cat + ' (' + items.length + ')'),
          ...items.map((f, idx) => renderFaqCard(f, Boolean(q) && idx === 0))
        ]));
      }
    }
    drawFaqs();

    return el('div', { className: 'page-wrap' }, [
      el('div', { className: 'page-header' }, [
        el('div', null, [
          el('h1', { className: 'page-title' }, 'Hỏi đáp Thường gặp'),
          el('p', { className: 'page-desc' }, 'Giải đáp chính thức theo từng nhóm vấn đề hay gặp nhất trong kỳ Hackathon.')
        ]),
        el('div', { className: 'header-actions' }, [
          canEdit ? el('button', { type: 'button', className: 'btn btn-sm', 'aria-pressed': String(STATE.faqEditMode), onClick: () => { STATE.faqEditMode = !STATE.faqEditMode; renderApp(); } }, [icon('edit', 14), STATE.faqEditMode ? 'Tắt chế độ chỉnh sửa' : 'Chế độ chỉnh sửa']) : null,
          canEdit ? el('button', { type: 'button', className: 'btn btn-primary btn-sm', onClick: () => openFaqModal(null) }, [icon('plus', 14), 'Thêm câu hỏi']) : el('button', { type: 'button', className: 'btn btn-sm', onClick: () => { STATE.activeChannel = 'student-coach'; goToPage('comm-hub'); } }, [icon('message', 14), 'Chưa thấy câu trả lời? Hỏi ngay'])
        ])
      ]),
      el('div', { className: 'card' }, [
        el('div', { className: 'smart-toolbar' }, [
          el('input', { className: 'input search-box', 'aria-label': 'Tìm nhanh câu hỏi thường gặp', placeholder: 'Tìm từ khóa (ví dụ: Mốc 2, 4 người, phòng thi, quyền xem)...', value: STATE.faqQuery, onInput: e => { STATE.faqQuery = e.target.value; drawFaqs(); } })
        ]),
        el('div', { className: 'chip-bar', style: { padding: '0 14px 12px' }, role: 'group', 'aria-label': 'Lọc chủ đề FAQ' }, categories.map(c =>
          el('button', { type: 'button', className: 'chip-btn', 'aria-pressed': String(STATE.faqCategory === c), onClick: () => { STATE.faqCategory = c; renderApp(); } }, c)
        ))
      ]),
      listWrap
    ]);
  }

  /* ---------- ROUTER ---------- */
  const SCREEN_MAP = {
    'login': renderLogin,
    'admin-overview': renderAdminOverview,
    'admin-accounts': renderAdminAccounts,
    'admin-rooms': () => renderAdminRooms(false),
    'admin-teams': renderAdminTeams,
    'admin-checkpoints': () => renderCheckpointsAudit(false),
    'admin-finals': renderAdminFinals,
    'quality-insights': renderQualityInsights,
    'rl-floor': () => renderAdminRooms(true),
    'rl-gates': () => renderCheckpointsAudit(true),
    'rl-warroom': renderRoomLeadWarroom,
    'rl-stage': renderStageProjection,
    'judge-desk': renderJudgeDesk,
    'leader-register': renderLeaderRegister,
    'leader-checkpoints': renderLeaderCheckpoints,
    'leader-media': () => renderMediaHub(false),
    'leader-vote': renderLeaderVote,
    'member-progress': renderMemberProgress,
    'member-media': () => renderMediaHub(true),
    'comm-hub': renderCommHub,
    'survey-hub': renderSurveyHub,
    'faq-hub': renderFaqHub,
    'voting-hub': renderVotingHub,
    'timeline-checklist': renderTimelineChecklist
  };

  function renderApp() {
    renderSidebarAndHeader();
    const main = document.getElementById('main-content');
    main.textContent = '';
    const strip = renderAckStrip();
    if (strip) main.appendChild(strip);
    const fn = SCREEN_MAP[STATE.page] || renderLogin;
    main.appendChild(fn());
  }

  function playSoftChime() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.65);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.65);
    } catch { /* ignore audio policy */ }
  }

  setInterval(() => {
    if (!STATE.timerRunning || STATE.timerSec <= -300) return;
    STATE.timerSec -= 1;
    const c = document.getElementById('rl-clock');
    if (c) {
      c.textContent = formatClock(STATE.timerSec);
      c.classList.toggle('danger', STATE.timerSec <= 30);
      c.classList.toggle('warn', STATE.timerSec > 30 && STATE.timerSec <= 60);
    }
    if (STATE.timerSec === 0) {
      if (STATE.warroomChime) playSoftChime();
      showToast('Đã hết giờ trình bày! Đồng hồ chuyển sang đếm giờ quá hạn (+MM:SS).', true);
    }
  }, 1000);

  // Live poll warroom timer for Judge Desk every 10s (R2-BG-01)
  setInterval(async () => {
    if (!STATE.authenticated || STATE.page !== 'judge-desk') return;
    try {
      const fresh = await api('GET', '/api/judge/scores');
      if (STATE.cache.judge && fresh && fresh.warroomTimer) {
        STATE.cache.judge.warroomTimer = fresh.warroomTimer;
        const badgeEl = document.querySelector('#main-content .page-header .badge');
        if (badgeEl && badgeEl.textContent.includes('Đồng hồ phòng')) {
          badgeEl.lastChild.textContent = 'Đồng hồ phòng: Chặng ' + fresh.warroomTimer.stage + ' · ' + formatClock(fresh.warroomTimer.seconds);
        }
      }
    } catch { /* silent poll */ }
  }, 10000);

  /* ---------- GLOBAL WIRING ---------- */
  const on = (id, ev, fn) => { const n = document.getElementById(id); if (n) n.addEventListener(ev, fn); };
  on('btn-logout-sidebar', 'click', doLogout);
  on('open-cmd', 'click', openCmdDialog);
  on('btn-open-notifs', 'click', openNotifDialog);
  on('close-notifs', 'click', () => document.getElementById('notif-dialog').close());
  on('notif-dialog', 'click', e => { if (e.target.id === 'notif-dialog') e.target.close(); });
  on('btn-open-viewas', 'click', openViewAsDialog);
  on('btn-switch-preview', 'click', openViewAsDialog);
  on('btn-exit-preview', 'click', exitViewAs);
  on('chk-impersonate-write', 'change', async e => {
    const want = e.target.checked;
    try {
      await api('POST', '/api/auth/impersonate', { toggleWrite: true, allowWrite: want });
      STATE.allowImpersonateWrite = want;
      showToast(want ? 'Đã bật quyền sửa thử trong chế độ Xem góc nhìn.' : 'Đã quay về chế độ Chỉ xem an toàn.');
    } catch (err) {
      e.target.checked = !want;
      showToast(err.message, true);
    }
  });
  on('btn-toggle-sidebar', 'click', () => { STATE.sidebarCollapsed = !STATE.sidebarCollapsed; renderSidebarAndHeader(); });
  on('btn-help-sidebar', 'click', () => {
    if (!STATE.authenticated) return;
    STATE.activeChannel = 'student-coach';
    goToPage('comm-hub');
  });
  on('close-viewas', 'click', () => document.getElementById('viewas-dialog').close());
  on('close-action-dialog', 'click', () => document.getElementById('action-dialog').close());
  on('close-side-drawer', 'click', closeSideDrawer);
  on('side-drawer', 'click', e => { if (e.target.id === 'side-drawer') closeSideDrawer(); });
  on('close-confirm-dialog', 'click', () => document.getElementById('confirm-dialog').close());
  on('confirm-dialog', 'click', e => { if (e.target.id === 'confirm-dialog') e.target.close(); });
  on('cmd-dialog', 'click', e => { if (e.target.id === 'cmd-dialog') e.target.close(); });
  on('viewas-dialog', 'click', e => { if (e.target.id === 'viewas-dialog') e.target.close(); });
  on('action-dialog', 'click', e => { if (e.target.id === 'action-dialog') e.target.close(); });
  on('mobile-drawer', 'click', e => { if (e.target.id === 'mobile-drawer') e.target.close(); });
  on('mobile-drawer', 'close', () => { const b = document.getElementById('open-mobile-nav'); if (b) b.setAttribute('aria-expanded', 'false'); });
  on('open-mobile-nav', 'click', () => { document.getElementById('mobile-drawer').showModal(); const b = document.getElementById('open-mobile-nav'); if (b) b.setAttribute('aria-expanded', 'true'); });
  on('close-mobile-nav', 'click', () => { document.getElementById('mobile-drawer').close(); });

  const offlineBanner = document.getElementById('offline-banner');
  const syncOnline = () => { if (offlineBanner) offlineBanner.hidden = navigator.onLine !== false; };
  window.addEventListener('pointerup', () => { STATE._paintingGrid = false; });
  window.addEventListener('online', syncOnline);
  window.addEventListener('offline', syncOnline);
  syncOnline();

  window.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openCmdDialog(); return; }
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (STATE.page === 'rl-warroom' && e.code === 'Space') {
      e.preventDefault();
      STATE.timerRunning = !STATE.timerRunning;
      api('PATCH', '/api/warroom', {
        roomCode: userRoomCode(),
        timerStage: STATE.timerPhaseIdx + 1,
        timerSeconds: STATE.timerSec,
        timerRunning: STATE.timerRunning
      }).catch(() => {});
      renderApp();
    } else if (STATE.page === 'rl-stage') {
      if (e.key.toLowerCase() === 'b') {
        e.preventDefault();
        STATE.stageStandby = !STATE.stageStandby;
        renderApp();
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        const sc = document.getElementById('stage-canvas');
        if (sc && sc.requestFullscreen) sc.requestFullscreen().catch(() => {});
      } else if (!STATE.stageStandby && (e.key === 'ArrowRight' || e.code === 'Space' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        const wr = STATE.cache.warroom || { roomCode: userRoomCode(), stageRevealed: 0 };
        const nextRev = e.key === 'ArrowLeft'
          ? Math.max(0, (wr.stageRevealed || 0) - 1)
          : Math.min(3, (wr.stageRevealed || 0) + 1);
        api('PATCH', '/api/warroom', { roomCode: wr.roomCode || userRoomCode(), stageRevealed: nextRev })
          .then(res => { STATE.cache.warroom = { ...wr, ...res }; renderApp(); }).catch(() => {});
      }
    }
  });

  window.addEventListener('hashchange', async () => {
    if (!STATE.authenticated) return;
    const h = window.location.hash.replace('#', '');
    const rolePages = (ROLES[effRoleKey()] || ROLES.admin).pages;
    if (h && rolePages.some(p => p.id === h) && h !== STATE.page) {
      STATE.page = h;
      await loadPageData();
      renderApp();
      document.getElementById('main-content').scrollTop = 0;
    }
  });

  (async function boot() {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlLogin = params.get('login');
      const urlAct = params.get('activate');
      if (urlLogin) STATE.loginIdInput = urlLogin;
      if (urlAct) {
        STATE.activationToken = urlAct;
        try {
          STATE.activationInfo = await api('GET', '/api/auth/activation?token=' + encodeURIComponent(urlAct));
        } catch (err) {
          STATE.activationInfo = { valid: false, error: err.message };
        }
      }
      await refreshSession();
      await loadPageData();
      renderApp();
    } catch (err) {
      showToast('Không thể kết nối hệ thống: ' + err.message, true);
    }
  })();
})();
