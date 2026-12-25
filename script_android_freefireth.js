    <script>
               document.addEventListener('touchstart', function (event) {
            if (event.touches.length > 1) {
                event.preventDefault();
            }
        }, { passive: false });

             let lastTouchEnd = 0;
        document.addEventListener('touchend', function (event) {
            const now = (new Date()).getTime();
            if (now - lastTouchEnd <= 300) {
                event.preventDefault();
            }
            lastTouchEnd = now;
        }, false);

                document.addEventListener('keydown', function(e) {
            if (e.ctrlKey && (e.key === 'u' || e.key === 'c' || e.key === 's' || e.key === 'i')) {
                e.preventDefault();
            }
        });

        const menuData = {
            configs: [
                { id: 'pro_func', label: 'aim-bot', type: 'toggle', state: false },
                { id: 'prem_func', label: 'Fix-Drag', type: 'toggle', state: false },
                { id: 'ext_func', label: 'target-bot', type: 'toggle', state: false },
                { id: 'aimfov', label: 'ระยะยิงศัตรู', type: 'slider', value: 50, min: 0, max: 180 },
                { id: 'fov_stepped', label: 'ระยะการของดูดเป้า', type: 'stepped', value: 60, min: 60, max: 360, step: 60 }
            ],
            Settings: [
                { id: 'adj_legit', label: 'Activate  DPI', type: 'toggle', state: true },
                { id: 'adj_legit2', label: 'Activate  Smoots Hz', type: 'toggle', state: true },
                { id: 'smooth', label: 'config DPI', type: 'slider', value: 120, min: 120, max: 2800 },
                { id: 'fov_stepped2', label: 'smoots Hz', type: 'stepped_custom', value: 60, options: [60, 90, 120, 244] }
            ],
            TARGET: [
                { id: 'auto_click', label: 'Control the target Aim', type: 'toggle', state: false },
                { id: 'rapid_fire', label: 'target-Aim ', type: 'toggle', state: false }
            ]
        };

        function switchTab(tabId, element) {
            document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
            element.classList.add('active');
            document.getElementById('tab-title').innerText = tabId.toUpperCase();
            document.getElementById('game-launcher').style.display = 'none';
            document.getElementById('content-list').style.display = 'block';
            renderSettings(tabId);
        }

        function renderSettings(tabId) {
            const container = document.getElementById('content-list');
            container.innerHTML = '';
            const items = menuData[tabId];

            items.forEach(item => {
                const div = document.createElement('div');
                div.className = 'setting-item';

                if (item.type === 'toggle') {
                    div.innerHTML = `
                        <span class="setting-label">${item.label}</span>
                        <span class="toggle-status ${item.state ? 'on' : 'off'}" onclick="toggleSetting('${tabId}', '${item.id}')">
                            ${item.state ? 'ON' : 'OFF'}
                        </span>`;
                } 
                else if (item.type === 'stepped_custom') {
                    div.style.flexDirection = 'column';
                    div.style.alignItems = 'flex-start';
                    const currentIndex = item.options.indexOf(item.value);
                    const maxIndex = item.options.length - 1;
                    const percent = (currentIndex / maxIndex) * 100;

                    div.innerHTML = `
                        <span class="setting-label">${item.label}: <span id="val-${item.id}">${item.value}</span></span>
                        <div class="slider-container" style="width:100%">
                            <input type="range" min="0" max="${maxIndex}" step="1" value="${currentIndex}" 
                                   style="background-size: ${percent}% 100%;" 
                                   oninput="updateCustomStep('${tabId}', '${item.id}', this)">
                        </div>`;
                }
                else {
                    div.style.flexDirection = 'column';
                    div.style.alignItems = 'flex-start';
                    const min = item.min || 0;
                    const max = item.max || 100;
                    const percent = ((item.value - min) / (max - min)) * 100;
                    const unit = item.type === 'stepped' ? '°' : '';
                    
                    div.innerHTML = `
                        <span class="setting-label">${item.label}: <span id="val-${item.id}">${item.value}${unit}</span></span>
                        <div class="slider-container" style="width:100%">
                            <input type="range" min="${min}" max="${max}" step="${item.step || 1}" value="${item.value}" 
                                   style="background-size: ${percent}% 100%;" 
                                   oninput="updateSliderValue('${tabId}', '${item.id}', this, '${unit}')">
                        </div>`;
                }
                container.appendChild(div);
            });
        }

        function toggleSetting(tabId, itemId) {
            const item = menuData[tabId].find(i => i.id === itemId);
            if (item) {
                item.state = !item.state;
                renderSettings(tabId);
            }
        }

        function updateSliderValue(tabId, itemId, element, unit) {
            const item = menuData[tabId].find(i => i.id === itemId);
            if (item) {
                item.value = element.value;
                document.getElementById(`val-${itemId}`).innerText = item.value + unit;
                const percent = ((element.value - element.min) / (element.max - element.min)) * 100;
                element.style.backgroundSize = percent + '% 100%';
            }
        }

        function updateCustomStep(tabId, itemId, element) {
            const item = menuData[tabId].find(i => i.id === itemId);
            if (item) {
                const index = parseInt(element.value);
                const newValue = item.options[index];
                item.value = newValue;
                document.getElementById(`val-${itemId}`).innerText = newValue;
                const percent = (index / (item.options.length - 1)) * 100;
                element.style.backgroundSize = percent + '% 100%';
            }
        }

        function toggleLauncher() {
            const list = document.getElementById('content-list');
            const launcher = document.getElementById('game-launcher');
            const title = document.getElementById('tab-title');
            const isHidden = getComputedStyle(launcher).display === 'none';
            launcher.style.display = isHidden ? 'flex' : 'none';
            list.style.display = isHidden ? 'none' : 'block';
            title.innerText = isHidden ? "START GAME" : "CONFIGS";
        }

        let activeGame = null;
        function handleGameSelect(cardId, scheme) {
            if (activeGame === cardId) {
                window.location.href = scheme + "://"; 
                return;
            }
            const loader = document.getElementById('loader');
            loader.style.display = 'flex';
            setTimeout(() => {
                loader.style.display = 'none';
                document.querySelectorAll('.status-dot').forEach(d => d.style.display = 'none');
                document.getElementById('card-' + cardId).querySelector('.status-dot').style.display = 'block';
                activeGame = cardId;
            }, 2000);
        }

        window.onload = () => renderSettings('configs');
    </script>
