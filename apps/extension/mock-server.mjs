import http from 'node:http';

http.createServer((req, res) => {
    if (req.method === 'POST' && req.url === '/api/pages') {
        let raw = '';
        req.on('data', (c) => (raw += c));
        req.on('end', () => {
    res.setHeader('Content-Type', 'application/json');
    if (req.headers.authorization !== 'Bearer test-token') {
        res.statusCode = 401;
        return res.end(JSON.stringify({ error: { code: 'UNAUTHORIZED', message: 'Token salah' } }));
    }
        const body = JSON.parse(raw);
        console.log('Diterima:', body.url, '| judul:', body.title, '| panjang teks:', body.text?.length ?? 0);
        res.statusCode = 201;
        res.end(JSON.stringify({ id: 'mock-id', status: 'pending' }));
    });
    return;
}
    res.statusCode = 404;
    res.end();
}).listen(4000, () => console.log('Mock API di http://localhost:4000'));