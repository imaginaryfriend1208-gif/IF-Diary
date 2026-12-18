import test from 'node:test';
import assert from 'node:assert/strict';
import {
    approve,
    checkDraft,
    covered,
    editCurrent,
    makeSource,
    newBook,
    resetBook,
    reconcile,
    restore,
    selection,
    suggest,
    toReveal,
    budget,
    diffLines,
} from '../src/book.js';

const makeChat = (n = 150) => Array.from({ length: n }, (_, i) => ({ name: 'A', mes: 'Message ' + i }));
function add(b, c, lo, hi, text) {
    const source = makeSource(b, c, selection(c, b.active, lo, hi).indices, b.mode);
    return approve(b, source, c, text);
}
function fixture(single = false) {
    const c = makeChat();
    let b = newBook('root');
    if (!single) b = add(b, c, 0, 55, 'Who is she?');
    b = add(b, c, 0, 100, 'Abby');
    for (let i = 0; i <= 100; i++) {
        c[i].is_system = true;
        c[i].extra = { ifDiary: { hidden: true } };
    }
    return { c, b };
}

for (const [single, end, head, show] of [
    [true, 110, 100, 0],
    [true, 98, -1, 99],
    [false, 110, 100, 0],
    [false, 100, 100, 0],
    [false, 98, 55, 43],
    [false, 55, 55, 0],
    [false, 54, -1, 55],
]) {
    test('branch at ' + end + ' / ' + (single ? 'single' : 'incremental'), () => {
        const { b, c } = fixture(single);
        const branch = c.slice(0, end + 1),
            snap = JSON.stringify(b);
        const x = reconcile(b, 'fork', branch);
        assert.equal(covered(x.book.active).at(-1) ?? -1, head);
        assert.equal(x.reveal.length, show);
        assert.notEqual(b.id, x.book.id);
        assert.equal(JSON.stringify(b), snap);
        if (end < 100) assert(!JSON.stringify(x.book).includes('Abby'));
        const copy = add(x.book, makeChat(), head + 1, 120, 'fresh');
        if (end < 100) assert(!JSON.stringify(copy).includes('Abby'));
    });
}
test('manual visibility is respected, branch edit stays local', () => {
    const { b, c } = fixture();
    delete c[70].extra.ifDiary;
    const fork = reconcile(b, 'fork', c.slice(0, 99));
    assert.equal(fork.reveal.length, 42);
    assert(!fork.reveal.includes(70));
    const edited = editCurrent(fork.book, fork.book.active.id, 'New', c);
    assert.equal(edited.active.text, 'New');
    assert.equal(b.history[0].text, 'Who is she?');
    assert.throws(() => editCurrent(b, b.history[0].id, 'Oops', c));
});
test('starting over discards every version and pin only in this chat', () => {
    const { b, c } = fixture();
    b.pins = ['N001'];
    b.enabled = false;
    b.mode = 'gm';
    delete c[70].extra.ifDiary;
    const fresh = resetBook(b);
    assert.notEqual(fresh.id, b.id);
    assert.deepEqual(fresh, { ...newBook('root', 'gm'), id: fresh.id, enabled: false });
    assert.equal(b.history.length, 1);
    assert.equal(b.active.number, 2);
    assert(!toReveal(fresh, c).includes(70));
    assert.equal(toReveal(fresh, c).length, 100);
    assert.deepEqual(suggest(c, fresh.active), [0, 55]);
    assert.equal(reconcile(fresh, 'fork', c).book.active, null);
});
test('restore preserves history and fork skips abandoned future', () => {
    const { b, c } = fixture();
    const rolled = restore(b, b.history[0].id, c);
    assert.equal(rolled.history.length, 2);
    assert.equal(toReveal(rolled, c).length, 45);
    assert.equal(rolled.active.number, 3);
    const fork = reconcile(rolled, 'other', c);
    assert(!JSON.stringify(fork.book).includes('Abby'));
});
test('edited source or swipe invalidates draft and dependent snapshots', () => {
    for (const change of [{ mes: 'Different' }, { swipe_id: 2 }]) {
        const { b, c } = fixture();
        const draft = makeSource(b, c, [101, 102], b.mode);
        assert.throws(() => checkDraft(newBook('another'), draft, c));
        Object.assign(c[90], change);
        assert.throws(() => checkDraft(b, draft, c));
        assert.equal(reconcile(b, 'root', c).book.active.text, 'Who is she?');
    }
});
test('noncontiguous ranges, inclusive ends and overlaps', () => {
    const c = makeChat();
    const b = add(newBook('root'), c, 0, 55, 'One');
    assert.equal(covered(b.active).length, 56);
    const selected = selection(c, b.active, 51, 100);
    assert.deepEqual(selected.spans, [[56, 100]]);
    assert.equal(selected.overlap, 5);
    const after = add(b, c, 60, 100, 'Two');
    assert.deepEqual(suggest(c, after.active), [56, 59]);
    assert.deepEqual(selection(c, after.active, 0, 102).spans, [
        [56, 59],
        [101, 102],
    ]);
    for (const [lo, hi] of [
        [-1, 0],
        [0, 150],
        [6, 4],
        [0.1, 4],
    ])
        assert.throws(() => selection(c, null, lo, hi));
});
test('budget and diff', () => {
    assert.equal(budget(100000, 12000, 64000), 52000);
    assert.equal(budget(100000, 12000, 128000), 100000);
    assert.throws(() => budget(100000, 0, 0));
    assert.deepEqual(
        diffLines('a\nb', 'a\nc').map((o) => o.op),
        [' ', '-', '+'],
    );
});
