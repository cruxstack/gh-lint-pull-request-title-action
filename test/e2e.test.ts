import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { runAction } from './helpers/action.ts';

describe('action', () => {
  it('sets outputs for a valid title', async () => {
    const result = await runAction({ 'pr-title': 'feat(api)!: drop v1' });
    assert.equal(result.code, 0, result.stdout + result.stderr);
    assert.deepEqual(result.outputs, { 'title-type': 'feat', 'title-scope': 'api', 'title-breaking': 'true', 'title-subject': 'drop v1' });
    assert.match(result.stdout, /Title 'feat\(api\)!: drop v1' follows Conventional Commits/);
  });

  it('fails the step for an invalid title', async () => {
    const result = await runAction({ 'pr-title': 'Update stuff' });
    assert.equal(result.code, 1);
    assert.deepEqual(result.outputs, {});
    assert.match(result.stdout, /^::error::pull request title 'Update stuff' must look like/m);
  });
});
