// Renderer Process - Handles UI interactions and communicates with main process

const state = {
    folders: [],
    settings: {},
    activityLog: [],
    activeProgress: {}
};

// DOM Elements
const navItems = document.querySelectorAll('.nav-item');
const pages = document.querySelectorAll('.page');
const folderList = document.getElementById('folder-list');
const addFolderBtn = document.getElementById('add-folder-btn');
const openWebBtn = document.getElementById('open-web-btn');
const activityLog = document.getElementById('activity-log');
const clearLogBtn = document.getElementById('clear-log-btn');
const backendUrlInput = document.getElementById('backend-url-input');
const saveBackendBtn = document.getElementById('save-backend-btn');
const autoScanToggle = document.getElementById('auto-scan-toggle');
const statFolders = document.getElementById('stat-folders');
const statIndexed = document.getElementById('stat-indexed');
const statLastSync = document.getElementById('stat-last-sync');

// Navigation
navItems.forEach(item => {
    item.addEventListener('click', () => {
        navItems.forEach(n => n.classList.remove('active'));
        pages.forEach(p => p.classList.remove('active'));
        item.classList.add('active');
        document.getElementById(`${item.dataset.page}-page`).classList.add('active');
    });
});

// Format relative time
function formatTime(timestamp) {
    if (!timestamp) return 'Never';
    const date = new Date(timestamp);
    const diff = Date.now() - date.getTime();

    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString();
}

// Activity logging
function addActivity(type, message) {
    const time = new Date().toLocaleTimeString('en-US', { hour12: false });
    state.activityLog.unshift({ type, message, time });
    state.activityLog = state.activityLog.slice(0, 100);
    renderActivityLog();
}

function renderActivityLog() {
    if (state.activityLog.length === 0) {
        activityLog.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
                        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
                    </svg>
                </div>
                <h3>No activity yet</h3>
                <p>Start scanning a folder to see activity</p>
            </div>
        `;
        return;
    }

    activityLog.innerHTML = state.activityLog.map(item => `
        <div class="activity-item">
            <span class="time">${item.time}</span>
            <span class="type ${item.type}"></span>
            <span class="message">${escapeHtml(item.message)}</span>
        </div>
    `).join('');
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// Render folder list
function renderFolders() {
    if (state.folders.length === 0) {
        folderList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
                        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
                    </svg>
                </div>
                <h3>No folders yet</h3>
                <p>Click "Add Folder" to give FaceVault permission to scan photos</p>
            </div>
        `;
        return;
    }

    folderList.innerHTML = state.folders.map(folder => {
        const progress = state.activeProgress[folder.path];
        const percentage = progress && progress.total > 0
            ? Math.round((progress.processed / progress.total) * 100)
            : 0;

        return `
        <div class="folder-card">
            <div class="folder-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
                </svg>
            </div>
            <div class="folder-info">
                <div class="folder-name">${escapeHtml(folder.name)}</div>
                <div class="folder-path">${escapeHtml(folder.path)}</div>
                <div class="folder-meta">
                    <span class="status-chip ${folder.status}">${folder.status}</span>
                    ${folder.indexedImages > 0 ? `<span class="meta-chip">${folder.indexedImages} indexed</span>` : ''}
                    ${folder.lastScanned ? `<span class="meta-chip">${formatTime(folder.lastScanned)}</span>` : ''}
                </div>
                ${progress && progress.status === 'scanning' ? `
                    <div class="progress-section">
                        <div class="progress-info">
                            <span>${progress.phase === 'processing' ? 'Processing' : 'Scanning'}: ${progress.processed}/${progress.total}</span>
                            <span>${percentage}%</span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${percentage}%"></div>
                        </div>
                    </div>
                ` : ''}
            </div>
            <div class="folder-actions">
                ${folder.status === 'pending' || folder.status === 'error'
                    ? `<button class="btn-action" onclick="scanFolder('${escapeHtml(folder.path).replace(/'/g, "\\'")}')">Start Scan</button>`
                    : folder.status === 'scanning'
                    ? `<button class="btn-danger" onclick="cancelFolder('${escapeHtml(folder.path).replace(/'/g, "\\'")}')">Cancel</button>`
                    : `<button class="btn-action" onclick="scanFolder('${escapeHtml(folder.path).replace(/'/g, "\\'")}')">Rescan</button>`
                }
                <button class="btn-danger" onclick="removeFolder('${escapeHtml(folder.path).replace(/'/g, "\\'")}')">Remove</button>
            </div>
        </div>
        `;
    }).join('');

    updateStats();
}

function updateStats() {
    const watching = state.folders.filter(f => f.status === 'watching' || f.status === 'scanning').length;
    statFolders.textContent = watching;
    statIndexed.textContent = (state.settings.totalIndexed || 0).toLocaleString();
    statLastSync.textContent = formatTime(state.settings.lastSync);
}

// Actions
window.scanFolder = async (path) => {
    addActivity('info', `Starting scan: ${path}`);
    await window.faceVault.scanFolder(path);
    await loadFolders();
};

window.cancelFolder = async (path) => {
    await window.faceVault.cancelScan(path);
    addActivity('warning', `Scan cancelled: ${path}`);
    delete state.activeProgress[path];
    await loadFolders();
};

window.removeFolder = async (path) => {
    if (confirm(`Remove folder "${path}" from FaceVault?\n\nThis will stop watching but won't delete your files.`)) {
        await window.faceVault.removeFolder(path);
        delete state.activeProgress[path];
        addActivity('warning', `Folder removed: ${path}`);
        await loadFolders();
    }
};

