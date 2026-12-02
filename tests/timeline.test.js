import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const schemaDir = path.join(rootDir, 'schema');
const examplesDir = path.join(rootDir, 'examples', 'timelines');
const readJson = (file) => JSON.parse(readFileSync(file, 'utf-8'));

const ajv = new Ajv2020({ strict: false, allErrors: true });
addFormats(ajv);
for (const file of readdirSync(schemaDir).filter((name) => name.endsWith('.json'))) {
    ajv.addSchema(readJson(path.join(schemaDir, file)));
}
const validateTimeline = ajv.getSchema(readJson(path.join(schemaDir, 'calm-timeline.json')).$id);

const examples = readdirSync(examplesDir)
    .filter((name) => name.endsWith('.json'))
    .map((name) => [name, readJson(path.join(examplesDir, name))]);
const branching = readJson(path.join(examplesDir, 'branching.timeline.json'));

function withMoment(timeline, index, changes) {
    const copy = structuredClone(timeline);
    Object.assign(copy.moments[index], changes);
    return copy;
}

test('every timeline example is valid against calm-timeline.json', () => {
    assert.ok(examples.length > 0, 'no examples found');
    for (const [name, example] of examples) {
        assert.equal(example.$schema, validateTimeline.schema.$id, name);
        assert.ok(validateTimeline(example), `${name}: ${JSON.stringify(validateTimeline.errors)}`);
    }
});

test('a 1.3 timeline without the new properties is still valid', () => {
    const legacy = structuredClone(branching);
    for (const moment of legacy.moments) {
        delete moment.predecessor;
        delete moment['decision-status'];
        delete moment['decision-reason'];
    }
    assert.ok(validateTimeline(legacy), JSON.stringify(validateTimeline.errors));
});

test('decision-status accepts only proposed, chosen, rejected and superseded', () => {
    for (const status of ['draft', 'accepted', 'Chosen', '', 1]) {
        assert.equal(validateTimeline(withMoment(branching, 3, { 'decision-status': status })), false, JSON.stringify(status));
    }
});

test('predecessor and decision-reason must be strings', () => {
    assert.equal(validateTimeline(withMoment(branching, 1, { predecessor: ['v1-monolith'] })), false);
    assert.equal(validateTimeline(withMoment(branching, 4, { 'decision-reason': { text: 'cost' } })), false);
});
