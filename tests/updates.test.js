import test from 'node:test';
import assert from 'node:assert/strict';
import { folderOf, installation, gitAction } from '../src/updates.js';

const response = (value) => ({ ok: true, json: async () => value });
const root = 'https://st.invalid/scripts/extensions/third-party/';
const local = { extensionName: 'IF Diary', global: false };

test('use the exact loaded folder and local/global scope', async () => {
    assert.equal(folderOf(root + 'IF%20Diary/src/updates.js?x=1'), 'IF Diary');
    assert.equal(folderOf(root + 'bad%2Ffolder/src/updates.js'), null);
    assert.equal(folderOf('https://st.invalid/src/updates.js'), null);
    const request = async (url) => {
        assert.equal(url, '/api/extensions/discover');
        return response([
            { type: 'local', name: 'third-party/IF Diary' },
            { type: 'global', name: 'third-party/IF-Diary-test' },
        ]);
    };
    assert.deepEqual(await installation('IF Diary', request), local);
    assert.deepEqual(await installation('IF-Diary-test', request), {
        extensionName: 'IF-Diary-test',
        global: true,
    });
    assert.equal(await installation('Diary', request), null);
});
test('distinguish a ZIP, a current checkout and a pending Git update', async () => {
    const calls = [];
    const headers = { 'Content-Type': 'application/json' };
    const send = (data) => async (url, options) => {
        calls.push(url);
        assert.equal(options.method, 'POST');
        assert.equal(options.headers, headers);
        assert.deepEqual(JSON.parse(options.body), local);
        return response(data);
    };
    const repo = { currentCommitHash: '0123456', remoteUrl: 'https://example.invalid/sample.git' };
    assert.equal(
        await gitAction(
            'version',
            local,
            headers,
            send({ isUpToDate: true, remoteUrl: '', currentCommitHash: '' }),
        ),
        'manual',
    );
    assert.equal(await gitAction('version', local, headers, send({ ...repo, isUpToDate: true })), 'current');
    assert.equal(
        await gitAction('version', local, headers, send({ ...repo, isUpToDate: false })),
        'available',
    );
    assert(calls.every((path) => path === '/api/extensions/version'));
    assert.equal(await gitAction('update', local, headers, send({ isUpToDate: false })), 'installed');
    assert.equal(calls.at(-1), '/api/extensions/update');
});
test('permission issues or malformed responses cannot report a successful update', async () => {
    await assert.rejects(
        gitAction('update', local, {}, async () => ({ ok: false, status: 403 })),
        /quyền/,
    );
    await assert.rejects(
        gitAction('update', local, {}, async () => response({})),
        /không hợp lệ/,
    );
    await assert.rejects(
        gitAction('version', local, {}, async () => ({ ok: false, status: 500 })),
        /truy cập/,
    );
});
