const test = require('node:test');
const assert = require('node:assert/strict');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');

const execFileAsync = promisify(execFile);

test('Blueprint list', async () => {

    const execution = execFileAsync(
        'node',
        [
            'bin/hm.js',
            'blueprint',
            'list',
            '--output',
            'json'
        ],
        {
            env: {
                ...process.env,
                HM_CLI: null
            }
        }
    );

    const { stdout } = await execution;

    const result = JSON.parse(stdout);

    assert.ok(Array.isArray(result));
    assert.ok(result.length > 0);

    for (const blueprint of result) {
        assert.ok(blueprint.identity.id, 'Blueprint identifier is missing.');
        assert.ok(blueprint.identity.name, 'Blueprint name is missing');
    }
});

test('Blueprint profile - Non-existent', async () => {

    process.env.HM_CLI = 'null';

    const execution = execFileAsync(
        'node',
        [
            'bin/hm.js',
            'blueprint',
            'profile',
            'foo',
        ],
        {
            env: {
                ...process.env,
                HM_CLI: "false"
            }
        }
    );

    process.env.HM_CLI = '1';

    try {
        const { stdout, stderr } = await execution;
        output = stdout + stderr;
    } catch (err) {
        // The CLI may return a non-zero exit code
        output = (err.stdout || "") + (err.stderr || "");
    }

    assert.match(output, /No profile found for foo/i);
});

test('Blueprint profile - Existent', async () => {

    process.env.HM_CLI = null;

    const execution = execFileAsync(
        'node',
        [
            'bin/hm.js',
            'blueprint',
            'profile',
            'ASP.NET-10',
        ],
        {
            env: {
                ...process.env,
                HM_CLI: "false"
            }
        }
    );

    process.env.HM_CLI = '1';

    try {
        const { stdout, stderr } = await execution;
        output = stdout + stderr;
    } catch (err) {
        // The CLI may return a non-zero exit code
        output = (err.stdout || "") + (err.stderr || "");
    }

    assert.match(output, /Certification/i, 'No certification data downloaded.');
});

test('Blueprint inputs - Non-existent', async () => {

    process.env.HM_CLI = null;

    const execution = execFileAsync(
        'node',
        [
            'bin/hm.js',
            'blueprint',
            'profile',
            'foo',
        ],
        {
            env: {
                ...process.env,
                HM_CLI: "false"
            }
        }
    );

    process.env.HM_CLI = '1';

    try {
        const { stdout, stderr } = await execution;
        output = stdout + stderr;
    } catch (err) {
        // The CLI may return a non-zero exit code
        output = (err.stdout || "") + (err.stderr || "");
    }

    assert.match(output, /No profile found for foo./i, 'Failed to notify no blueprint was found.');
});

test('Blueprint inputs - Existent', async () => {

    process.env.HM_CLI = 'null';

    const execution = execFileAsync(
        'node',
        [
            'bin/hm.js',
            'blueprint',
            'inputs',
            'ASP.NET-10',
        ],
        {
            env: {
                ...process.env,
                HM_CLI: "false"
            }
        }
    );

    process.env.HM_CLI = '1';

    try {
        const { stdout, stderr } = await execution;
        output = stdout + stderr;
    } catch (err) {
        // The CLI may return a non-zero exit code
        output = (err.stdout || "") + (err.stderr || "");
    }

    assert.match(output, /author/i, 'Inputs not discovered.');
});
