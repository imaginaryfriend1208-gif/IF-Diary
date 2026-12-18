// Use ST's own Git installation and its current origin/branch. A ZIP copy
// has no upstream. No repository URL or credential is supplied by IF Diary.
import { context } from './st.js';

export function folderOf(moduleUrl) {
    const path = new URL('../', moduleUrl).pathname;
    const match = path.match(/\/third-party\/([^/]+)\/$/);
    if (!match) return null;
    const name = decodeURIComponent(match[1]);
    return !name || /[\\/]/.test(name) || name === '.' || name === '..' ? null : name;
}

export async function installation(folder, request = fetch) {
    if (!folder) return null;
    const response = await request('/api/extensions/discover', { signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw Error('Không xác định được nơi cài IF Diary.');
    const entries = await response.json();
    const info = entries.find((e) => e.name === 'third-party/' + folder);
    if (!info || !['global', 'local'].includes(info.type)) return null;
    return { extensionName: folder, global: info.type === 'global' };
}

export async function gitAction(action, target, headers, request = fetch) {
    if (action !== 'update' && action !== 'version') throw Error('Thao tác không hợp lệ.');
    const response = await request('/api/extensions/' + action, {
        method: 'POST',
        headers,
        body: JSON.stringify(target),
        signal: AbortSignal.timeout(action === 'version' ? 20000 : 90000),
    });
    if (response.status === 403) throw Error('Tài khoản này chưa có quyền cập nhật bản cài dùng chung.');
    if (!response.ok)
        throw Error('SillyTavern chưa thể truy cập bản Git. Kiểm tra kết nối và log của server rồi thử lại.');
    const data = await response.json();
    if (typeof data.isUpToDate !== 'boolean') throw Error('SillyTavern trả về trạng thái không hợp lệ.');
    if (action === 'update') return data.isUpToDate ? 'current' : 'installed';
    if (!data.currentCommitHash || !data.remoteUrl) return 'manual';
    return data.isUpToDate ? 'current' : 'available';
}

const labels = {
    idle: 'Kiểm tra cập nhật IF Diary',
    checking: 'Đang kiểm tra cập nhật',
    current: 'Đã dùng bản mới nhất. Bấm để kiểm tra lại',
    manual: 'Xem cách cập nhật bản cài thủ công',
    available: 'Có bản mới. Cập nhật IF Diary',
    updating: 'Đang cập nhật IF Diary',
    installed: 'Đã tải bản mới. Tải lại trang để áp dụng',
    failed: 'Chưa kiểm tra được. Bấm để thử lại',
};
const manual =
    'Bản cài này không có nguồn Git. Hãy chép bản mới vào thư mục IF-Diary, hoặc cài qua Install extension của SillyTavern để cập nhật bằng nút này.';
const installed = 'Đã tải bản mới. Hãy lưu bản nháp và tải lại trang để áp dụng.';

export function mountUpdates(button, preview) {
    const folder = folderOf(import.meta.url);
    let state,
        target,
        lastCheck = 0;
    const set = (next) => {
        state = button.dataset.state = next;
        button.title = labels[next];
        button.setAttribute('aria-label', labels[next]);
        button.setAttribute('aria-busy', String(next === 'checking' || next === 'updating'));
        button.querySelector('span').textContent = next === 'available' ? 'Cập nhật' : '';
    };
    const notice = (body) => preview('Cập nhật IF Diary', body);
    const ask = () =>
        preview(
            'Cập nhật IF Diary?',
            'SillyTavern sẽ lấy bản mới trên nhánh đang cài' +
                (target.global ? ' cho tất cả tài khoản.' : '.') +
                ' Trang sẽ không tự tải lại để bạn có thể lưu bản nháp.',
            'Cập nhật',
            update,
        );
    const check = async (interactive) => {
        if (state === 'checking' || state === 'updating') return;
        if (state === 'installed') {
            if (interactive) notice(installed);
            return;
        }
        if (!interactive && Date.now() - lastCheck < 3600000) return;
        lastCheck = Date.now();
        set('checking');
        try {
            target = await installation(folder);
            set(target ? await gitAction('version', target, context().getRequestHeaders()) : 'manual');
            if (!interactive) return;
            if (state === 'available') ask();
            else notice(state === 'manual' ? manual : 'Bạn đang dùng bản mới nhất trên nhánh này.');
        } catch (err) {
            set('failed');
            if (interactive)
                notice(err.name === 'TimeoutError' ? 'Kiểm tra quá lâu. Hãy thử lại sau.' : err.message);
        }
    };
    async function update() {
        if (state !== 'available') return;
        set('updating');
        try {
            set(await gitAction('update', target, context().getRequestHeaders()));
            notice(state === 'installed' ? installed : 'Bạn đang dùng bản mới nhất trên nhánh này.');
        } catch (err) {
            set('failed');
            notice(
                err.name === 'TimeoutError'
                    ? 'Chưa xác nhận được kết quả. Kiểm tra lại phiên bản sau ít phút.'
                    : err.message,
            );
        }
    }
    set('idle');
    button.addEventListener('click', (event) => {
        // This button is inside ST's delegated inline-drawer-toggle.
        event.stopPropagation();
        if (state === 'available') ask();
        else void check(true);
    });
    // Do not fetch on every page load or on each chat change.
    if (typeof IntersectionObserver !== 'undefined') {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) void check(false);
        });
        observer.observe(button);
    }
}
