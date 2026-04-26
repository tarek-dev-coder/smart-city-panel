process.env.NODE_ENV = 'test';

const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../server');

let server;
let baseUrl;

test.before(async () => {
    server = app.listen(0);
    await new Promise((resolve) => {
        server.once('listening', resolve);
    });

    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
});

test.after(async () => {
    if (!server) {
        return;
    }

    await new Promise((resolve, reject) => {
        server.close((error) => {
            if (error) {
                reject(error);
                return;
            }

            resolve();
        });
    });
});

test('GET / returns the index page', async () => {
    const response = await fetch(`${baseUrl}/`);
    const body = await response.text();

    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type') || '', /text\/html/);
    assert.match(body, /AI Control Center/);
    assert.match(body, /Traffic Prediction/);
});

test('GET /api returns API information', async () => {
    const response = await fetch(`${baseUrl}/api`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.version, '1.0');
    assert.equal(body.frontend, '/');
    assert.equal(body.endpoints.traffic, '/api/traffic?admin=true');
});

test('GET /api/traffic denies access without admin=true', async () => {
    const response = await fetch(`${baseUrl}/api/traffic`);
    const body = await response.json();

    assert.equal(response.status, 403);
    assert.equal(body.error, 'Forbidden');
});

test('GET /api/traffic?admin=true returns data', async () => {
    const response = await fetch(`${baseUrl}/api/traffic?admin=true`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(body));
    assert.ok(body.length > 0);
});

test('GET /api/energy denies access without admin=true', async () => {
    const response = await fetch(`${baseUrl}/api/energy`);
    const body = await response.json();

    assert.equal(response.status, 403);
    assert.equal(body.error, 'Forbidden');
});

test('GET /api/energy?admin=true returns data', async () => {
    const response = await fetch(`${baseUrl}/api/energy?admin=true`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(body));
    assert.ok(body.length > 0);
});

test('GET /api/traffic/analytics?admin=true returns traffic analytics', async () => {
    const response = await fetch(`${baseUrl}/api/traffic/analytics?admin=true`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.averageTraffic, 2089.4);
    assert.equal(body.peakHour, '18:00');
    assert.deepEqual(body.peakHours, ['18:00']);
    assert.equal(body.peakVehicleCount, 3567);
    assert.equal(body.insight, 'Most crowded time is 18:00');
});

test('GET /api/security denies access without admin=true', async () => {
    const response = await fetch(`${baseUrl}/api/security`);
    const body = await response.json();

    assert.equal(response.status, 403);
    assert.equal(body.error, 'Forbidden');
});

test('GET /api/security?admin=true returns data', async () => {
    const response = await fetch(`${baseUrl}/api/security?admin=true`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(body));
    assert.ok(body.length > 0);
});

test('GET /api/threats returns threats', async () => {
    const response = await fetch(`${baseUrl}/api/threats`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(body));
    assert.ok(body.length > 0);
});

test('POST /api/classify-threat classifies a threat via practical 04 endpoint', async () => {
    const response = await fetch(`${baseUrl}/api/classify-threat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            type: 'network',
            source: 'gateway',
            frequency: 12,
            description: 'Possible malware attack'
        })
    });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.level, 'critical');
    assert.equal(typeof body.anomalyDetected, 'boolean');
});

test('GET /api/predict-traffic returns usage help without parameters', async () => {
    const response = await fetch(`${baseUrl}/api/predict-traffic`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.method.post, '/api/predict-traffic');
    assert.match(body.method.get, /hour=8/);
});

test('GET /api/predict-traffic with query params returns a prediction', async () => {
    const response = await fetch(`${baseUrl}/api/predict-traffic?hour=8&vehicles=120&weather=cloudy`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.prediction, 'Medium');
    assert.deepEqual(body.input, {
        hour: 8,
        vehicles: 120,
        weather: 'cloudy'
    });
});

test('POST /api/predict-traffic returns a prediction', async () => {
    const response = await fetch(`${baseUrl}/api/predict-traffic`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            hour: 8,
            vehicles: 120,
            weather: 'cloudy'
        })
    });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.prediction, 'Medium');
    assert.deepEqual(body.input, {
        hour: 8,
        vehicles: 120,
        weather: 'cloudy'
    });
});

test('POST /api/predict-traffic detects low traffic late at night', async () => {
    const response = await fetch(`${baseUrl}/api/predict-traffic`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            hour: 22,
            vehicles: 90,
            weather: 'sunny'
        })
    });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.prediction, 'Low');
});

test('POST /api/predict-traffic detects high traffic during rush hour in bad weather', async () => {
    const response = await fetch(`${baseUrl}/api/predict-traffic`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            hour: 8,
            vehicles: 130,
            weather: 'rainy'
        })
    });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.prediction, 'High');
});

test('POST /api/predict-traffic rejects an invalid payload', async () => {
    const response = await fetch(`${baseUrl}/api/predict-traffic`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            hour: 25,
            vehicles: 120,
            weather: 'foggy'
        })
    });
    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.error, 'Bad Request');
});
