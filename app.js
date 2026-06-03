const STORAGE_KEYS = {
    PIECES: 'piano_pieces',
    PRACTICE_RECORDS: 'piano_practice_records'
};

function getPieces() {
    const data = localStorage.getItem(STORAGE_KEYS.PIECES);
    return data ? JSON.parse(data) : [];
}

function savePieces(pieces) {
    localStorage.setItem(STORAGE_KEYS.PIECES, JSON.stringify(pieces));
}

function getPracticeRecords() {
    const data = localStorage.getItem(STORAGE_KEYS.PRACTICE_RECORDS);
    return data ? JSON.parse(data) : [];
}

function savePracticeRecords(records) {
    localStorage.setItem(STORAGE_KEYS.PRACTICE_RECORDS, JSON.stringify(records));
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function formatDate(date) {
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getToday() {
    return formatDate(new Date());
}

function initTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.dataset.tab;
            
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            document.getElementById(tabId).classList.add('active');
        });
    });
}

const VALID_DIFFICULTIES = ['入门', '初级', '中级', '高级'];
const VALID_STATUSES = ['学习中', '已掌握', '暂停'];
const VALID_RATINGS = ['熟悉', '一般', '生疏'];

function initPieceForm() {
    const form = document.getElementById('pieceForm');
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('pieceName').value.trim();
        const difficulty = document.getElementById('difficulty').value;
        const status = document.getElementById('pieceStatus').value;
        
        if (!name) {
            alert('请输入曲名！');
            return;
        }
        
        if (!VALID_DIFFICULTIES.includes(difficulty)) {
            alert('请选择有效的难度级别！');
            return;
        }
        
        if (!VALID_STATUSES.includes(status)) {
            alert('请选择有效的曲目状态！');
            return;
        }
        
        const piece = {
            id: generateId(),
            name: name,
            composer: document.getElementById('composer').value.trim(),
            difficulty: difficulty,
            status: status,
            createdAt: getToday()
        };
        
        const pieces = getPieces();
        pieces.unshift(piece);
        savePieces(pieces);
        
        form.reset();
        renderPieceList();
        updatePracticePieceOptions();
        updateStats();
        
        alert('曲目添加成功！');
    });
}

