const test = require('node:test');
const assert = require('node:assert/strict');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');

const execFileAsync = promisify(execFile);
let certificationIdentifier;
let systemId;

test('System Generate', async () => {

    const execution = execFileAsync(
        'cmd.exe',
        [
            '/c',
            'generate-accelerators.bat',
            'banking'
        ],
        {
            env: {
                ...process.env,
                HM_CLI: null
            }
        }
    );

    try {
        const { stdout, stderr } = await execution;
        output = stdout + stderr;
    } catch (err) {
        // The CLI may return a non-zero exit code
        output = (err.stdout || "") + (err.stderr || "");
    }

    assert.match(output, /certificationId/i, 'Generation output did not yield a certification Id');
});

test('System list', async () => {

    const execution = execFileAsync(
        'node',
        [
            'bin/hm.js',
            'system',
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

    for (const system of result) {
        systemId = system.identity.id;
        certificationIdentifier = system.certificationIdentifier;
        assert.ok(system.identity.id, 'System id not found.');
        assert.ok(system.identity.name, 'System name not found.');
    }
});

test('System certification', async () => {

    const execution = execFileAsync(
        'node',
        [
            'bin/hm.js',
            'system',
            'certification',
            certificationIdentifier,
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

    assert.ok(result.projectVerification.id,
        "Verification ID is missing");

    assert.ok(result.projectVerification.score > 80,
        "Verification score must exceed 80");

    assert.equal(result.projectVerification.status, "PASSED",
        "Verification did not pass");

    assert.ok(result.projectVerification.progressions.length > 0,
    "Verification must have at least one progression");

});