<script>

const PanelSystem = {
    
    configBase: "Tobet_menux/iPhone/config/menu/xml/",
    
    (Simulation Logic)
    executeFunction: function(tabId, itemId) {
        const category = menuData[tabId];
        if (!category) return;

        const item = category.find(i => i.id === itemId);
        if (!item) return;

    configBase: "https://tobetmenux-iPhone/config.netlify.com/",
        const functionNames = {
            'pro_func': 'ดูดหัว (Aimbot)',
            'prem_func': 'ล็อคเป้า (Auto Lock)',
            'aimfov': 'ขอบเขตการมอง (FOV Settings)',
            'adj_legit': 'โหมดควบคุมจอ (Dpi)',
            'rapid_fire': 'config '
        };

        const displayName = functionNames[item.id] || item.label;
        const statusValue = item.type === 'toggle' ? (item.state ? "ON" : "OFF") : item.value;
        const filePath = `${this.configBase}${item.id}`;

        
        console.log("-----------------------------------------");
        console.log(`[SYSTEM] กำลังเรียกใช้งาน: ${displayName}`);
        console.log(`[VALUE] ค่าปัจจุบัน: ${statusValue}`);
        console.log(`[PATH] เส้นทางไฟล์: ${filePath}`);
        console.log("-----------------------------------------");
        
        return filePath;
    },

    
    syncAllSettings: function() {
        Object.keys(menuData).forEach(tab => {
            menuData[tab].forEach(item => {
                this.executeFunction(tab, item.id);
            });
        });
    }
};


function toggleSetting(tabId, itemId) {
    const item = menuData[tabId].find(i => i.id === itemId);
    if (item) {
        item.state = !item.state;
        renderSettings(tabId);
        
        
        PanelSystem.executeFunction(tabId, itemId);
    }
}


function updateSlider(tabId, itemId, element) {
    const item = menuData[tabId].find(i => i.id === itemId);
    if (item) {
        item.value = element.value;
        document.getElementById(`val-${itemId}`).innerText = item.value;
        element.style.backgroundSize = item.value + '% 100%';
        
        
        PanelSystem.executeFunction(tabId, itemId);
    }
}


document.addEventListener('contextmenu', event => event.preventDefault());
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && (e.key === 'u' || e.key === 's' || e.key === 'i')) {
        e.preventDefault();
    }
});