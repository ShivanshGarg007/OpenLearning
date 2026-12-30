const SENTINEL_URL = 'https://secret-project-ref.supabase.co';
const SENTINEL_ANON_KEY = 'sb_publishable_secret_test_key_do_not_leak';
const SENTINEL_SERVICE_KEY = 'sb_secret_service_role_do_not_leak';
const SENTINEL_PG_DSN = 'postgresql://postgres:supersecretpw@db.secret.supabase.co:5432/postgres';

process.env.SUPABASE_URL = SENTINEL_URL;
process.env.SUPABASE_KEY = SENTINEL_ANON_KEY;
process.env.SUPABASE_SERVICE_ROLE_KEY = SENTINEL_SERVICE_KEY;

jest.mock('dotenv', () => ({ config: jest.fn() }));

const mockAbortSignal = jest.fn();
const mockLimit = jest.fn();
const mockSelect = jest.fn();
const mockFrom = jest.fn();

jest.mock('@supabase/supabase-js', () => ({
    createClient: jest.fn(() => ({
        from: mockFrom,
        auth: {
            signUp: jest.fn(),
            signInWithPassword: jest.fn(),
            signInWithOAuth: jest.fn(),
            getUser: jest.fn(),
        },
    })),
}));

const request = require('supertest');
const app = require('./server');

function setupQueryChain(executor) {
    mockFrom.mockImplementation(() => ({
        select: (...selectArgs) => {
            mockSelect(...selectArgs);
            return {
                limit: (...limitArgs) => {
                    mockLimit(...limitArgs);
                    return {
                        abortSignal: (signal) => {
                            mockAbortSignal(signal);
                            return executor(signal);
                        },
                        then: (onFulfilled, onRejected) =>
                            Promise.resolve(executor()).then(onFulfilled, onRejected),
                    };
                },
            };
        },
    }));
}

function assertNoSecretsInString(text) {
    expect(text).not.toContain(SENTINEL_URL);
    expect(text).not.toContain(SENTINEL_ANON_KEY);
    expect(text).not.toContain(SENTINEL_SERVICE_KEY);
    expect(text).not.toContain(SENTINEL_PG_DSN);
    expect(text).not.toContain('supersecretpw');
}

