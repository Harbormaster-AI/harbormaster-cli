const test = require('node:test');
const assert = require('node:assert/strict');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');

const execFileAsync = promisify(execFile);
const { randomUUID } = require('node:crypto');

const modelName = "TestModel-" + randomUUID().substring(0, 8);

test('Model list', async () => {

    process.env.HM_CLI = null;
    const { stdout } = await execFileAsync(
      'node',
             [
                 'bin/hm.js',
                "model",
                "list",
                "--output",
                "json"
            ]
    );


    const result = JSON.parse(stdout);

    assert.ok(Array.isArray(result));
    assert.ok(result.length > 0);

    for (const model of result) {
        assert.ok(model.identity.id, 'Model id is missing.');
        assert.ok(model.identity.name, 'Model name is missing.');
    }

    process.env.HM_CLI = '1';
});

test('Model List on Keyword', async () => {

    process.env.HM_CLI = null;
    const { stdout } = await execFileAsync(
        'node',
        [
            'bin/hm.js',
            "model",
            "list",
            "--keyword",
            "Bank",
            "--output",
            "json"
        ]
    );

    const result = JSON.parse(stdout);

    assert.ok(Array.isArray(result));
    assert.ok(result.length > 0);

    for (const model of result) {
        assert.ok(model.identity.id, 'Model id is missing.');
        assert.ok(model.identity.name, 'Model name is missing.');
    }

    process.env.HM_CLI = '1';
});

test('Model Categories', async () => {

    process.env.HM_CLI = null;
    const { stdout } = await execFileAsync(
        'node',
        [
            'bin/hm.js',
            "model",
            "categories",
            "--output",
            "json"
        ]
    );


    assert.ok(stdout.length > 0, "Model categories list is empty.");

    process.env.HM_CLI = '1';
});

test('Model industries', async () => {
    process.env.HM_CLI = null;
    const { stdout } = await execFileAsync(
     'node',
        [
        'bin/hm.js',
        "model",
        "industries"
        ]
    );

    assert.ok(stdout.length > 0, "Model industries list is empty.");

    process.env.HM_CLI = '1';
});

test('Model download - No model', async () => {

    process.env.HM_CLI = 'null';

    const execution = execFileAsync(
        'node',
        [
            'bin/hm.js',
            'model',
            'download',
            'nonexistent',
            'test.yml'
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

    assert.match(output, /Model download failed.  Check model name and spelling./i, 'System downloaded a non-existent model');
});

test('Model upload - Non-existent', async () => {

    process.env.HM_CLI = 'null';

    const execution = execFileAsync(
        'node',
        [
            'bin/hm.js',
            'model',
            'upload',
            modelName,
            'test.yml'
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

    assert.match(output, /Model successfully uploaded/i, 'Model failed to upload.');
});

test('Model upload - Existent', async () => {

    process.env.HM_CLI = 'null';

    const execution = execFileAsync(
        'node',
        [
            'bin/hm.js',
            'model',
            'upload',
            modelName,
            'test.yml'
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

    assert.match(output, /Duplicate/i, 'Failed to identify a duplicate was being uploaded.');
});

test('Model delete - Unauthorized', async () => {

    process.env.HM_CLI = 'null';

    const execution = execFileAsync(
        'node',
        [
            'bin/hm.js',
            'model',
            'delete',
            'Treasury'
        ],
        {
            env: {
                ...process.env,
                HM_CLI: "false"
            },
            timeout: 15000
        }
    );

    process.env.HM_CLI = '1';

    // Respond to the confirmation prompt
    execution.child.stdin.write("y\n");
    execution.child.stdin.end();

    let output;

    try {
        const { stdout, stderr } = await execution;
        output = stdout + stderr;
    } catch (err) {
        // The CLI may return a non-zero exit code
        output = (err.stdout || "") + (err.stderr || "");
    }

    assert.match(output, /Unauthorized/i, 'An unauthorized user deleted a model.');
});


test('Model delete - Existing', async () => {

    process.env.HM_CLI = 'null';

    const execution = execFileAsync(
        'node',
        [
            'bin/hm.js',
            'model',
            'delete',
            modelName
        ],
        {
            env: {
                ...process.env,
                HM_CLI: "false"
            },
            timeout: 15000
        }
    );

    process.env.HM_CLI = '1';

    // Respond to the confirmation prompt
    execution.child.stdin.write("y\n");
    execution.child.stdin.end();

    let output;

    try {
        const { stdout, stderr } = await execution;
        output = stdout + stderr;
    } catch (err) {
        // The CLI may return a non-zero exit code
        output = (err.stdout || "") + (err.stderr || "");
    }

    assert.match(output, /deleted/i, 'Failed to delete the model.');
});
