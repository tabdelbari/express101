import request from 'supertest';
import app from '../app';

describe('GET /', () => {
  it('should return 200 and Task Manager API message', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Task Manager API');
  });
});