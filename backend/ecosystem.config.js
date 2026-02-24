module.exports = {
    apps: [
        {
            name: 'qr-backend',
            script: 'node_modules/ts-node/dist/bin.js',
            args: 'index.ts',
            instances: 1,
            autorestart: true,
            watch: false,
            max_memory_restart: '1G',
            env: {
                NODE_ENV: 'development',
            },
            env_production: {
                NODE_ENV: 'production',
                PORT: 5001,
            }
        }
    ]
};