function renderPieceList() {
    const pieces = getPieces();
    const container = document.getElementById('pieceList');
    
    if (pieces.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🎵</div>
                <div>暂无曲目，快去添加吧！</div>
            </div>
        `;
        return;
    }
    
    container.innerHTML = pieces.map(piece => `
        <div class="piece-card">
            <div class="piece-info">
                <div class="piece-name">${piece.name}</div>
                <div class="piece-meta">
                    ${piece.composer ? `<span>🎤 ${piece.composer}</span>` : ''}
                    <span class="difficulty-tag ${piece.difficulty}">${piece.difficulty}</span>
                    <span class="status-tag ${piece.status}">${piece.status}</span>
                </div>
            </div>
            <div class="piece-actions">
                <button class="btn-delete" onclick="deletePiece('${piece.id}')">删除</button>
            </div>
        </div>
    `).join('');
}

function deletePiece(id) {
    if (!confirm('确定要删除这个曲目吗？相关的练习记录也会被删除。')) return;
    
    let pieces = getPieces();
    pieces = pieces.filter(p => p.id !== id);
    savePieces(pieces);
    
    let records = getPracticeRecords();
    records = records.filter(r => r.pieceId !== id);
    savePracticeRecords(records);
    
    renderPieceList();
    renderPracticeList();
    updatePracticePieceOptions();
    updateStats();
}

function updatePracticePieceOptions() {
    const pieces = getPieces();
    const select = document.getElementById('practicePiece');
    
    select.innerHTML = '<option value="">请选择曲目</option>' + 
        pieces.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
}

function initPracticeForm() {
    const form = document.getElementById('practiceForm');
    document.getElementById('practiceDate').value = getToday();
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const pieceId = document.getElementById('practicePiece').value;
        const durationInput = document.getElementById('practiceDuration').value;
        const rating = document.getElementById('practiceRating').value;
        const date = document.getElementById('practiceDate').value;
        
        if (!pieceId) {
            alert('请选择曲目！');
            return;
        }
        
        if (!date) {
            alert('请选择日期！');
            return;
        }
        
        const duration = parseInt(durationInput);
        if (!durationInput || isNaN(duration) || duration <= 0 || !Number.isInteger(duration)) {
            alert('练习时长必须是正整数！');
            return;
        }
        
        if (!VALID_RATINGS.includes(rating)) {
            alert('请选择有效的自评状态！');
            return;
        }
        
        const bpmInput = document.getElementById('practiceBPM').value;
        let bpm = null;
        if (bpmInput) {
            bpm = parseInt(bpmInput);
            if (isNaN(bpm) || bpm <= 0 || !Number.isInteger(bpm)) {
                alert('BPM必须是正整数！');
                return;
            }
        }
        
        const record = {
            id: generateId(),
            pieceId: pieceId,
            date: date,
            duration: duration,
            bpm: bpm,
            rating: rating,
            createdAt: getToday()
        };
        
        const records = getPracticeRecords();
        records.unshift(record);
        savePracticeRecords(records);
        
        form.reset();
        document.getElementById('practiceDate').value = getToday();
        document.getElementById('practiceRating').value = '熟悉';
        
        renderPracticeList();
        updateStats();
        
        alert('练习记录保存成功！');
    });
}

function renderPracticeList() {
    const records = getPracticeRecords();
    const pieces = getPieces();
    const container = document.getElementById('practiceList');
    
    if (records.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📝</div>
                <div>暂无练习记录，开始记录你的练琴时光吧！</div>
            </div>
        `;
        return;
    }
    
    const getPieceName = (id) => {
        const piece = pieces.find(p => p.id === id);
        return piece ? piece.name : '未知曲目';
    };
    
    container.innerHTML = records.map(record => `
        <div class="practice-card">
            <div class="practice-info">
                <div class="practice-piece">${getPieceName(record.pieceId)}</div>
                <div class="practice-meta">
                    <span>📅 ${record.date}</span>
                    <span>⏱ ${record.duration} 分钟</span>
                    ${record.bpm ? `<span>🎵 ${record.bpm} BPM</span>` : ''}
                    <span class="rating-tag ${record.rating}">${record.rating}</span>
                </div>
            </div>
            <div class="piece-actions">
                <button class="btn-delete" onclick="deleteRecord('${record.id}')">删除</button>
            </div>
        </div>
    `).join('');
}

function deleteRecord(id) {
    if (!confirm('确定要删除这条练习记录吗？')) return;
    
    let records = getPracticeRecords();
    records = records.filter(r => r.id !== id);
    savePracticeRecords(records);
    
    renderPracticeList();
    updateStats();
}

function calculateStreak() {
    const records = getPracticeRecords();
    if (records.length === 0) return 0;
    
    const practiceDates = new Set(records.map(r => r.date));
    
    let streak = 0;
    let currentDate = new Date();
    
    if (!practiceDates.has(formatDate(currentDate))) {
        currentDate.setDate(currentDate.getDate() - 1);
    }
    
    while (true) {
        const dateStr = formatDate(currentDate);
        if (practiceDates.has(dateStr)) {
            streak++;
            currentDate.setDate(currentDate.getDate() - 1);
        } else {
            break;
        }
    }
    
    return streak;
}

function calculateWeeklyTotal() {
    const records = getPracticeRecords();
    const today = new Date();
    const dayOfWeek = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
    monday.setHours(0, 0, 0, 0);
    
    return records
        .filter(r => new Date(r.date) >= monday)
        .reduce((sum, r) => sum + r.duration, 0);
}

function calculateDifficultyStats() {
    const pieces = getPieces();
    const stats = {};
    
    ['入门', '初级', '中级', '高级'].forEach(d => stats[d] = 0);
    pieces.forEach(p => stats[p.difficulty]++);
    
    return stats;
}

function calculateTopPieces() {
    const records = getPracticeRecords();
    const pieces = getPieces();
    
    const durationByPiece = {};
    records.forEach(r => {
        if (!durationByPiece[r.pieceId]) {
            durationByPiece[r.pieceId] = 0;
        }
        durationByPiece[r.pieceId] += r.duration;
    });
    
    const sorted = Object.entries(durationByPiece)
        .map(([id, duration]) => ({
            id,
            name: pieces.find(p => p.id === id)?.name || '未知曲目',
            duration
        }))
        .sort((a, b) => b.duration - a.duration)
        .slice(0, 3);
    
    return sorted;
}

