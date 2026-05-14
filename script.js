(function() {
    'use strict';

    // ============================================================
    // CONFIGURATION
    // ============================================================
    const CONFIG = {
        WIDTH: 400,
        HEIGHT: 600,
        GRAVITY: 0.25,
        JUMP_FORCE: -5.5,
        PIPE_WIDTH: 52,
        PIPE_GAP_MIN: 150,
        PIPE_GAP_MAX: 210,
        PIPE_SPEED_INITIAL: 2,
        PIPE_SPEED_MAX: 5,
        PIPE_SPEED_INCREMENT: 0.0005,
        PIPE_SPAWN_INTERVAL: 120,
        BIRD_X: 80,
        BIRD_WIDTH: 34,
        BIRD_HEIGHT: 24,
        GROUND_HEIGHT: 80,
        MAX_ROTATION: 25,
        MIN_ROTATION: -90,
        BOSS_ACTIVATE_SCORE: 20,
        BOSS_HP: 8,
        BOSS_WIDTH: 120,
        BOSS_HEIGHT: 160,
        BOSS_X_OFFSET: 140,
    };

    // ============================================================
    // DOM REFS
    // ============================================================
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const startScreen = document.getElementById('startScreen');
    const gameOverScreen = document.getElementById('gameOverScreen');
    const finalScoreEl = document.getElementById('finalScore');
    const bestScoreEl = document.getElementById('bestScore');
    const startBtn = document.getElementById('startBtn');
    const restartBtn = document.getElementById('restartBtn');
    const birdPreviewCanvas = document.getElementById('birdPreview');
    const birdPreviewCtx = birdPreviewCanvas.getContext('2d');
    const bossUI = document.getElementById('bossUI');
    const bossBarFill = document.getElementById('bossBarFill');
    const bossPhaseLabel = document.getElementById('bossPhaseLabel');
    const warningText = document.getElementById('warningText');
    const rocketIcon = document.getElementById('rocketIcon');

    // ============================================================
    // CANVAS SIZING
    // ============================================================
    function resizeCanvas() {
        const container = document.getElementById('gameContainer');
        const maxW = container.clientWidth;
        const maxH = container.clientHeight;
        const scale = Math.min(maxW / CONFIG.WIDTH, maxH / CONFIG.HEIGHT);
        canvas.width = CONFIG.WIDTH;
        canvas.height = CONFIG.HEIGHT;
        canvas.style.width = Math.floor(CONFIG.WIDTH * scale) + 'px';
        canvas.style.height = Math.floor(CONFIG.HEIGHT * scale) + 'px';
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // ============================================================
    // PIXEL ART SPRITE GENERATORS
    // ============================================================
    function generateBirdSprites() {
        const sprites = [];
        for (let f = 0; f < 3; f++) {
            const c = document.createElement('canvas');
            c.width = CONFIG.BIRD_WIDTH;
            c.height = CONFIG.BIRD_HEIGHT;
            const cx = c.getContext('2d');
            drawBird(cx, f);
            sprites.push(c);
        }
        return sprites;
    }

    function drawBird(context, wingFrame) {
        const p = 2;
        context.fillStyle = '#f5c842';
        context.fillRect(4*p, 2*p, 9*p, 8*p);
        context.fillRect(3*p, 3*p, 11*p, 6*p);
        context.fillStyle = '#f5d872';
        context.fillRect(4*p, 6*p, 8*p, 3*p);
        context.fillStyle = '#d4a017';
        if (wingFrame === 0) {
            context.fillRect(6*p, 1*p, 5*p, 3*p);
            context.fillRect(7*p, 0*p, 3*p, 2*p);
        } else if (wingFrame === 1) {
            context.fillRect(6*p, 3*p, 5*p, 3*p);
        } else {
            context.fillRect(6*p, 6*p, 5*p, 3*p);
            context.fillRect(7*p, 8*p, 3*p, 2*p);
        }
        context.fillStyle = '#fff';
        context.fillRect(10*p, 2*p, 3*p, 3*p);
        context.fillStyle = '#222';
        context.fillRect(11*p, 3*p, 2*p, 2*p);
        context.fillStyle = '#e85d04';
        context.fillRect(13*p, 4*p, 4*p, 2*p);
        context.fillRect(14*p, 3*p, 2*p, 1*p);
        context.fillRect(14*p, 6*p, 2*p, 1*p);
        context.fillStyle = '#d4a017';
        context.fillRect(2*p, 4*p, 2*p, 2*p);
        context.fillRect(1*p, 3*p, 2*p, 1*p);
        context.fillRect(1*p, 6*p, 2*p, 1*p);
    }

    function generatePipeSprite() {
        const c = document.createElement('canvas');
        c.width = CONFIG.PIPE_WIDTH;
        c.height = CONFIG.HEIGHT;
        const cx = c.getContext('2d');
        const pw = CONFIG.PIPE_WIDTH;
        const p = 2;
        cx.fillStyle = '#2d8a2d';
        cx.fillRect(0, 0, pw, CONFIG.HEIGHT);
        cx.fillStyle = '#3da33d';
        cx.fillRect(0, 0, 6*p, CONFIG.HEIGHT);
        cx.fillStyle = '#1a6b1a';
        cx.fillRect(pw - 4*p, 0, 4*p, CONFIG.HEIGHT);
        const capH = 16*p;
        cx.fillStyle = '#3da33d';
        cx.fillRect(-2*p, 0, pw + 4*p, capH);
        cx.fillStyle = '#2d8a2d';
        cx.fillRect(0, 2*p, pw, capH - 4*p);
        cx.fillStyle = '#1a6b1a';
        cx.fillRect(pw - 2*p, 2*p, 2*p, capH - 4*p);
        return c;
    }

    function generateGroundSprite() {
        const c = document.createElement('canvas');
        c.width = CONFIG.WIDTH * 2;
        c.height = CONFIG.GROUND_HEIGHT;
        const cx = c.getContext('2d');
        const gh = CONFIG.GROUND_HEIGHT;
        const p = 2;
        cx.fillStyle = '#8B4513';
        cx.fillRect(0, 0, c.width, gh);
        cx.fillStyle = '#5a8f2a';
        cx.fillRect(0, 0, c.width, 4*p);
        cx.fillStyle = '#4a7f1a';
        for (let x = 0; x < c.width; x += 4*p) {
            cx.fillRect(x, 2*p, 2*p, 2*p);
        }
        cx.fillStyle = '#7a3b10';
        for (let x = 0; x < c.width; x += 8*p) {
            for (let y = 6*p; y < gh; y += 6*p) {
                cx.fillRect(x + (y % 12 === 0 ? 2*p : 0), y, 2*p, 2*p);
            }
        }
        return c;
    }

    function generateCloudSprite() {
        const c = document.createElement('canvas');
        c.width = 80;
        c.height = 40;
        const cx = c.getContext('2d');
        const p = 2;
        cx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        cx.fillRect(10*p, 8*p, 20*p, 8*p);
        cx.fillRect(14*p, 4*p, 12*p, 8*p);
        cx.fillRect(6*p, 12*p, 28*p, 6*p);
        cx.fillRect(18*p, 6*p, 8*p, 4*p);
        cx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        cx.fillRect(12*p, 10*p, 16*p, 4*p);
        return c;
    }

    function generateBackgroundLayers() {
        const skyCanvas = document.createElement('canvas');
        skyCanvas.width = CONFIG.WIDTH;
        skyCanvas.height = CONFIG.HEIGHT;
        const skyCtx = skyCanvas.getContext('2d');
        const grad = skyCtx.createLinearGradient(0, 0, 0, CONFIG.HEIGHT);
        grad.addColorStop(0, '#4dc9f6');
        grad.addColorStop(0.7, '#87ceeb');
        grad.addColorStop(1, '#b0e0e6');
        skyCtx.fillStyle = grad;
        skyCtx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
        return skyCanvas;
    }

    // ============================================================
    // BOSS SPRITE GENERATOR
    // ============================================================
    function generateBossSprite() {
        const c = document.createElement('canvas');
        c.width = CONFIG.BOSS_WIDTH;
        c.height = CONFIG.BOSS_HEIGHT;
        const cx = c.getContext('2d');
        const p = 2;

        cx.fillStyle = '#555';
        cx.fillRect(10*p, 20*p, 40*p, 50*p);
        cx.fillRect(8*p, 24*p, 44*p, 42*p);
        cx.fillStyle = '#777';
        cx.fillRect(12*p, 22*p, 36*p, 46*p);
        cx.fillStyle = '#666';
        cx.fillRect(14*p, 26*p, 32*p, 38*p);

        cx.fillStyle = '#888';
        cx.fillRect(10*p, 20*p, 40*p, 4*p);
        cx.fillRect(10*p, 66*p, 40*p, 4*p);
        cx.fillRect(10*p, 20*p, 4*p, 50*p);
        cx.fillRect(46*p, 20*p, 4*p, 50*p);

        cx.fillStyle = '#aaa';
        const rivets = [[12,22],[44,22],[12,64],[44,64]];
        rivets.forEach(([rx, ry]) => {
            cx.fillRect(rx*p, ry*p, 2*p, 2*p);
        });

        cx.fillStyle = '#666';
        cx.fillRect(16*p, 8*p, 28*p, 16*p);
        cx.fillRect(18*p, 4*p, 24*p, 12*p);
        cx.fillStyle = '#888';
        cx.fillRect(18*p, 8*p, 24*p, 4*p);

        cx.fillStyle = '#cc0000';
        cx.fillRect(24*p, 0*p, 4*p, 6*p);
        cx.fillRect(28*p, 0*p, 4*p, 8*p);
        cx.fillRect(32*p, 0*p, 4*p, 6*p);

        cx.fillStyle = '#ffaa00';
        cx.fillRect(36*p, 10*p, 12*p, 6*p);
        cx.fillRect(38*p, 8*p, 8*p, 3*p);
        cx.fillRect(38*p, 14*p, 8*p, 3*p);
        cx.fillStyle = '#cc8800';
        cx.fillRect(44*p, 10*p, 4*p, 6*p);

        cx.fillStyle = '#ff0000';
        cx.fillRect(22*p, 10*p, 6*p, 6*p);
        cx.fillRect(30*p, 10*p, 6*p, 6*p);
        cx.fillStyle = '#ff4444';
        cx.fillRect(24*p, 12*p, 2*p, 2*p);
        cx.fillRect(32*p, 12*p, 2*p, 2*p);

        cx.fillStyle = '#777';
        cx.fillRect(4*p, 28*p, 8*p, 4*p);
        cx.fillRect(2*p, 32*p, 10*p, 4*p);
        cx.fillRect(48*p, 28*p, 8*p, 4*p);
        cx.fillRect(48*p, 32*p, 10*p, 4*p);

        cx.fillStyle = '#999';
        cx.fillRect(2*p, 36*p, 4*p, 4*p);
        cx.fillRect(54*p, 36*p, 4*p, 4*p);

        cx.fillStyle = '#444';
        cx.fillRect(18*p, 70*p, 6*p, 8*p);
        cx.fillRect(36*p, 70*p, 6*p, 8*p);
        cx.fillStyle = '#555';
        cx.fillRect(16*p, 72*p, 10*p, 4*p);
        cx.fillRect(34*p, 72*p, 10*p, 4*p);

        return c;
    }

    function generateBossDamageOverlay(damageLevel) {
        const c = document.createElement('canvas');
        c.width = CONFIG.BOSS_WIDTH;
        c.height = CONFIG.BOSS_HEIGHT;
        const cx = c.getContext('2d');
        const p = 2;
        if (damageLevel <= 0) return c;

        cx.fillStyle = 'rgba(100, 100, 100, 0.5)';
        const smokeCount = Math.floor(damageLevel * 3);
        for (let i = 0; i < smokeCount; i++) {
            const sx = 10 + Math.random() * 40;
            const sy = 20 + Math.random() * 50;
            const size = 4 + Math.random() * 8;
            cx.fillRect(sx*p, sy*p, size*p, size*p);
        }
        cx.fillStyle = '#ffff00';
        const sparkCount = Math.floor(damageLevel * 2);
        for (let i = 0; i < sparkCount; i++) {
            const sx = 10 + Math.random() * 40;
            const sy = 10 + Math.random() * 60;
            cx.fillRect(sx*p, sy*p, 2*p, 2*p);
        }
        return c;
    }

    function generateRocketSprite() {
        const c = document.createElement('canvas');
        c.width = 24;
        c.height = 8;
        const cx = c.getContext('2d');
        const p = 2;
        cx.fillStyle = '#ff4444';
        cx.fillRect(2*p, 1*p, 8*p, 3*p);
        cx.fillStyle = '#ff6666';
        cx.fillRect(10*p, 1*p, 2*p, 3*p);
        cx.fillStyle = '#cc0000';
        cx.fillRect(0*p, 0*p, 2*p, 1*p);
        cx.fillRect(0*p, 4*p, 2*p, 1*p);
        cx.fillStyle = '#ffaa00';
        cx.fillRect(0*p, 2*p, 2*p, 1*p);
        return c;
    }

    // ============================================================
    // GAME STATE
    // ============================================================
    const birdSprites = generateBirdSprites();
    const pipeSprite = generatePipeSprite();
    const groundSprite = generateGroundSprite();
    const cloudSprite = generateCloudSprite();
    const bgCanvas = generateBackgroundLayers();
    const bossSprite = generateBossSprite();
    const rocketSprite = generateRocketSprite();

    let gameState = 'idle';
    let bird = {};
    let pipes = [];
    let clouds = [];
    let groundOffset = 0;
    let score = 0;
    let bestScore = parseInt(localStorage.getItem('flappyBest') || '0');
    let frameCount = 0;
    let pipeSpawnCounter = 0;
    let currentSpeed = CONFIG.PIPE_SPEED_INITIAL;
    let animFrameId = null;
    let birdFrame = 0;
    let birdFrameCounter = 0;
    let deathTimer = 0;

    let boss = null;
    let bossActive = false;
    let bossDefeated = false;
    let bossIntroTimer = 0;
    let bossIntroDone = false;
    let rockets = [];
    let hasRocket = false;
    let bossProjectiles = [];
    let bossPhase = 1;
    let bossDamageOverlay = null;
    let laserTargets = [];
    let pipeStormPipes = [];
    let bossRocketTimer = 0;

    // ============================================================
    // BIRD FUNCTIONS
    // ============================================================
    function resetBird() {
        bird = {
            x: CONFIG.BIRD_X,
            y: CONFIG.HEIGHT / 2,
            width: CONFIG.BIRD_WIDTH,
            height: CONFIG.BIRD_HEIGHT,
            velocity: 0,
            rotation: 0,
        };
    }

    function flap() {
        if (gameState === 'playing') {
            bird.velocity = CONFIG.JUMP_FORCE;
            playFlap();
        }
    }

    // ============================================================
    // PIPE FUNCTIONS
    // ============================================================
    function spawnPipe() {
        const minGap = CONFIG.PIPE_GAP_MIN;
        const maxGap = CONFIG.PIPE_GAP_MAX;
        const gap = minGap + Math.random() * (maxGap - minGap);
        const minTop = 60;
        const maxTop = CONFIG.HEIGHT - CONFIG.GROUND_HEIGHT - gap - 60;
        const topHeight = minTop + Math.random() * (maxTop - minTop);
        const bottomY = topHeight + gap;
        pipes.push({
            x: CONFIG.WIDTH,
            topHeight: topHeight,
            bottomY: bottomY,
            width: CONFIG.PIPE_WIDTH,
            scored: false,
        });
    }

    function resetPipes() {
        pipes = [];
        pipeSpawnCounter = 0;
    }

    // ============================================================
    // CLOUD FUNCTIONS
    // ============================================================
    function resetClouds() {
        clouds = [];
        for (let i = 0; i < 5; i++) {
            clouds.push({
                x: Math.random() * CONFIG.WIDTH,
                y: 20 + Math.random() * (CONFIG.HEIGHT * 0.4),
                speed: 0.3 + Math.random() * 0.5,
                width: 80,
                height: 40,
            });
        }
    }

    // ============================================================
    // BOSS FUNCTIONS
    // ============================================================
    function initBoss() {
        boss = {
            x: CONFIG.WIDTH - CONFIG.BOSS_X_OFFSET,
            y: CONFIG.HEIGHT / 2 - CONFIG.BOSS_HEIGHT / 2,
            width: CONFIG.BOSS_WIDTH,
            height: CONFIG.BOSS_HEIGHT,
            hp: CONFIG.BOSS_HP,
            maxHp: CONFIG.BOSS_HP,
            phase: 1,
            baseY: CONFIG.HEIGHT / 2 - CONFIG.BOSS_HEIGHT / 2,
            sinTime: 0,
            sinAmplitude: 40,
            sinSpeed: 0.015,
            attackCooldown: 0,
            damageFlash: 0,
        };
        bossActive = true;
        bossDefeated = false;
        bossIntroTimer = 0;
        bossIntroDone = false;
        bossPhase = 1;
        hasRocket = false;
        rockets = [];
        bossProjectiles = [];
        pipeStormPipes = [];
        laserTargets = [];
        bossRocketTimer = 0;
        bossDamageOverlay = null;

        bossUI.classList.remove('hidden');
        updateBossBar();
        bossPhaseLabel.textContent = 'PHASE 1';
        showWarning('WARNING: MECHA CHICKEN ACTIVATED!');
    }

    function updateBoss() {
        if (!boss || bossDefeated) return;

        if (!bossIntroDone) {
            bossIntroTimer++;
            if (bossIntroTimer > 120) {
                bossIntroDone = true;
                hideWarning();
            }
            return;
        }

        boss.sinTime += boss.sinSpeed;
        boss.y = boss.baseY + Math.sin(boss.sinTime) * boss.sinAmplitude;

        const hpPercent = boss.hp / boss.maxHp;
        if (hpPercent <= 0.3 && bossPhase < 3) {
            bossPhase = 3;
            boss.attackCooldown = 0;
            bossPhaseLabel.textContent = 'PHASE 3';
            showWarning('PIPE STORM INCOMING!!!');
            setTimeout(() => hideWarning(), 2000);
        } else if (hpPercent <= 0.6 && bossPhase < 2) {
            bossPhase = 2;
            boss.sinAmplitude = 60;
            boss.sinSpeed = 0.025;
            boss.attackCooldown = 0;
            bossPhaseLabel.textContent = 'PHASE 2';
            showWarning('EVASIVE MANEUVERS!');
            setTimeout(() => hideWarning(), 2000);
        }

        if (boss.damageFlash > 0) boss.damageFlash--;

        const damageLevel = Math.max(1, Math.ceil((1 - hpPercent) * 5));
        bossDamageOverlay = generateBossDamageOverlay(damageLevel);

        // Attack cooldown
        boss.attackCooldown--;
        if (boss.attackCooldown <= 0) {
            if (bossPhase === 1) {
                bossAttackPhase1();
                boss.attackCooldown = 150;
            } else if (bossPhase === 2) {
                bossAttackPhase2();
                boss.attackCooldown = 120;
            } else {
                bossAttackPhase3();
                boss.attackCooldown = 100;
            }
        }

        // Cấp rocket tự động mỗi 4 giây
        bossRocketTimer++;
        if (bossRocketTimer > 240) {
            bossRocketTimer = 0;
            if (!hasRocket) {
                hasRocket = true;
                rocketIcon.classList.remove('hidden');
            }
        }

        updateBossProjectiles();
        updatePipeStorm();
        updateLasers();
        updateRockets();
        checkRocketCollision();
    }

    function bossAttackPhase1() {
        const armY = boss.y + 40;
        bossProjectiles.push({
            x: boss.x, y: armY, width: 30, height: 70,
            speedX: -2.5, speedY: 0, type: 'pipe',
            sinTime: 0, sinAmp: 0, sinSpeed: 0,
        });
    }

    function bossAttackPhase2() {
        const armY = boss.y + 40;
        bossProjectiles.push({
            x: boss.x, y: armY, width: 30, height: 70,
            speedX: -3, speedY: 0, type: 'pipe',
            sinTime: 0, sinAmp: 1.5, sinSpeed: 0.06,
        });
    }

    function bossAttackPhase3() {
        const armY = boss.y + 40;
        bossProjectiles.push({
            x: boss.x, y: armY, width: 30, height: 70,
            speedX: -3.5, speedY: 0, type: 'pipe',
            sinTime: 0, sinAmp: 2, sinSpeed: 0.08,
        });

        for (let i = 0; i < 2; i++) {
            pipeStormPipes.push({
                x: 80 + Math.random() * (CONFIG.WIDTH - 200),
                y: -50, width: 20, height: 30 + Math.random() * 20,
                speedY: 1.5 + Math.random() * 1,
            });
        }

        laserTargets.push({
            x: bird.x, y: 0, width: 4,
            height: CONFIG.HEIGHT - CONFIG.GROUND_HEIGHT,
            timer: 90, active: false,
        });
        playLaser();
    }

    function updateBossProjectiles() {
        for (let i = bossProjectiles.length - 1; i >= 0; i--) {
            const p = bossProjectiles[i];
            p.x += p.speedX;
            if (p.sinAmp > 0) {
                p.sinTime += p.sinSpeed;
                p.y += Math.sin(p.sinTime) * p.sinAmp;
            }
            if (p.x + p.width < -50) bossProjectiles.splice(i, 1);
        }
    }

    function updatePipeStorm() {
        for (let i = pipeStormPipes.length - 1; i >= 0; i--) {
            const p = pipeStormPipes[i];
            p.y += p.speedY;
            if (p.y > CONFIG.HEIGHT) pipeStormPipes.splice(i, 1);
        }
    }

    function updateLasers() {
        for (let i = laserTargets.length - 1; i >= 0; i--) {
            const l = laserTargets[i];
            l.timer--;
            if (l.timer <= 0 && !l.active) {
                l.active = true;
                l.x = bird.x + bird.width / 2;
            }
            if (l.active) {
                const birdRect = { x: bird.x, y: bird.y, width: bird.width, height: bird.height };
                const laserRect = { x: l.x - 2, y: l.y, width: 4, height: l.height };
                if (rectCollide(birdRect, laserRect)) {
                    gameState = 'dead';
                    deathTimer = 0;
                    playHit();
                    if (score > bestScore) {
                        bestScore = score;
                        localStorage.setItem('flappyBest', bestScore.toString());
                    }
                }
            }
            if (l.timer < -30) laserTargets.splice(i, 1);
        }
    }

    function updateRockets() {
        for (let i = rockets.length - 1; i >= 0; i--) {
            const r = rockets[i];
            r.x += r.speedX;
            if (r.x > CONFIG.WIDTH + 20) rockets.splice(i, 1);
        }
    }

    function checkRocketCollision() {
        if (!boss || bossDefeated) return;
        for (let i = rockets.length - 1; i >= 0; i--) {
            const r = rockets[i];
            const rocketRect = { x: r.x, y: r.y, width: r.width, height: r.height };
            const bossRect = { x: boss.x, y: boss.y, width: boss.width, height: boss.height };
            if (rectCollide(rocketRect, bossRect)) {
                boss.hp--;
                boss.damageFlash = 10;
                playBossHit();
                rockets.splice(i, 1);
                updateBossBar();
                if (boss.hp <= 0) defeatBoss();
            }
        }
    }

    function defeatBoss() {
        bossDefeated = true;
        bossActive = false;
        playBossExplosion();
        bossUI.classList.add('hidden');
        score += 50;
        if (score > bestScore) {
            bestScore = score;
            localStorage.setItem('flappyBest', bestScore.toString());
        }
        bossProjectiles = [];
        pipeStormPipes = [];
        laserTargets = [];
        rockets = [];
        hasRocket = false;
        rocketIcon.classList.add('hidden');
        showWarning('VICTORY! +50');
        setTimeout(() => {
            hideWarning();
            currentSpeed = CONFIG.PIPE_SPEED_INITIAL + 0.5;
        }, 2000);
    }

    function updateBossBar() {
        if (boss) {
            const pct = (boss.hp / boss.maxHp) * 100;
            bossBarFill.style.width = pct + '%';
        }
    }

    function showWarning(msg) {
        warningText.textContent = msg;
        warningText.classList.remove('hidden');
    }

    function hideWarning() {
        warningText.classList.add('hidden');
    }

    // ============================================================
    // COLLISION DETECTION
    // ============================================================
    function rectCollide(r1, r2) {
        return r1.x < r2.x + r2.width &&
               r1.x + r1.width > r2.x &&
               r1.y < r2.y + r2.height &&
               r1.y + r1.height > r2.y;
    }

    function checkCollisions() {
        const birdRect = { x: bird.x, y: bird.y, width: bird.width, height: bird.height };

        if (bird.y + bird.height >= CONFIG.HEIGHT - CONFIG.GROUND_HEIGHT) return true;
        if (bird.y <= 0) return true;

        for (const pipe of pipes) {
            const topRect = { x: pipe.x, y: 0, width: pipe.width, height: pipe.topHeight };
            if (rectCollide(birdRect, topRect)) return true;
            const bottomRect = { x: pipe.x, y: pipe.bottomY, width: pipe.width, height: CONFIG.HEIGHT - pipe.bottomY };
            if (rectCollide(birdRect, bottomRect)) return true;
        }

        for (const p of bossProjectiles) {
            const pRect = { x: p.x, y: p.y, width: p.width, height: p.height };
            if (rectCollide(birdRect, pRect)) return true;
        }

        for (const p of pipeStormPipes) {
            const pRect = { x: p.x, y: p.y, width: p.width, height: p.height };
            if (rectCollide(birdRect, pRect)) return true;
        }

        return false;
    }

    // ============================================================
    // SCORE
    // ============================================================
    function updateScore() {
        for (const pipe of pipes) {
            if (!pipe.scored && pipe.x + pipe.width < bird.x) {
                pipe.scored = true;
                score++;
                playScore();
            }
        }
    }

    // ============================================================
    // AUDIO FUNCTIONS (Web Audio API)
    // ============================================================
    let audioCtx = null;

    function getAudioCtx() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        return audioCtx;
    }

    function playTone(freq, duration, type, volume) {
        try {
            const ctx = getAudioCtx();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = type || 'square';
            osc.frequency.setValueAtTime(freq, ctx.currentTime);
            gain.gain.setValueAtTime(volume || 0.1, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + duration);
        } catch(e) {}
    }

    function playFlap() {
        playTone(350, 0.08, 'square', 0.08);
        setTimeout(() => playTone(520, 0.06, 'square', 0.06), 40);
    }

    function playScore() {
        playTone(600, 0.1, 'square', 0.08);
        setTimeout(() => playTone(800, 0.15, 'square', 0.08), 80);
    }

    function playHit() {
        playTone(200, 0.3, 'sawtooth', 0.1);
        setTimeout(() => playTone(100, 0.4, 'sawtooth', 0.08), 100);
    }

    function playLaser() {
        playTone(800, 0.05, 'square', 0.05);
        setTimeout(() => playTone(400, 0.05, 'square', 0.05), 50);
        setTimeout(() => playTone(200, 0.05, 'square', 0.05), 100);
    }

    function playRocketFire() {
        playTone(300, 0.1, 'sawtooth', 0.08);
        setTimeout(() => playTone(500, 0.15, 'sawtooth', 0.06), 50);
    }

    function playBossHit() {
        playTone(150, 0.2, 'sawtooth', 0.12);
        setTimeout(() => playTone(100, 0.3, 'sawtooth', 0.1), 100);
    }

    function playBossExplosion() {
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                playTone(100 + Math.random() * 200, 0.2, 'sawtooth', 0.15);
            }, i * 100);
        }
    }

    // ============================================================
    // GAME LOOP
    // ============================================================
    function update() {
        frameCount++;

        if (gameState === 'playing') {
            // Kích hoạt boss khi đạt score
            if (score >= CONFIG.BOSS_ACTIVATE_SCORE && !bossActive && !bossDefeated) {
                initBoss();
            }

            // Tăng tốc độ game khi chưa có boss
            if (!bossActive) {
                currentSpeed = Math.min(
                    CONFIG.PIPE_SPEED_INITIAL + frameCount * CONFIG.PIPE_SPEED_INCREMENT,
                    CONFIG.PIPE_SPEED_MAX
                );
            }

            // Bird physics
            bird.velocity += CONFIG.GRAVITY;
            bird.y += bird.velocity;

            const targetRotation = bird.velocity < 0
                ? CONFIG.MAX_ROTATION
                : Math.max(CONFIG.MIN_ROTATION, bird.velocity * 3);
            bird.rotation += (targetRotation - bird.rotation) * 0.15;

            birdFrameCounter++;
            if (birdFrameCounter > 5) {
                birdFrameCounter = 0;
                birdFrame = (birdFrame + 1) % 3;
            }

            // Chỉ spawn ống thường khi CHƯA có boss
            if (!bossActive) {
                pipeSpawnCounter++;
                if (pipeSpawnCounter >= CONFIG.PIPE_SPAWN_INTERVAL) {
                    pipeSpawnCounter = 0;
                    spawnPipe();
                }
            }

            // Update pipes
            for (let i = pipes.length - 1; i >= 0; i--) {
                const pipe = pipes[i];
                pipe.x -= currentSpeed;
                if (pipe.x + pipe.width < -10) {
                    pipes.splice(i, 1);
                }
            }

            // Update boss
            if (bossActive) {
                updateBoss();
            }

            // Update clouds
            for (const cloud of clouds) {
                cloud.x -= cloud.speed;
                if (cloud.x + cloud.width < -20) {
                    cloud.x = CONFIG.WIDTH + Math.random() * 100;
                    cloud.y = 20 + Math.random() * (CONFIG.HEIGHT * 0.4);
                }
            }

            // Ground scroll
            groundOffset = (groundOffset + currentSpeed) % (CONFIG.WIDTH * 2);

            // Score
            updateScore();

            // Collisions
            if (checkCollisions()) {
                gameState = 'dead';
                deathTimer = 0;
                playHit();
                if (score > bestScore) {
                    bestScore = score;
                    localStorage.setItem('flappyBest', bestScore.toString());
                }
            }
        }

        if (gameState === 'dead') {
            deathTimer++;
            bird.velocity += CONFIG.GRAVITY * 1.5;
            bird.y += bird.velocity;
            bird.rotation = Math.max(CONFIG.MIN_ROTATION, bird.rotation - 2);
            if (deathTimer > 60) {
                showGameOver();
            }
        }
    }

    function draw() {
        ctx.clearRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

        // Background
        ctx.drawImage(bgCanvas, 0, 0);

        // Clouds
        for (const cloud of clouds) {
            ctx.drawImage(cloudSprite, cloud.x, cloud.y);
        }

        // Pipes
        for (const pipe of pipes) {
            // Top pipe (flipped)
            ctx.save();
            ctx.translate(pipe.x + pipe.width / 2, pipe.topHeight);
            ctx.scale(1, -1);
            ctx.drawImage(pipeSprite, -pipe.width / 2, 0);
            ctx.restore();
            // Bottom pipe
            ctx.drawImage(pipeSprite, pipe.x, pipe.bottomY);
        }

        // Boss projectiles
        for (const p of bossProjectiles) {
            ctx.fillStyle = '#2d8a2d';
            ctx.fillRect(p.x, p.y, p.width, p.height);
            ctx.fillStyle = '#3da33d';
            ctx.fillRect(p.x, p.y, 6, p.height);
            ctx.fillStyle = '#1a6b1a';
            ctx.fillRect(p.x + p.width - 4, p.y, 4, p.height);
        }

        // Pipe storm
        for (const p of pipeStormPipes) {
            ctx.fillStyle = '#2d8a2d';
            ctx.fillRect(p.x, p.y, p.width, p.height);
            ctx.fillStyle = '#3da33d';
            ctx.fillRect(p.x, p.y, 4, p.height);
        }

        // Lasers
        for (const l of laserTargets) {
            if (l.active) {
                ctx.fillStyle = 'rgba(255, 0, 0, 0.6)';
                ctx.fillRect(l.x - 2, l.y, 4, l.height);
                ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
                ctx.fillRect(l.x - 6, l.y, 12, l.height);
            } else {
                ctx.fillStyle = `rgba(255, 0, 0, ${0.3 + Math.sin(l.timer * 0.3) * 0.3})`;
                ctx.fillRect(l.x - 1, l.y, 2, l.height);
            }
        }

        // Rockets
        for (const r of rockets) {
            ctx.drawImage(rocketSprite, r.x, r.y);
        }

        // Boss
        if (boss && bossActive && !bossDefeated) {
            ctx.save();
            if (boss.damageFlash > 0 && boss.damageFlash % 4 < 2) {
                ctx.globalAlpha = 0.5;
            }
            ctx.drawImage(bossSprite, boss.x, boss.y);
            if (bossDamageOverlay) {
                ctx.drawImage(bossDamageOverlay, boss.x, boss.y);
            }
            ctx.restore();
        }

        // Ground
        ctx.drawImage(groundSprite, -groundOffset, CONFIG.HEIGHT - CONFIG.GROUND_HEIGHT);
        ctx.drawImage(groundSprite, -groundOffset + CONFIG.WIDTH * 2, CONFIG.HEIGHT - CONFIG.GROUND_HEIGHT);

        // Bird
        if (gameState !== 'dead' || deathTimer < 120) {
            ctx.save();
            ctx.translate(bird.x + bird.width / 2, bird.y + bird.height / 2);
            ctx.rotate((bird.rotation * Math.PI) / 180);
            ctx.drawImage(birdSprites[birdFrame], -bird.width / 2, -bird.height / 2);
            ctx.restore();
        }

        // Score
        if (gameState === 'playing') {
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 48px "Courier New", monospace';
            ctx.textAlign = 'center';
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 4;
            ctx.strokeText(score.toString(), CONFIG.WIDTH / 2, 60);
            ctx.fillText(score.toString(), CONFIG.WIDTH / 2, 60);
        }
    }

    function gameLoop() {
        update();
        draw();
        animFrameId = requestAnimationFrame(gameLoop);
    }

    // ============================================================
    // GAME STATE MANAGEMENT
    // ============================================================
    function startGame() {
        resetBird();
        resetPipes();
        resetClouds();
        score = 0;
        frameCount = 0;
        pipeSpawnCounter = 0;
        currentSpeed = CONFIG.PIPE_SPEED_INITIAL;
        boss = null;
        bossActive = false;
        bossDefeated = false;
        bossIntroDone = false;
        bossProjectiles = [];
        pipeStormPipes = [];
        laserTargets = [];
        rockets = [];
        hasRocket = false;
        bossRocketTimer = 0;
        bossUI.classList.add('hidden');
        rocketIcon.classList.add('hidden');
        hideWarning();
        gameState = 'playing';
        startScreen.classList.add('hidden');
        gameOverScreen.classList.add('hidden');
    }

    function showGameOver() {
        gameState = 'idle';
        finalScoreEl.textContent = score;
        bestScoreEl.textContent = bestScore;
        gameOverScreen.classList.remove('hidden');
    }

    function resetGame() {
        gameOverScreen.classList.add('hidden');
        startScreen.classList.remove('hidden');
        resetBird();
        resetPipes();
        resetClouds();
        score = 0;
        frameCount = 0;
        pipeSpawnCounter = 0;
        currentSpeed = CONFIG.PIPE_SPEED_INITIAL;
        boss = null;
        bossActive = false;
        bossDefeated = false;
        bossIntroDone = false;
        bossProjectiles = [];
        pipeStormPipes = [];
        laserTargets = [];
        rockets = [];
        hasRocket = false;
        bossRocketTimer = 0;
        bossUI.classList.add('hidden');
        rocketIcon.classList.add('hidden');
        hideWarning();
        gameState = 'idle';
    }

    // ============================================================
    // INPUT HANDLING
    // ============================================================
    function handleInput(e) {
        if (e) e.preventDefault();
        if (gameState === 'playing') {
            flap();
            if (hasRocket) {
                rockets.push({
                    x: bird.x + bird.width,
                    y: bird.y + bird.height / 2 - 4,
                    width: 24,
                    height: 8,
                    speedX: 6,
                });
                hasRocket = false;
                rocketIcon.classList.add('hidden');
                playRocketFire();
            }
        }
    }

    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space' || e.key === ' ') {
            e.preventDefault();
            handleInput(e);
        }
    });

    canvas.addEventListener('click', handleInput);
    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        handleInput(e);
    }, { passive: false });

    // ============================================================
    // SCREEN EVENT HANDLERS
    // ============================================================
    let gameOverClickEnabled = false;

    startScreen.addEventListener('click', (e) => {
        if (e.target === startScreen || e.target.classList.contains('hint') || e.target.closest('.game-title')) {
            startGame();
        }
    });

    gameOverScreen.addEventListener('click', (e) => {
        if (!gameOverClickEnabled) return;
        if (e.target === gameOverScreen || e.target.closest('.score-panel') || e.target.closest('.game-over-title')) {
            resetGame();
        }
    });

    startBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        startGame();
    });

    restartBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        resetGame();
    });

    const origShowGameOver = showGameOver;
    showGameOver = function() {
        origShowGameOver();
        gameOverClickEnabled = false;
        setTimeout(() => { gameOverClickEnabled = true; }, 500);
    };

    // ============================================================
    // DRAW BIRD PREVIEW ON START SCREEN
    // ============================================================
    function drawBirdPreview() {
        drawBird(birdPreviewCtx, 1);
    }
    drawBirdPreview();

    // ============================================================
    // START GAME LOOP
    // ============================================================
    gameLoop();
})();