describe('Health endpoints', () => {
    let infoSpy;
    let errorSpy;

    beforeEach(() => {
        jest.clearAllMocks();
        infoSpy = jest.spyOn(console, 'info').mockImplementation(() => {});
        errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        jest.useRealTimers();
        infoSpy.mockRestore();
        errorSpy.mockRestore();
    });

    test('GET /health returns 200 liveness without querying Supabase', async () => {
        const res = await request(app).get('/health');

        expect(res.status).toBe(200);
        expect(res.headers['cache-control']).toBe('no-store');
        expect(res.body).toEqual({
            status: 'ok',
            service: 'backend',
            timestamp: expect.any(String),
        });
        expect(Number.isNaN(Date.parse(res.body.timestamp))).toBe(false);
        expect(mockFrom).not.toHaveBeenCalled();
    });

    test('GET /health/db executes read-only SELECT on roadmaps and returns 200 connected', async () => {
        setupQueryChain(() => Promise.resolve({ data: [], error: null, status: 200 }));

        const res = await request(app).get('/health/db');

        expect(res.status).toBe(200);
        expect(res.headers['cache-control']).toBe('no-store');
        expect(Object.keys(res.body).sort()).toEqual(['database', 'status', 'timestamp']);
        expect(res.body.status).toBe('ok');
        expect(res.body.database).toBe('connected');
        expect(JSON.stringify(res.body)).toContain('connected');
        expect(Number.isNaN(Date.parse(res.body.timestamp))).toBe(false);

        expect(mockFrom).toHaveBeenCalledWith('roadmaps');
        expect(mockSelect).toHaveBeenCalledWith('id');
        expect(mockLimit).toHaveBeenCalledWith(1);
        expect(mockAbortSignal).toHaveBeenCalledTimes(1);

        expect(infoSpy).toHaveBeenCalledTimes(1);
        const logEntry = JSON.parse(infoSpy.mock.calls[0][0]);
        expect(logEntry.event).toBe('db_health_check');
        expect(logEntry.outcome).toBe('ok');
        expect(typeof logEntry.durationMs).toBe('number');
    });

    test('GET /health/db returns 503 on database connection failure without exposing sensitive info', async () => {
        setupQueryChain(() => Promise.resolve({
            data: null,
            status: 0,
            error: {
                message: `TypeError: fetch failed for ${SENTINEL_URL} with ${SENTINEL_PG_DSN}`,
                details: `Stack trace containing ${SENTINEL_SERVICE_KEY}`,
                code: '',
            },
        }));

        const res = await request(app).get('/health/db');

        expect(res.status).toBe(503);
        expect(res.headers['cache-control']).toBe('no-store');
        expect(res.body).toEqual({
            status: 'error',
            database: 'unavailable',
        });

        assertNoSecretsInString(JSON.stringify(res.body));
        expect(errorSpy).toHaveBeenCalledTimes(1);
        const rawLog = errorSpy.mock.calls[0][0];
        assertNoSecretsInString(rawLog);
        const logEntry = JSON.parse(rawLog);
        expect(logEntry.outcome).toBe('connection_failure');
    });

    test('GET /health/db returns 503 on Supabase PostgREST/SQL error without exposing internal details', async () => {
        setupQueryChain(() => Promise.resolve({
            data: null,
            status: 404,
            error: {
                code: 'PGRST205',
                message: "Could not find the table 'public.roadmaps' in the schema cache",
                details: SENTINEL_URL,
            },
        }));

        const res = await request(app).get('/health/db');

        expect(res.status).toBe(503);
        expect(res.body).toEqual({
            status: 'error',
            database: 'unavailable',
        });

        assertNoSecretsInString(JSON.stringify(res.body));
        expect(errorSpy).toHaveBeenCalledTimes(1);
        const rawLog = errorSpy.mock.calls[0][0];
        assertNoSecretsInString(rawLog);
        const logEntry = JSON.parse(rawLog);
        expect(logEntry.outcome).toBe('query_error');
        expect(logEntry.code).toBe('PGRST205');
        expect(logEntry.httpStatus).toBe(404);
    });

    test('GET /health/db returns 503 and aborts query on timeout', async () => {
        jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate', 'hrtime', 'performance'] });

        let capturedSignal;
        let markQueryStarted;
        const queryStarted = new Promise((resolve) => {
            markQueryStarted = resolve;
        });

        setupQueryChain((signal) => {
            capturedSignal = signal;
            markQueryStarted();
            return new Promise(() => {}); // hangs until aborted/timed out
        });

        // .then() triggers Supertest execution immediately (Request is lazy otherwise)
        const reqPromise = request(app).get('/health/db').then((r) => r);
        await queryStarted;
        await jest.advanceTimersByTimeAsync(5000);
        const res = await reqPromise;

        expect(capturedSignal.aborted).toBe(true);
        expect(res.status).toBe(503);
        expect(res.body).toEqual({
            status: 'error',
            database: 'unavailable',
        });

        expect(errorSpy).toHaveBeenCalledTimes(1);
        const logEntry = JSON.parse(errorSpy.mock.calls[0][0]);
        expect(logEntry.outcome).toBe('timeout');
        expect(logEntry.timeoutMs).toBe(5000);
    });

    test('GET /health/db returns 503 on unexpected rejected exception without leaking secrets', async () => {
        setupQueryChain(() => Promise.reject(
            new Error(`Unexpected failure at ${SENTINEL_PG_DSN} key=${SENTINEL_SERVICE_KEY}`)
        ));

        const res = await request(app).get('/health/db');

        expect(res.status).toBe(503);
        expect(res.body).toEqual({
            status: 'error',
            database: 'unavailable',
        });

        assertNoSecretsInString(JSON.stringify(res.body));
        expect(errorSpy).toHaveBeenCalledTimes(1);
        const rawLog = errorSpy.mock.calls[0][0];
        assertNoSecretsInString(rawLog);
        const logEntry = JSON.parse(rawLog);
        expect(logEntry.outcome).toBe('unexpected_error');
        expect(logEntry.errorName).toBe('Error');
    });

    test('GET /health/db returns 503 when query builder throws synchronously', async () => {
        mockFrom.mockImplementation(() => {
            throw new TypeError(`Sync failure with ${SENTINEL_ANON_KEY}`);
        });

        const res = await request(app).get('/health/db');

        expect(res.status).toBe(503);
        expect(res.body).toEqual({
            status: 'error',
            database: 'unavailable',
        });
        assertNoSecretsInString(JSON.stringify(res.body));
        expect(errorSpy).toHaveBeenCalledTimes(1);
        assertNoSecretsInString(errorSpy.mock.calls[0][0]);
        const logEntry = JSON.parse(errorSpy.mock.calls[0][0]);
        expect(logEntry.outcome).toBe('unexpected_error');
        expect(logEntry.errorName).toBe('TypeError');
    });

    test('GET /health/db prevents overlapping DB queries while allowing subsequent requests', async () => {
        const express = require('express');
        let entered = 0;
        let markBothEntered;
        const bothEntered = new Promise((resolve) => {
            markBothEntered = resolve;
        });

        const wrapper = express();
        wrapper.use((req, res, next) => {
            entered += 1;
            if (entered === 2) markBothEntered();
            next();
        }, app);

        let resolveQuery;
        setupQueryChain(() => new Promise((resolve) => {
            resolveQuery = resolve;
        }));

        const req1 = request(wrapper).get('/health/db').then((r) => r);
        const req2 = request(wrapper).get('/health/db').then((r) => r);

        await bothEntered;
        // Let req2 synchronously enter runDatabaseHealthCheck after passing wrapper middleware
        await new Promise((r) => setImmediate(r));

        resolveQuery({ data: [], error: null, status: 200 });

        const [res1, res2] = await Promise.all([req1, req2]);
        expect(res1.status).toBe(200);
        expect(res2.status).toBe(200);
        expect(mockFrom).toHaveBeenCalledTimes(1);

        // Sequential request after completion triggers a fresh DB query
        setupQueryChain(() => Promise.resolve({ data: [], error: null, status: 200 }));
        const res3 = await request(app).get('/health/db');
        expect(res3.status).toBe(200);
        expect(mockFrom).toHaveBeenCalledTimes(2);
    });

    test('GET /health/db returns 503 gracefully when Supabase env config is missing', async () => {
        let unconfiguredApp;
        jest.isolateModules(() => {
            const prevUrl = process.env.SUPABASE_URL;
            const prevKey = process.env.SUPABASE_KEY;
            delete process.env.SUPABASE_URL;
            delete process.env.SUPABASE_KEY;

            unconfiguredApp = require('./server');

            process.env.SUPABASE_URL = prevUrl;
            process.env.SUPABASE_KEY = prevKey;
        });

        const liveness = await request(unconfiguredApp).get('/health');
        expect(liveness.status).toBe(200);

        const dbHealth = await request(unconfiguredApp).get('/health/db');
        expect(dbHealth.status).toBe(503);
        expect(dbHealth.body).toEqual({
            status: 'error',
            database: 'unavailable',
        });
    });
});
