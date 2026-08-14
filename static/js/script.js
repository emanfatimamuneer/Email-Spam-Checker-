tailwind.config = {
            darkMode: "class",
            theme: {
                extend: {
                    "colors": {
                        "primary-container": "#0070eb",
                        "surface-tint": "#005bc1",
                        "secondary-fixed-dim": "#b7c8de",
                        "on-tertiary-fixed": "#380d00",
                        "tertiary": "#9b401b",
                        "on-tertiary-container": "#fffbff",
                        "on-background": "#1c1c18",
                        "tertiary-fixed": "#ffdbcf",
                        "on-primary-fixed-variant": "#004493",
                        "surface-container-lowest": "#ffffff",
                        "on-tertiary": "#ffffff",
                        "primary-fixed": "#d8e2ff",
                        "surface": "#fdf9f3",
                        "secondary": "#4f6073",
                        "tertiary-fixed-dim": "#ffb59b",
                        "on-error-container": "#93000a",
                        "on-primary": "#ffffff",
                        "on-secondary-fixed": "#0b1d2d",
                        "on-secondary-fixed-variant": "#38485a",
                        "surface-bright": "#fdf9f3",
                        "surface-container-highest": "#e6e2dc",
                        "surface-container": "#f1ede7",
                        "error": "#ba1a1a",
                        "on-primary-fixed": "#001a41",
                        "on-surface": "#1c1c18",
                        "on-secondary": "#ffffff",
                        "on-error": "#ffffff",
                        "on-tertiary-fixed-variant": "#7e2b07",
                        "error-container": "#ffdad6",
                        "surface-container-high": "#ebe8e2",
                        "inverse-on-surface": "#f4f0ea",
                        "outline": "#717786",
                        "secondary-container": "#d2e4fb",
                        "secondary-fixed": "#d2e4fb",
                        "surface-variant": "#e6e2dc",
                        "inverse-primary": "#adc6ff",
                        "surface-dim": "#dddad4",
                        "on-primary-container": "#fefcff",
                        "inverse-surface": "#31302d",
                        "outline-variant": "#c1c6d7",
                        "primary": "#0058bc",
                        "tertiary-container": "#ba5731",
                        "surface-container-low": "#f7f3ed",
                        "background": "#fdf9f3",
                        "primary-fixed-dim": "#adc6ff",
                        "on-surface-variant": "#414755",
                        "on-secondary-container": "#556679"
                    },
                    "borderRadius": {
                        "DEFAULT": "0.25rem",
                        "lg": "0.5rem",
                        "xl": "0.75rem",
                        "full": "9999px"
                    },
                    "spacing": {
                        "lg": "48px",
                        "sm": "12px",
                        "container-max": "1200px",
                        "xl": "80px",
                        "md": "24px",
                        "gutter": "24px",
                        "base": "8px",
                        "xs": "4px"
                    },
                    "fontFamily": {
                        "body-lg": ["Plus Jakarta Sans"],
                        "display-lg": ["Plus Jakarta Sans"],
                        "label-sm": ["Plus Jakarta Sans"],
                        "label-md": ["Plus Jakarta Sans"],
                        "headline-md": ["Plus Jakarta Sans"],
                        "body-md": ["Plus Jakarta Sans"],
                        "headline-sm": ["Plus Jakarta Sans"],
                        "display-lg-mobile": ["Plus Jakarta Sans"]
                    },
                    "fontSize": {
                        "body-lg": ["18px", { "lineHeight": "28px", "fontWeight": "400" }],
                        "display-lg": ["48px", { "lineHeight": "56px", "letterSpacing": "-0.02em", "fontWeight": "700" }],
                        "label-sm": ["12px", { "lineHeight": "16px", "fontWeight": "500" }],
                        "label-md": ["14px", { "lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "600" }],
                        "headline-md": ["32px", { "lineHeight": "40px", "letterSpacing": "-0.01em", "fontWeight": "600" }],
                        "body-md": ["16px", { "lineHeight": "24px", "fontWeight": "400" }],
                        "headline-sm": ["24px", { "lineHeight": "32px", "fontWeight": "600" }],
                        "display-lg-mobile": ["32px", { "lineHeight": "40px", "letterSpacing": "-0.02em", "fontWeight": "700" }]
                    },
                    boxShadow: {
                        'soft': '0px 4px 12px rgba(26, 43, 60, 0.05)',
                    }
                }
            }
        }
    


        // ---- Spam detection logic -----------------------------------------
        // These must be defined BEFORE anything that uses them (avoids the
        // "Cannot access 'GOOD_COLOR' before initialization" error).

        const SPAM_WORDS = ['free', 'win', 'winner', 'prize', 'claim', 'congratulations',
            'urgent', 'limited', 'offer', 'guarantee', 'cash', 'click', 'click here',
            'subscribe', 'discount', 'earn', 'million', 'lucky', 'opportunity', 'act now',
            'password', 'bank', 'account', 'verify', 'suspended', 'lottery', 'selected'];

        const GOOD_COLOR = '#34C759';
        const WARN_COLOR = '#FF8C61';

        function labelFor(el, level) {
            if (!el) return;
            el.textContent = level;
            el.className = 'text-sm ' + (level === 'Low' || level === 'Safe' ? 'text-[#34C759]' : 'text-[#FF8C61]');
        }

        function safeSet(el, fn) {
            if (el) fn(el);
        }

        function analyzeIndicators(text) {
            const lower = text.toLowerCase();
            let words = 0;
            SPAM_WORDS.forEach(w => {
                if (lower.includes(w)) words++;
            });
            const triggerPct = Math.min(100, (words / 4) * 100);

            const capsChars = (text.match(/[A-Z]/g) || []).length;
            const totalChars = Math.max(text.replace(/\s/g, '').length, 1);
            const capsPct = Math.min(100, (capsChars / totalChars) * 100 * 4);

            const links = (text.match(/https?:\/\/\S+|www\.\S+/gi) || []).length;
            const linkPct = Math.min(100, links * 20);

            return { words: triggerPct, format: capsPct, links: linkPct };
        }

        async function checkSpam() {
            const input = document.getElementById('email-input').value.trim();
            const emptyState = document.getElementById('results-empty');
            const populatedState = document.getElementById('results-populated');

            if (!input) {
                alert('Please paste some text to check.');
                return;
            }

            const btn = document.querySelector('button[onclick="checkSpam()"]');
            const originalText = btn.innerHTML;
            btn.innerHTML = '<span class="material-symbols-outlined animate-spin">sync</span> Checking...';
            btn.disabled = true;

            try {
                const res = await fetch('/predict', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ message: input })
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || 'Something went wrong, please try again.');

                const isSpam = data.label === 'Spam';
                const score = Number(data.spam_score) || 0;
                const color = isSpam ? WARN_COLOR : GOOD_COLOR;
                const icon = isSpam ? 'report' : 'verified_user';

                emptyState.classList.add('hidden');
                populatedState.classList.remove('hidden');
                populatedState.classList.add('flex');

                const verdict = document.getElementById('result-label');
                safeSet(verdict, function (el) { el.innerText = data.label; });
                safeSet(verdict, function (el) { el.style.color = color; });

                const verdictIcon = document.getElementById('result-icon');
                safeSet(verdictIcon, function (el) { el.innerText = icon; });
                safeSet(verdictIcon, function (el) { el.style.color = color; });

                safeSet(document.getElementById('overall-status-dot'), function (el) {
                    el.style.backgroundColor = color;
                });
                safeSet(document.getElementById('spam-score-text'), function (el) {
                    el.innerText = score.toFixed(1) + ' / 10';
                    el.style.color = color;
                });

                const ind = analyzeIndicators(input);
                const setIndicator = (id, pct, level) => {
                    const bar = document.getElementById(id);
                    safeSet(bar, function (el) {
                        el.style.width = pct + '%';
                        el.style.backgroundColor = pct > 60 ? WARN_COLOR : GOOD_COLOR;
                        el.className = 'h-full transition-all duration-1000 ease-out';
                    });
                    labelFor(document.getElementById('label-' + id.split('-')[1]), level);
                };

                const wordLevel = ind.words > 60 ? 'High' : ind.words > 25 ? 'Moderate' : 'Low';
                const formatLevel = ind.format > 50 ? 'High' : ind.format > 20 ? 'Moderate' : 'Low';
                const linkLevel = ind.links > 40 ? 'Suspicious' : 'Safe';
                setIndicator('bar-words', ind.words, wordLevel);
                setIndicator('bar-format', ind.format, formatLevel);
                setIndicator('bar-links', ind.links, linkLevel);
            } catch (err) {
                alert(err.message || 'Something went wrong. Please try again.');
            } finally {
                btn.innerHTML = originalText;
                btn.disabled = false;
            }
        }

        // ---- Globe animation (runs last; guarded so a missing THREE.js
        //      library can never break the rest of the page) -----------------
        (function initGlobe() {
            var container = document.getElementById('threejs-container');
            if (!container) return;
            if (typeof THREE === 'undefined') {
                console.warn('THREE.js not loaded - skipping globe animation.');
                return;
            }

            try {
                var width = container.clientWidth || window.innerWidth;
                var height = container.clientHeight || 500;

                var scene = new THREE.Scene();
                var camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
                camera.position.z = 3.0;

                var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
                renderer.setSize(width, height);
                renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
                container.appendChild(renderer.domElement);

                var lightBlue = 0x007AFF;
                var accent = 0xFF8C61;

                var globeGeometry = new THREE.SphereGeometry(1, 64, 64);
                var globeMaterial = new THREE.MeshPhongMaterial({
                    color: 0x243b55,
                    transparent: true,
                    opacity: 0.9
                });
                var globe = new THREE.Mesh(globeGeometry, globeMaterial);
                scene.add(globe);

                var wireframeGeometry = new THREE.SphereGeometry(1.01, 32, 32);
                var wireframeMaterial = new THREE.MeshBasicMaterial({
                    color: lightBlue,
                    wireframe: true,
                    transparent: true,
                    opacity: 0.1
                });
                var wireframe = new THREE.Mesh(wireframeGeometry, wireframeMaterial);
                scene.add(wireframe);

                var ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
                scene.add(ambientLight);
                var pointLight = new THREE.PointLight(0xffffff, 1);
                pointLight.position.set(5, 5, 5);
                scene.add(pointLight);

                var emails = [];
                var orbitGroup = new THREE.Group();
                scene.add(orbitGroup);

                for (var i = 0; i < 12; i++) {
                    var group = new THREE.Group();
                    var bodyGeom = new THREE.PlaneGeometry(0.08, 0.05);
                    var bodyMat = new THREE.MeshBasicMaterial({
                        color: accent,
                        side: THREE.DoubleSide,
                        transparent: true,
                        opacity: 0.8
                    });
                    group.add(new THREE.Mesh(bodyGeom, bodyMat));

                    var points = [
                        new THREE.Vector3(-0.04, 0.025, 0.001),
                        new THREE.Vector3(0, 0, 0.001),
                        new THREE.Vector3(0.04, 0.025, 0.001)
                    ];
                    var flapGeom = new THREE.BufferGeometry().setFromPoints(points);
                    var flapLine = new THREE.Line(flapGeom, new THREE.LineBasicMaterial({
                        color: 0xffffff,
                        transparent: true,
                        opacity: 0.5
                    }));
                    group.add(flapLine);

                    orbitGroup.add(group);
                    emails.push({
                        mesh: group,
                        radius: 1.1 + Math.random() * 0.2,
                        phi: Math.random() * Math.PI * 2,
                        theta: Math.random() * Math.PI * 2,
                        speed: 0.005 + Math.random() * 0.01
                    });
                }

                var mouseX = 0, mouseY = 0;
                window.addEventListener('mousemove', function (event) {
                    var rect = container.getBoundingClientRect();
                    if (event.clientX >= rect.left && event.clientX <= rect.right &&
                        event.clientY >= rect.top && event.clientY <= rect.bottom) {
                        mouseX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
                        mouseY = -((event.clientY - rect.top) / rect.height) * 2 + 1;
                    }
                });

                window.addEventListener('resize', function () {
                    var w = container.clientWidth || window.innerWidth;
                    var h = container.clientHeight || 500;
                    camera.aspect = w / h;
                    camera.updateProjectionMatrix();
                    renderer.setSize(w, h);
                });

                function animate() {
                    requestAnimationFrame(animate);
                    globe.rotation.y += 0.002;
                    wireframe.rotation.y += 0.002;

                    emails.forEach(function (e) {
                        e.phi += e.speed;
                        e.mesh.position.x = e.radius * Math.sin(e.phi) * Math.cos(e.theta);
                        e.mesh.position.y = e.radius * Math.sin(e.phi) * Math.sin(e.theta);
                        e.mesh.position.z = e.radius * Math.cos(e.phi);
                        e.mesh.lookAt(0, 0, 0);
                    });

                    scene.rotation.y += (mouseX * 0.2 - scene.rotation.y) * 0.05;
                    scene.rotation.x += (-mouseY * 0.2 - scene.rotation.x) * 0.05;
                    renderer.render(scene, camera);
                }
                animate();
            } catch (err) {
                console.error('Globe animation failed:', err);
            }
        })();