addFolderBtn.addEventListener('click', async () => {
    const result = await window.faceVault.selectFolder();
    if (result && !result.error) {
        addActivity('success', `Folder added: ${result.path}`);
        await loadFolders();
        // Auto-start scanning
        window.scanFolder(result.path);
    } else if (result?.error) {
        addActivity('warning', result.error);
    }
});

openWebBtn.addEventListener('click', () => {
    window.faceVault.openExternal(state.settings.backendUrl || 'https://face-match-hub-1.preview.emergentagent.com');
});

clearLogBtn.addEventListener('click', () => {
    state.activityLog = [];
    renderActivityLog();
});

saveBackendBtn.addEventListener('click', async () => {
    const url = backendUrlInput.value.trim().replace(/\/$/, '');
    await window.faceVault.updateSettings({ backendUrl: url });
    addActivity('info', `Backend URL updated: ${url}`);
    await loadSettings();

    // Test connection
    try {
        const response = await fetch(`${url}/api/health`);
        if (response.ok) {
            addActivity('success', 'Backend connection successful');
        } else {
            addActivity('error', `Backend returned status ${response.status}`);
        }
    } catch (e) {
        addActivity('error', `Failed to connect: ${e.message}`);
    }
});

autoScanToggle.addEventListener('change', async () => {
    await window.faceVault.updateSettings({ autoScan: autoScanToggle.checked });
    addActivity('info', `Auto-scan ${autoScanToggle.checked ? 'enabled' : 'disabled'}`);
});

// Load initial data
async function loadFolders() {
    state.folders = await window.faceVault.listFolders();
    renderFolders();
}

async function loadSettings() {
    state.settings = await window.faceVault.getSettings();
    backendUrlInput.value = state.settings.backendUrl || '';
    autoScanToggle.checked = state.settings.autoScan !== false;
    updateStats();
}

// Listen for scan events
window.faceVault.onScanProgress((data) => {
    state.activeProgress[data.folderPath] = data;
    renderFolders();
});

window.faceVault.onScanComplete((data) => {
    state.activeProgress[data.folderPath] = data;
    addActivity('success', `Completed: ${data.indexed} faces indexed from ${data.folderPath.split(/[\\/]/).pop()}`);
    loadFolders();
    loadSettings();
});

window.faceVault.onScanError((data) => {
    addActivity('error', data.message || 'Scan error occurred');
    loadFolders();
});

window.faceVault.onFileAdded((data) => {
    addActivity('info', `New file detected: ${data.filename}`);
});

// Initialize
(async () => {
    await loadSettings();
    await loadFolders();
    addActivity('info', 'FaceVault Desktop started');
})();

// Refresh stats every 30s
setInterval(() => updateStats(), 30000);
