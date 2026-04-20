class CoinFlipApp {
    constructor() {
        this.isFlipping = false;
        this.history = [];
        this.stats = { heads: 0, tails: 0, total: 0 };
        this.settings = {
            skin: 'gold',
            headsLabel: '正面',
            tailsLabel: '反面',
            soundEnabled: true
        };
        
        this.audioContext = null;
        this.init();
    }

    init() {
        this.loadFromLocalStorage();
        this.bindEvents();
        this.updateUI();
        this.initAudio();
    }

    initAudio() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    }

    bindEvents() {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchMode(e.target.dataset.mode));
        });

        document.getElementById('flip-btn').addEventListener('click', () => this.flipCoin());
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && !e.target.matches('textarea, input')) {
                e.preventDefault();
                const activeSection = document.querySelector('.mode-section.active');
                if (activeSection.id === 'flip-mode') {
                    this.flipCoin();
                } else if (activeSection.id === 'decision-mode') {
                    this.makeDecision();
                }
            }
        });

        document.getElementById('clear-stats').addEventListener('click', () => this.clearStats());

        document.getElementById('make-decision-btn').addEventListener('click', () => this.makeDecision());

        document.querySelectorAll('input[name="coin-skin"]').forEach(radio => {
            radio.addEventListener('change', (e) => this.changeSkin(e.target.value));
        });

        document.getElementById('apply-labels').addEventListener('click', () => this.applyLabels());
        document.getElementById('reset-labels').addEventListener('click', () => this.resetLabels());

        document.getElementById('sound-enabled').addEventListener('change', (e) => {
            this.settings.soundEnabled = e.target.checked;
            this.saveToLocalStorage();
        });
    }

    switchMode(mode) {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === mode);
        });

        document.querySelectorAll('.mode-section').forEach(section => {
            section.classList.toggle('active', section.id === `${mode}-mode`);
        });
    }

    flipCoin() {
        if (this.isFlipping) return;
        
        this.isFlipping = true;
        const flipBtn = document.getElementById('flip-btn');
        flipBtn.disabled = true;

        const isHeads = Math.random() < 0.5;
        const result = isHeads ? 'heads' : 'tails';
        
        const flipCount = Math.floor(Math.random() * 3) + 3;
        const totalRotation = flipCount * 360 + (isHeads ? 0 : 180);
        
        const coin = document.getElementById('coin');
        coin.style.transition = 'none';
        coin.style.transform = 'rotateY(0deg)';
        
        void coin.offsetWidth;
        
        coin.style.transition = `transform ${1.5 + Math.random() * 0.5}s cubic-bezier(0.25, 0.46, 0.45, 0.94)`;
        coin.style.transform = `rotateY(${totalRotation}deg)`;

        if (this.settings.soundEnabled) {
            this.playFlipSound();
        }

        setTimeout(() => {
            this.isFlipping = false;
            flipBtn.disabled = false;
            this.showResult(result);
            this.updateStats(result);
            this.addToHistory(result);
        }, 2000);
    }

    showResult(result) {
        const display = document.getElementById('result-display');
        const label = result === 'heads' ? this.settings.headsLabel : this.settings.tailsLabel;
        display.innerHTML = `<p class="result">${label}</p>`;
    }

    updateStats(result) {
        if (result === 'heads') {
            this.stats.heads++;
        } else {
            this.stats.tails++;
        }
        this.stats.total++;
        
        document.getElementById('heads-count').textContent = this.stats.heads;
        document.getElementById('tails-count').textContent = this.stats.tails;
        document.getElementById('total-count').textContent = this.stats.total;
        
        this.saveToLocalStorage();
    }

    addToHistory(result) {
        const now = new Date();
        const timeStr = this.formatTime(now);
        const label = result === 'heads' ? this.settings.headsLabel : this.settings.tailsLabel;
        
        this.history.unshift({
            result: result,
            label: label,
            time: timeStr,
            timestamp: now.getTime()
        });

        if (this.history.length > 50) {
            this.history.pop();
        }

        this.updateHistoryUI();
        this.saveToLocalStorage();
    }

    formatTime(date) {
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${month}-${day} ${hours}:${minutes}:${seconds}`;
    }

    updateHistoryUI() {
        const list = document.getElementById('history-list');
        
        if (this.history.length === 0) {
            list.innerHTML = '<p class="empty-history">暂无记录</p>';
            return;
        }

        list.innerHTML = this.history.map((item, index) => `
            <div class="history-item">
                <span class="history-result ${item.result}">#${this.history.length - index} ${item.label}</span>
                <span class="history-time">${item.time}</span>
            </div>
        `).join('');
    }

    clearStats() {
        if (confirm('确定要清空所有统计数据和历史记录吗？')) {
            this.stats = { heads: 0, tails: 0, total: 0 };
            this.history = [];
            this.updateUI();
            this.saveToLocalStorage();
        }
    }

    makeDecision() {
        if (this.isFlipping) return;

        const textarea = document.getElementById('decision-options');
        const options = textarea.value.split('\n')
            .map(opt => opt.trim())
            .filter(opt => opt.length > 0);

        if (options.length < 2) {
            alert('请至少输入 2 个选项！');
            return;
        }

        this.isFlipping = true;
        const btn = document.getElementById('make-decision-btn');
        btn.disabled = true;

        const selectedIndex = Math.floor(Math.random() * options.length);
        const selectedOption = options[selectedIndex];

        document.getElementById('decision-heads').textContent = '?';
        document.getElementById('decision-tails').textContent = '?';

        const coin = document.getElementById('decision-coin');
        coin.style.transition = 'none';
        coin.style.transform = 'rotateY(0deg)';
        
        void coin.offsetWidth;

        const flipCount = Math.floor(Math.random() * 3) + 3;
        const totalRotation = flipCount * 360;
        
        coin.style.transition = `transform ${1.5 + Math.random() * 0.5}s cubic-bezier(0.25, 0.46, 0.45, 0.94)`;
        coin.style.transform = `rotateY(${totalRotation}deg)`;

        if (this.settings.soundEnabled) {
            this.playFlipSound();
        }

        setTimeout(() => {
            this.isFlipping = false;
            btn.disabled = false;
            
            document.getElementById('decision-heads').textContent = selectedOption;
            document.getElementById('decision-tails').textContent = selectedOption;
            
            const resultDisplay = document.getElementById('decision-result');
            resultDisplay.innerHTML = `<p class="result">${selectedOption}</p>`;
        }, 2000);
    }

    changeSkin(skin) {
        this.settings.skin = skin;
        this.applySkinStyle();
        this.saveToLocalStorage();
    }

    applySkinStyle() {
        const skins = {
            gold: {
                gradient: 'linear-gradient(145deg, #ffd700, #daa520, #ffd700)',
                border: '#b8860b'
            },
            game: {
                gradient: 'linear-gradient(145deg, #ff6b6b, #c44569, #ff6b6b)',
                border: '#ab3d5a'
            },
            silver: {
                gradient: 'linear-gradient(145deg, #c0c0c0, #a8a8a8, #c0c0c0)',
                border: '#808080'
            },
            copper: {
                gradient: 'linear-gradient(145deg, #b87333, #8b5a2b, #b87333)',
                border: '#654321'
            }
        };

        const skin = skins[this.settings.skin];
        const style = document.getElementById('coin-skin-style') || document.createElement('style');
        style.id = 'coin-skin-style';
        style.textContent = `
            .coin-face {
                background: ${skin.gradient};
                border-color: ${skin.border};
            }
        `;
        
        if (!document.getElementById('coin-skin-style')) {
            document.head.appendChild(style);
        }
    }

    applyLabels() {
        const headsInput = document.getElementById('custom-heads');
        const tailsInput = document.getElementById('custom-tails');
        
        const headsLabel = headsInput.value.trim() || '正面';
        const tailsLabel = tailsInput.value.trim() || '反面';

        this.settings.headsLabel = headsLabel;
        this.settings.tailsLabel = tailsLabel;

        document.getElementById('heads-label').textContent = headsLabel;
        document.getElementById('tails-label').textContent = tailsLabel;

        this.saveToLocalStorage();
    }

    resetLabels() {
        this.settings.headsLabel = '正面';
        this.settings.tailsLabel = '反面';
        
        document.getElementById('custom-heads').value = '正面';
        document.getElementById('custom-tails').value = '反面';
        document.getElementById('heads-label').textContent = '正面';
        document.getElementById('tails-label').textContent = '反面';

        this.saveToLocalStorage();
    }

    playFlipSound() {
        if (!this.audioContext) return;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 0.5);
        
        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.5);
    }

    saveToLocalStorage() {
        try {
            localStorage.setItem('coinFlipApp', JSON.stringify({
                stats: this.stats,
                history: this.history,
                settings: this.settings
            }));
        } catch (e) {
            console.log('Failed to save to localStorage:', e);
        }
    }

    loadFromLocalStorage() {
        try {
            const data = localStorage.getItem('coinFlipApp');
            if (data) {
                const parsed = JSON.parse(data);
                if (parsed.stats) this.stats = parsed.stats;
                if (parsed.history) this.history = parsed.history;
                if (parsed.settings) {
                    this.settings = { ...this.settings, ...parsed.settings };
                }
            }
        } catch (e) {
            console.log('Failed to load from localStorage:', e);
        }
    }

    updateUI() {
        document.getElementById('heads-count').textContent = this.stats.heads;
        document.getElementById('tails-count').textContent = this.stats.tails;
        document.getElementById('total-count').textContent = this.stats.total;

        document.getElementById('custom-heads').value = this.settings.headsLabel;
        document.getElementById('custom-tails').value = this.settings.tailsLabel;
        document.getElementById('heads-label').textContent = this.settings.headsLabel;
        document.getElementById('tails-label').textContent = this.settings.tailsLabel;

        document.getElementById('sound-enabled').checked = this.settings.soundEnabled;

        const skinRadio = document.querySelector(`input[name="coin-skin"][value="${this.settings.skin}"]`);
        if (skinRadio) skinRadio.checked = true;
        this.applySkinStyle();

        this.updateHistoryUI();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new CoinFlipApp();
});
