module.exports = {
    apps: [
        {
            name: 'niramya-api',
            script: 'src/app.js',
            env_production: {
                NODE_ENV: 'production',
            },
            env_development: {
                NODE_ENV: 'development',
            },
            // restart on crash, with exponential backoff
            autorestart: true,
            max_restarts: 10,
            restart_delay: 3000,
            // optional: restart if memory exceeds 500MB
            max_memory_restart: '500M',
        },
    ],
};
