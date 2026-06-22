document.addEventListener('DOMContentLoaded', () => {
    // --- Mobile Navigation Toggle ---
    const menuToggle = document.getElementById('menu-toggle');
    const navLinks = document.getElementById('nav-links');
    const navLinksItems = document.querySelectorAll('.nav-link');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });

        // Close menu when a link is clicked
        navLinksItems.forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
            });
        });
    }

    // --- Header Scroll Effect ---
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.padding = '0.8rem 2rem';
            navbar.style.boxShadow = 'var(--shadow-md)';
        } else {
            navbar.style.padding = '1.25rem 2rem';
            navbar.style.boxShadow = 'none';
        }
    });

    // --- Intersection Observer for Scroll Reveals ---
    const revealElements = document.querySelectorAll('.scroll-reveal');
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target); // Reveal only once
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));



    // --- Interactive SQL Sandbox & Schema Visualizer ---
    const sandboxTabsContainer = document.getElementById('sandbox-tabs');
    const tabButtons = document.querySelectorAll('.tab-btn');
    const editorContent = document.getElementById('sandbox-editor-content');
    const outputContent = document.getElementById('sandbox-output-content');
    const dbVisualizer = document.getElementById('db-visualizer');
    const runBtn = document.getElementById('run-sandbox-btn');
    const langLabel = document.getElementById('sandbox-lang-label');

    const sandboxData = {
        'query-users': {
            lang: 'SQL',
            code: `-- Fetch active users ordered by signup date\nSELECT id, name, email \nFROM users\nWHERE status = 'active'\nORDER BY created_at DESC\nLIMIT 3;`,
            output: `Running: SELECT id, name, email FROM users WHERE status = 'active' ORDER BY created_at DESC LIMIT 3;\n\n+----+----------------------+---------------------------+\n| id | name                 | email                     |\n+----+----------------------+---------------------------+\n| 42 | Muhammad Abdul Nafe' | nafe.backend@example.com  |\n| 19 | Sarah Jenkins        | sarah.j@example.com       |\n| 08 | Alex Rivera          | alex.r@example.com        |\n+----+----------------------+---------------------------+\n3 rows in set (0.42 ms)`,
            visualSetup: () => {
                dbVisualizer.innerHTML = `
                    <div class="db-node node-active" id="node-users">
                        <div class="node-title">users (PK)</div>
                        <ul class="node-fields">
                            <li style="color: var(--color-emerald)">id <span class="field-type">INT</span></li>
                            <li>name <span class="field-type">VARCHAR</span></li>
                            <li>email <span class="field-type">VARCHAR</span></li>
                            <li>created_at <span class="field-type">TIMESTAMP</span></li>
                        </ul>
                    </div>
                `;
            }
        },
        'query-join': {
            lang: 'SQL',
            code: `-- Perform optimized join with indexes\nEXPLAIN ANALYZE\nSELECT u.name, o.amount\nFROM users u\nINNER JOIN orders o ON u.id = o.user_id\nWHERE o.status = 'completed';`,
            output: `EXPLAIN ANALYZE execution details:\n\n-> Nested loop inner join  (cost=0.25..12.50 rows=5 width=32) (actual time=0.042..0.185 loops=1)\n    -> Index scan on orders using idx_orders_status (cost=0.12..6.20 rows=5) (status = 'completed')\n    -> Index lookup on users using users_pkey (id=orders.user_id) (cost=0.10..0.42 rows=1)\n\nPlanning Time: 0.115 ms\nExecution Time: 0.210 ms (High Index Efficiency / 0 Seq Scans)`,
            visualSetup: () => {
                dbVisualizer.innerHTML = `
                    <div class="db-node node-active" id="node-users">
                        <div class="node-title">users (PK)</div>
                        <ul class="node-fields">
                            <li style="color: var(--color-emerald)">id <span class="field-type">INT</span></li>
                            <li>name <span class="field-type">VARCHAR</span></li>
                            <li>email <span class="field-type">VARCHAR</span></li>
                        </ul>
                    </div>
                    <div class="relation-arrow arrow-active">
                        <svg width="50" height="20" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M0,10 L40,10" stroke-dasharray="3 3"/>
                            <polygon points="40,10 32,6 32,14" fill="currentColor"/>
                        </svg>
                    </div>
                    <div class="db-node node-active" id="node-orders">
                        <div class="node-title">orders (FK)</div>
                        <ul class="node-fields">
                            <li>id <span class="field-type">INT</span></li>
                            <li style="color: var(--color-emerald)">user_id <span class="field-type">INT (FK)</span></li>
                            <li>amount <span class="field-type">DECIMAL</span></li>
                            <li>status <span class="field-type">VARCHAR</span></li>
                        </ul>
                    </div>
                `;
            }
        },
        'php-api': {
            lang: 'PHP',
            code: `<?php\n\nRoute::middleware('auth:api')->get('/user/orders', function (Request $request) {\n    return Cache::remember('user_orders_' . $request->user()->id, 3600, function () use ($request) {\n        return $request->user()->orders()\n            ->with('order_items.product')\n            ->where('status', 'completed')\n            ->get();\n    });\n});`,
            output: `HTTP/1.1 200 OK\nContent-Type: application/json\nX-Cache-Status: HIT (Redis In-Memory Hit)\nServer-Response-Time: 1.8ms\n\n{\n  "success": true,\n  "data": [\n    {\n      "id": 105,\n      "amount": 250.00,\n      "status": "completed",\n      "items": [\n        {\n          "product_name": "Cloud DB Optimization Consulting",\n          "quantity": 1\n        }\n      ]\n    }\n  ]\n}`,
            visualSetup: () => {
                dbVisualizer.innerHTML = `
                    <div class="db-node node-active-indigo" style="width: 280px">
                        <div class="node-title" style="background: rgba(99,102,241,0.08);">Application Route Memory</div>
                        <ul class="node-fields">
                            <li>Endpoint <span class="field-type">/api/user/orders</span></li>
                            <li>Cache Engine <span class="field-type" style="color: var(--color-indigo)">Redis (HIT)</span></li>
                            <li>Eager Loaded <span class="field-type">order_items, product</span></li>
                            <li>Execution Time <span class="field-type" style="color: var(--color-emerald)">&lt;2ms</span></li>
                        </ul>
                    </div>
                `;
            }
        },
        'node-service': {
            lang: 'JavaScript',
            code: `// Express rate limiting with Redis cache store\nconst rateLimitMiddleware = async (req, res, next) => {\n  const ip = req.ip;\n  const currentCount = await redis.incr(\`rate:\${ip}\`);\n  \n  if (currentCount === 1) {\n    await redis.expire(\`rate:\${ip}\`, 60);\n  }\n  if (currentCount > 100) {\n    return res.status(429).json({ error: "Too many connections." });\n  }\n  next();\n};`,
            output: `[Node Server Log] Registered Security Middleware.\n[Redis Node Connection] PING -> PONG (Connected)\n[Stress Test Simulation] Incoming: 105 requests/min from IP 192.168.1.1\n[Status Code] 429 Too Many Requests sent. Application protected successfully.\nExecution check passed: 100% thread safety.`,
            visualSetup: () => {
                dbVisualizer.innerHTML = `
                    <div class="db-node node-active-indigo" style="width: 280px">
                        <div class="node-title" style="background: rgba(99,102,241,0.08);">Node.js Event Loop</div>
                        <ul class="node-fields">
                            <li>Process ID <span class="field-type">PID 1024</span></li>
                            <li>Middleware <span class="field-type">rateLimitMiddleware</span></li>
                            <li>Redis DB Index <span class="field-type" style="color: var(--color-indigo)">0 (Keyspace limit)</span></li>
                            <li>Status <span class="field-type" style="color: var(--color-red)">429 Triggered</span></li>
                        </ul>
                    </div>
                `;
            }
        }
    };

    let activeTabId = 'query-users';

    function switchTab(tabId) {
        if (!sandboxData[tabId]) return;
        activeTabId = tabId;

        // Update button states
        tabButtons.forEach(btn => {
            if (btn.getAttribute('data-tab') === tabId) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // Set code
        editorContent.textContent = sandboxData[tabId].code;
        langLabel.textContent = sandboxData[tabId].lang;
        
        // Reset output console
        outputContent.textContent = `-- Ready. Click "EXECUTE" to compile and run.`;

        // Render DB design
        sandboxData[tabId].visualSetup();
    }

    if (sandboxTabsContainer) {
        sandboxTabsContainer.addEventListener('click', (e) => {
            const btn = e.target.closest('.tab-btn');
            if (!btn) return;
            const tabId = btn.getAttribute('data-tab');
            switchTab(tabId);
        });

        // Initialize first tab
        switchTab('query-users');
    }

    if (runBtn) {
        runBtn.addEventListener('click', () => {
            outputContent.textContent = `Compiling logic and connecting to virtual socket...\n`;
            
            setTimeout(() => {
                outputContent.textContent += `[Success] Output buffer loaded.\n\n`;
                outputContent.textContent += sandboxData[activeTabId].output;
            }, 550);
        });
    }

    // --- Contact Form Database Simulator ---
    const contactForm = document.getElementById('contact-form');
    const formSubmitBtn = document.getElementById('form-submit-btn');
    const formStatus = document.getElementById('form-status');

    if (contactForm && formSubmitBtn && formStatus) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const message = document.getElementById('message').value.trim();

            if (!name || !email || !message) {
                formStatus.className = 'form-status error';
                formStatus.textContent = 'Error: All fields must contain values.';
                return;
            }

            // Backend developer styling for form submission
            formSubmitBtn.disabled = true;
            formSubmitBtn.textContent = 'Executing: INSERT INTO messages...';
            formStatus.className = 'form-status';
            formStatus.innerHTML = `<span style="font-family: var(--font-mono)">PREPARING STATEMENT: INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?);</span>`;

            setTimeout(() => {
                formStatus.innerHTML += `<br><span style="font-family: var(--font-mono); color: var(--color-indigo)">BINDING PARAMETERS: ["${name}", "${email}", "${message.substring(0, 15)}..."]</span>`;
            }, 600);

            setTimeout(() => {
                formStatus.className = 'form-status success';
                formStatus.innerHTML = `
                    <span style="font-family: var(--font-mono); font-weight: 600;">
                        Query OK, 1 row affected (0.02 sec)<br>
                        Connection optimized! Thank you, ${name}. I will get back to you shortly.
                    </span>
                `;
                contactForm.reset();
                formSubmitBtn.disabled = false;
                formSubmitBtn.textContent = 'Send Optimized Connection Request';
            }, 1800);
        });
    }
});
