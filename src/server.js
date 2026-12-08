import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDatabase, DEFAULT_DB_PATH } from './db/database.js';
import { getAuthContext } from './auth/auth.js';
import { HttpError } from './services/validation.js';
import { handleCoreRoutes } from './routes/coreRoutes.js';
import { handleEngageRoutes } from './routes/engageRoutes.js';
import { handleEvalRoutes } from './routes/evalRoutes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '../public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function readJsonBody(req, maxBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let raw = '';
    let size = 0;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new HttpError(413, 'PAYLOAD_TOO_LARGE', 'Dữ liệu gửi lên vượt quá giới hạn cho phép.'));
        req.destroy();
        return;
      }
      raw += chunk.toString('utf8');
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return reject(new HttpError(400, 'INVALID_JSON', 'Dữ liệu gửi lên phải là đối tượng JSON hợp lệ.'));
        }
        resolve(parsed);
      } catch {
        reject(new HttpError(400, 'INVALID_JSON', 'Định dạng dữ liệu JSON không hợp lệ.'));
      }
    });
    req.on('error', err => reject(err));
  });
}

function serveStaticFile(res, pathname) {
  const relPath = pathname === '/' ? '/index.html' : pathname;
  const fullPath = path.resolve(PUBLIC_DIR, '.' + path.normalize(relPath));
  if (fullPath !== PUBLIC_DIR && !fullPath.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }
  const target = fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()
    ? fullPath
    : path.join(PUBLIC_DIR, 'index.html');
  const ext = path.extname(target).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    'Cache-Control': 'no-cache'
  });
  fs.createReadStream(target).pipe(res);
}

export function createHackosServer({ dbPath = DEFAULT_DB_PATH, existingDb = null } = {}) {
  const db = existingDb || openDatabase(dbPath);

  const server = http.createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'same-origin');

    const sendJson = (status, payload) => {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(payload));
      return true;
    };

    try {
      const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
      const pathname = urlObj.pathname;
      const method = (req.method || 'GET').toUpperCase();

      if (!pathname.startsWith('/api/')) {
        return serveStaticFile(res, pathname);
      }

      // Same-origin CSRF check on mutating API calls when Origin header is present
      if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && req.headers.origin) {
        try {
          const origHost = new URL(req.headers.origin).host;
          if (req.headers.host && origHost !== req.headers.host) {
            throw new HttpError(403, 'CROSS_ORIGIN_FORBIDDEN', 'Yêu cầu thay đổi dữ liệu từ tên miền khác bị từ chối.');
          }
        } catch (e) {
          if (e instanceof HttpError) throw e;
          throw new HttpError(403, 'INVALID_ORIGIN', 'Nguồn yêu cầu không hợp lệ.');
        }
      }

      const auth = getAuthContext(db, req);
      const requireAuth = () => {
        if (!auth.authenticated) {
          throw new HttpError(401, 'UNAUTHENTICATED', 'Phiên làm việc đã hết hạn hoặc bạn chưa đăng nhập.');
        }
      };
      const requireRole = allowed => {
        requireAuth();
        if (!allowed.includes(auth.effectiveUser.roleKey)) {
          throw new HttpError(403, 'FORBIDDEN_ROLE', 'Vai trò hiện tại không có quyền thực hiện thao tác này.');
        }
      };

      // CH-85: Impersonation is read-only by default unless Admin explicitly turns on allowWrite
      if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && auth.authenticated && auth.impersonating && !auth.allowImpersonateWrite) {
        const allowList = ['/api/auth/impersonate', '/api/auth/logout'];
        if (!allowList.includes(pathname)) {
          throw new HttpError(403, 'IMPERSONATE_READONLY', 'Chế độ Xem thử đang ở trạng thái chỉ đọc để tránh thay đổi nhầm dữ liệu. Hãy bật "Cho phép thao tác thay" trên thanh Xem thử nếu cần thử ghi dữ liệu.');
        }
      }

      const ctx = {
        db,
        req,
        res,
        pathname,
        query: urlObj.searchParams,
        method,
        auth,
        sendJson,
        readBody: () => readJsonBody(req),
        requireAuth,
        requireRole
      };

      const handled = (await handleCoreRoutes(ctx))
        || (await handleEngageRoutes(ctx))
        || (await handleEvalRoutes(ctx));
      if (!handled) {
        sendJson(404, { error: 'Không tìm thấy đường dẫn API yêu cầu.', code: 'NOT_FOUND' });
      }
    } catch (err) {
      if (err instanceof HttpError) {
        sendJson(err.status, { error: err.message, code: err.code });
      } else {
        console.error('[HackOS API Error]', req.method, req.url, err);
        sendJson(500, { error: 'Đã xảy ra lỗi hệ thống nội bộ.', code: 'INTERNAL_ERROR' });
      }
    }
  });

  return {
    server,
    db,
    close: () => new Promise(resolve => {
      server.close(() => {
        if (!existingDb) {
          try { db.close(); } catch { /* ignore */ }
        }
        resolve();
      });
    })
  };
}
