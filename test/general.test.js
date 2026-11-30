const test = require('node:test');
const assert = require('node:assert/strict');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');

const execFileAsync = promisify(execFile);

test('Validate version', async () => {

    const { stdout } = await execFileAsync(
                "node",
                [
        'bin/hm.js',
        "version"
        ]
    );


    assert.ok(stdout.length > 0, 'No version.');
});


test('Assign the states of the configuration', async () => {

    let execution = await execFileAsync(
     'node',
        [
            'bin/hm.js',
            "config",
            "set",
            "--endpoint",
            "http://localhost"
        ],
        {
            timeout: 15000
        }
    );

    try {
        const { stdout, stderr } = await execution;
        output = stdout + stderr;
    } catch (err) {
        // The CLI may return a non-zero exit code
        output = (err.stdout || "") + (err.stderr || "");
    }

    assert.match(output, /Config for endpoint set to/i, 'Endpoint config not found.');

    execution = await execFileAsync(
        'node',
        [
            'bin/hm.js',
            "config",
            "set",
            "--output",
            "pretty"
        ]
    );

    try {
        const { stdout, stderr } = await execution;
        output = stdout + stderr;
    } catch (err) {
        // The CLI may return a non-zero exit code
        output = (err.stdout || "") + (err.stderr || "");
    }

    assert.match(output, /Config for output set to pretty/i, 'Pretty output config not discovered.');

     execution = await execFileAsync(
        'node',
        [
            'bin/hm.js',
            "config",
            "set",
            "--quiet",
            "false"
        ]
    );
    try {
        const { stdout, stderr } = await execution;
        output = stdout + stderr;
    } catch (err) {
        // The CLI may return a non-zero exit code
        output = (err.stdout || "") + (err.stderr || "");
    }
    assert.match(output, /Config for quiet set to false/i, 'False quiet not found');
});

test('Check the assignments of the configuration', async () => {

    let execution = await execFileAsync(
        'node',
        [
            'bin/hm.js',
            "config",
            "show"
        ],
        {
            timeout: 60000
        }
    );

    try {
        const { stdout, stderr } = await execution;
        output = stdout + stderr;
    } catch (err) {
        // The CLI may return a non-zero exit code
        output = (err.stdout || "") + (err.stderr || "");
    }

    assert.match(output, /localhost/i, 'Endpoint not set to localhost');
    assert.match(output, /pretty/i, 'Output not set to pretty');
    assert.match(output, /false/i, 'Quiet output not set to false.');

});