function updateStats() {
    document.getElementById('streakDays').textContent = calculateStreak();
    document.getElementById('weeklyTotal').textContent = calculateWeeklyTotal();
    document.getElementById('totalPieces').textContent = getPieces().length;
    document.getElementById('totalRecords').textContent = getPracticeRecords().length;
    
    const difficultyStats = calculateDifficultyStats();
    const difficultyContainer = document.getElementById('difficultyStats');
    difficultyContainer.innerHTML = Object.entries(difficultyStats).map(([name, count]) => `
        <div class="difficulty-item">
            <span class="difficulty-name">${name}</span>
            <span class="difficulty-count">${count} 首</span>
        </div>
    `).join('');
    
    const topPieces = calculateTopPieces();
    const topContainer = document.getElementById('topPieces');
    if (topPieces.length === 0) {
        topContainer.innerHTML = `
            <div class="empty-state" style="padding: 20px;">
                <div style="font-size: 14px;">暂无练习数据</div>
            </div>
        `;
    } else {
        topContainer.innerHTML = topPieces.map((piece, index) => `
            <div class="top-item">
                <div class="top-rank rank-${index + 1}">${index + 1}</div>
                <div class="top-info">
                    <div class="top-name">${piece.name}</div>
                    <div class="top-duration">累计 ${piece.duration} 分钟</div>
                </div>
            </div>
        `).join('');
    }
    
    drawChart();
}

function drawChart() {
    const canvas = document.getElementById('practiceChart');
    const ctx = canvas.getContext('2d');
    const records = getPracticeRecords();
    
    const width = canvas.width;
    const height = canvas.height;
    const padding = { top: 30, right: 20, bottom: 50, left: 50 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;
    
    ctx.clearRect(0, 0, width, height);
    
    const dates = [];
    for (let i = 13; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        dates.push(formatDate(date));
    }
    
    const durationByDate = {};
    dates.forEach(d => durationByDate[d] = 0);
    records.forEach(r => {
        if (durationByDate[r.date] !== undefined) {
            durationByDate[r.date] += r.duration;
        }
    });
    
    const maxDuration = Math.max(...Object.values(durationByDate), 60);
    
    const barWidth = chartWidth / 14 - 8;
    const barGap = 8;
    
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    const gridLines = 5;
    for (let i = 0; i <= gridLines; i++) {
        const y = padding.top + (chartHeight / gridLines) * i;
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(width - padding.right, y);
        ctx.stroke();
        
        const value = Math.round(maxDuration - (maxDuration / gridLines) * i);
        ctx.fillStyle = '#999';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(value + 'min', padding.left - 10, y + 4);
    }
    
    const gradient = ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom);
    gradient.addColorStop(0, '#667eea');
    gradient.addColorStop(1, '#764ba2');
    
    dates.forEach((date, index) => {
        const duration = durationByDate[date];
        const barHeight = chartHeight * (duration / maxDuration);
        const x = padding.left + index * (barWidth + barGap);
        const y = padding.top + chartHeight - barHeight;
        
        ctx.strokeStyle = '#ddd';
        ctx.lineWidth = 1;
        ctx.setLineDash([]);
        ctx.strokeRect(x, padding.top, barWidth, chartHeight);
        
        if (duration > 0) {
            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, barWidth, barHeight);
            
            ctx.fillStyle = '#667eea';
            ctx.font = 'bold 11px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(duration, x + barWidth / 2, y - 6);
        }
        
        const dateObj = new Date(date);
        const dateStr = `${dateObj.getMonth() + 1}/${dateObj.getDate()}`;
        ctx.fillStyle = '#666';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(dateStr, x + barWidth / 2, height - padding.bottom + 20);
        
        const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
        const weekday = weekdays[dateObj.getDay()];
        ctx.fillText('周' + weekday, x + barWidth / 2, height - padding.bottom + 35);
    });
}

function init() {
    initTabs();
    initPieceForm();
    initPracticeForm();
    renderPieceList();
    renderPracticeList();
    updatePracticePieceOptions();
    updateStats();
}

document.addEventListener('DOMContentLoaded', init);
