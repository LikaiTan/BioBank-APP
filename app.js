const devices = [
  { id: 'FZ-80-1', name: '-80℃ Freezer (900L class)' },
  { id: 'LN2-1', name: 'Liquid Nitrogen Tank' },
];

const defaultBoxes = [
  { id: 'BOX-FZ-1', deviceId: 'FZ-80-1', shelf: 5, rack: 1 },
  { id: 'BOX-FZ-2', deviceId: 'FZ-80-1', shelf: 4, rack: 2 },
  { id: 'BOX-FZ-3', deviceId: 'FZ-80-1', shelf: 3, rack: 3 },
  { id: 'BOX-FZ-4', deviceId: 'FZ-80-1', shelf: 2, rack: 4 },
  { id: 'BOX-LN2-1', deviceId: 'LN2-1', canister: 1 },
];

const deviceLayouts = {
  'FZ-80-1': {
    type: 'ult900',
    shelves: 5,
    racksPerShelf: 4,
    description: {
      en: 'Approximate 900L ULT layout: 5 adjustable shelves × 4 rack slots each',
      zh: '900L 级超低温示意：5 层可调搁板 × 每层 4 个冻存架位',
    },
  },
  'LN2-1': {
    type: 'ln2',
    canisters: 6,
    description: {
      en: 'Simplified upright LN2 with six canister positions',
      zh: '立式液氮罐示意：6 个提筒位',
    },
  },
};

const defaultSamples = [
  {
    id: 'SMP-001',
    name: 'Lung Tissue V1',
    type: 'tissue',
    source: 'PT-1001',
    organ: 'Lung',
    deviceId: 'FZ-80-1',
    boxId: 'BOX-FZ-1',
    position: 'A1',
    note: 'Baseline biopsy',
    status: 'in',
    createdAt: '2024-01-02T10:00:00Z',
    updatedAt: '2024-01-02T10:00:00Z',
  },
  {
    id: 'SMP-002',
    name: 'PBMC Visit 2',
    type: 'pbmc',
    source: 'PT-1002',
    organ: 'PBMC',
    deviceId: 'FZ-80-1',
    boxId: 'BOX-FZ-2',
    position: 'A2',
    note: 'Aliquot 2mL',
    status: 'in',
    createdAt: '2024-01-05T09:15:00Z',
    updatedAt: '2024-01-05T09:15:00Z',
  },
  {
    id: 'SMP-003',
    name: 'Plasma Panel',
    type: 'plasma',
    source: 'PT-1003',
    organ: 'Plasma',
    deviceId: 'LN2-1',
    boxId: 'BOX-LN2-1',
    position: 'B1',
    note: 'Retrieved for assay',
    status: 'out',
    createdAt: '2024-01-06T12:30:00Z',
    updatedAt: '2024-01-10T08:10:00Z',
  },
];

const storageKeys = {
  samples: 'lab_biobank_samples',
  boxes: 'lab_biobank_boxes',
  memory: 'lab_biobank_last_entry',
  lang: 'lab_biobank_lang',
};

let samples = [];
let boxes = [];
let currentLanguage = localStorage.getItem(storageKeys.lang) || 'en';
let scanning = false;
let videoStream = null;
let useBackCamera = true;
let selectedPosition = null;

const translations = {
  en: {
    dashboard: 'Dashboard',
    scan: 'Scan',
    boxes: 'Boxes',
    sampleIn: 'Sample In',
    sampleSearch: 'Search',
    resetData: 'Reset Data',
    startScan: 'Start Scan',
    switchCamera: 'Switch Camera',
    device: 'Device',
    box: 'Box',
    position: 'Position',
    sampleId: 'Sample ID',
    sampleName: 'Sample Name',
    sampleType: 'Sample Type',
    typeCell: 'Cell',
    typeTissue: 'Tissue',
    typePBMC: 'PBMC',
    typePlasma: 'Plasma',
    typeDNA: 'DNA',
    source: 'Source',
    organ: 'Organ',
    note: 'Note',
    save: 'Save',
    clearMemory: 'Clear Memory',
    search: 'Search',
    statusFilter: 'Status',
    inStorageOnly: 'In Storage',
    takenOutOnly: 'Taken Out',
    destroyedOnly: 'Destroyed',
    allStatuses: 'All',
    freezerLayout: 'Freezer Layout',
    occupiedSlot: 'Occupied rack',
    emptySlot: 'Empty rack',
    shelfLabel: 'Shelf',
    rackLabel: 'Rack',
    canisterLabel: 'Canister',
    sampleDetails: 'Sample Details',
    status: 'Status',
    inStorage: 'In Storage',
    takenOut: 'Taken Out',
    destroyed: 'Destroyed',
    out: 'Check-out / Destroy',
    goToBox: 'Locate Box',
    noResults: 'No results found',
    sampleCreated: 'Sample saved',
    positionTaken: 'Position already occupied',
    missingPosition: 'Position is required',
    total: 'Total',
    used: 'Used',
    free: 'Free',
  },
  zh: {
    dashboard: '首页',
    scan: '扫码',
    boxes: '冻存盒',
    sampleIn: '样本入库',
    sampleSearch: '样本查找',
    resetData: '清空数据',
    startScan: '开始扫码',
    switchCamera: '切换摄像头',
    device: '设备',
    box: '盒子',
    position: '孔位',
    sampleId: '样本编号',
    sampleName: '样本名称',
    sampleType: '样本类型',
    typeCell: '细胞',
    typeTissue: '组织',
    typePBMC: 'PBMC',
    typePlasma: '血浆',
    typeDNA: 'DNA',
    source: '来源',
    organ: '组织',
    note: '备注',
    save: '保存',
    clearMemory: '清空记忆',
    search: '搜索',
    statusFilter: '状态',
    inStorageOnly: '在库',
    takenOutOnly: '已取出',
    destroyedOnly: '已销毁',
    allStatuses: '全部',
    freezerLayout: '冰箱示意',
    occupiedSlot: '已放置架位',
    emptySlot: '空架位',
    shelfLabel: '搁板',
    rackLabel: '架位',
    canisterLabel: '提筒',
    sampleDetails: '样本详情',
    status: '状态',
    inStorage: '在库',
    takenOut: '已取出',
    destroyed: '已销毁',
    out: '出库/销毁',
    goToBox: '定位到孔位',
    noResults: '没有结果',
    sampleCreated: '样本已保存',
    positionTaken: '孔位已被占用',
    missingPosition: '请选择孔位',
    total: '总孔位',
    used: '已占用',
    free: '空余',
  },
};

function translatePage() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = translations[currentLanguage][key] || key;
  });
  document.documentElement.lang = currentLanguage;
}

function saveState() {
  localStorage.setItem(storageKeys.samples, JSON.stringify(samples));
  localStorage.setItem(storageKeys.boxes, JSON.stringify(boxes));
}

function loadState() {
  const storedSamples = localStorage.getItem(storageKeys.samples);
  samples = storedSamples ? JSON.parse(storedSamples) : defaultSamples.map(s => ({ ...s }));

  const storedBoxes = localStorage.getItem(storageKeys.boxes);
  boxes = storedBoxes ? JSON.parse(storedBoxes) : defaultBoxes.map(box => ({
    ...box,
    slots: generateSlots(),
  }));
  boxes.forEach(box => {
    if (!box.slots) box.slots = generateSlots();
  });
}

function generateSlots() {
  const slots = {};
  const letters = 'ABCDEFGHIJ'.split('');
  for (const letter of letters) {
    for (let i = 1; i <= 10; i++) {
      slots[`${letter}${i}`] = null;
    }
  }
  return slots;
}

function syncSlotsFromSamples() {
  boxes.forEach(box => Object.keys(box.slots).forEach(pos => box.slots[pos] = null));
  samples.forEach(sample => {
    if (sample.status === 'in' && sample.boxId && sample.position) {
      const box = boxes.find(b => b.id === sample.boxId);
      if (box) box.slots[sample.position] = sample.id;
    }
  });
}

function renderDevices() {
  const container = document.getElementById('device-cards');
  container.innerHTML = '';
  devices.forEach(device => {
    const total = boxes.filter(b => b.deviceId === device.id).length * 100;
    const used = samples.filter(s => s.deviceId === device.id && s.status === 'in').length;
    const card = document.createElement('div');
    card.className = 'card device-card';
    card.innerHTML = `
      <h3>${device.name} (${device.id})</h3>
      <div class="counts">
        <span class="badge total">${translations[currentLanguage].total}: ${total}</span>
        <span class="badge used">${translations[currentLanguage].used}: ${used}</span>
        <span class="badge free">${translations[currentLanguage].free}: ${total - used}</span>
      </div>
    `;
    card.addEventListener('click', () => {
      document.querySelector('.tab-btn[data-target="boxes"]').click();
      document.getElementById('device-select').value = device.id;
      updateBoxSelect();
    });
    container.appendChild(card);
  });
}

function updateSelectors() {
  const deviceSelect = document.getElementById('device-select');
  const formDevice = document.getElementById('form-device');
  const searchDevice = document.getElementById('search-device');

  [deviceSelect, formDevice, searchDevice].forEach(select => {
    select.innerHTML = devices.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
  });
}

function updateBoxSelect() {
  const deviceId = document.getElementById('device-select').value;
  const boxSelect = document.getElementById('box-select');
  const formBox = document.getElementById('form-box');
  const availableBoxes = boxes.filter(b => b.deviceId === deviceId);
  boxSelect.innerHTML = availableBoxes.map(b => `<option value="${b.id}">${b.id}</option>`).join('');
  formBox.innerHTML = boxes.map(b => `<option value="${b.id}">${b.id}</option>`).join('');
  if (!availableBoxes.find(b => b.id === boxSelect.value) && availableBoxes[0]) boxSelect.value = availableBoxes[0].id;
  renderDeviceLayout(deviceId);
  renderGrid();
}

function renderGrid(highlightId = null) {
  const boxId = document.getElementById('box-select').value;
  const box = boxes.find(b => b.id === boxId);
  const grid = document.getElementById('grid');
  const info = document.getElementById('box-info');
  if (!box) return;
  const usedCount = Object.values(box.slots).filter(Boolean).length;
  info.textContent = `${box.id} • ${translations[currentLanguage].used}: ${usedCount}/100`;

  grid.innerHTML = '';
  Object.entries(box.slots).forEach(([pos, sampleId]) => {
    const cell = document.createElement('div');
    cell.className = 'cell' + (sampleId ? ' used' : '');
    if (highlightId && sampleId === highlightId) cell.classList.add('selected');
    cell.innerHTML = `<span class="pos">${pos}</span>${sampleId ? `<span class="sample-id">${sampleId}</span>` : ''}`;
    cell.addEventListener('click', () => {
      selectedPosition = pos;
      if (sampleId) {
        const sample = samples.find(s => s.id === sampleId);
        openSampleModal(sample);
      } else {
        document.querySelector('.tab-btn[data-target="sample-in"]').click();
        document.getElementById('form-position').value = pos;
        document.getElementById('form-box').value = box.id;
        document.getElementById('form-device').value = box.deviceId;
      }
    });
    grid.appendChild(cell);
  });
}

function usedSlots(box) {
  return Object.values(box.slots || {}).filter(Boolean).length;
}

function renderDeviceLayout(deviceId) {
  const layoutContainer = document.getElementById('device-layout');
  const desc = document.getElementById('layout-desc');
  const layout = deviceLayouts[deviceId];
  layoutContainer.innerHTML = '';
  if (!layout) return;
  desc.textContent = layout.description[currentLanguage] || '';

  if (layout.type === 'ult900') {
    for (let shelf = layout.shelves; shelf >= 1; shelf--) {
      const shelfRow = document.createElement('div');
      shelfRow.className = 'layout-row';
      const shelfLabel = document.createElement('div');
      shelfLabel.className = 'layout-label';
      shelfLabel.textContent = `${translations[currentLanguage].shelfLabel} ${shelf}`;
      shelfRow.appendChild(shelfLabel);

      for (let rack = 1; rack <= layout.racksPerShelf; rack++) {
        const cell = document.createElement('div');
        cell.className = 'layout-cell';
        const box = boxes.find(b => b.deviceId === deviceId && b.shelf === shelf && b.rack === rack);
        if (box) {
          const used = usedSlots(box);
          cell.classList.add(used ? 'occupied' : 'empty');
          cell.innerHTML = `
            <div class="cell-title">${translations[currentLanguage].rackLabel} ${rack}</div>
            <div class="cell-box">${box.id}</div>
            <div class="cell-meta">${used}/100</div>
          `;
          cell.addEventListener('click', () => {
            document.getElementById('box-select').value = box.id;
            renderGrid();
          });
        } else {
          cell.classList.add('empty');
          cell.innerHTML = `
            <div class="cell-title">${translations[currentLanguage].rackLabel} ${rack}</div>
            <div class="cell-box muted">--</div>
          `;
        }
        shelfRow.appendChild(cell);
      }
      layoutContainer.appendChild(shelfRow);
    }
  }

  if (layout.type === 'ln2') {
    const column = document.createElement('div');
    column.className = 'layout-column';
    for (let c = 1; c <= layout.canisters; c++) {
      const cell = document.createElement('div');
      cell.className = 'layout-cell';
      const box = boxes.find(b => b.deviceId === deviceId && b.canister === c);
      if (box) {
        const used = usedSlots(box);
        cell.classList.add(used ? 'occupied' : 'empty');
        cell.innerHTML = `
          <div class="cell-title">${translations[currentLanguage].canisterLabel} ${c}</div>
          <div class="cell-box">${box.id}</div>
          <div class="cell-meta">${used}/100</div>
        `;
        cell.addEventListener('click', () => {
          document.getElementById('box-select').value = box.id;
          renderGrid();
        });
      } else {
        cell.classList.add('empty');
        cell.innerHTML = `
          <div class="cell-title">${translations[currentLanguage].canisterLabel} ${c}</div>
          <div class="cell-box muted">--</div>
        `;
      }
      column.appendChild(cell);
    }
    layoutContainer.appendChild(column);
  }
}

function fillFormMemory() {
  const memory = JSON.parse(localStorage.getItem(storageKeys.memory) || 'null');
  if (!memory) return;
  document.getElementById('sample-type').value = memory.type;
  document.getElementById('sample-organ').value = memory.organ;
  document.getElementById('form-device').value = memory.deviceId;
  updateBoxSelect();
  document.getElementById('form-box').value = memory.boxId;
}

function saveFormMemory({ type, organ, deviceId, boxId }) {
  localStorage.setItem(storageKeys.memory, JSON.stringify({ type, organ, deviceId, boxId }));
}

function handleFormSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('sample-id').value.trim();
  const name = document.getElementById('sample-name').value.trim();
  const type = document.getElementById('sample-type').value;
  const source = document.getElementById('sample-source').value.trim();
  const organ = document.getElementById('sample-organ').value.trim();
  const deviceId = document.getElementById('form-device').value;
  const boxId = document.getElementById('form-box').value;
  const position = document.getElementById('form-position').value.trim().toUpperCase();
  const note = document.getElementById('sample-note').value.trim();
  const statusBox = document.getElementById('form-status');

  if (!position) {
    statusBox.textContent = translations[currentLanguage].missingPosition;
    return;
  }

  const box = boxes.find(b => b.id === boxId);
  if (!box) return;
  if (box.slots[position] && box.slots[position] !== id) {
    statusBox.textContent = translations[currentLanguage].positionTaken;
    return;
  }

  const now = new Date().toISOString();
  let sample = samples.find(s => s.id === id);
  if (sample) {
    sample.name = name;
    sample.type = type;
    sample.source = source;
    sample.organ = organ;
    sample.deviceId = deviceId;
    sample.boxId = boxId;
    sample.position = position;
    sample.status = 'in';
    sample.note = note;
    sample.updatedAt = now;
  } else {
    sample = { id, name, type, source, organ, deviceId, boxId, position, note, status: 'in', createdAt: now, updatedAt: now };
    samples.push(sample);
  }

  saveFormMemory({ type, organ, deviceId, boxId });
  syncSlotsFromSamples();
  saveState();
  renderDevices();
  renderGrid(id);
  statusBox.textContent = translations[currentLanguage].sampleCreated;
  renderSearchResults();
}

function openSampleModal(sample) {
  const modal = document.getElementById('modal');
  const body = document.getElementById('modal-body');
  const title = document.getElementById('modal-title');
  title.textContent = `${translations[currentLanguage].sampleDetails} - ${sample.id}`;
  body.innerHTML = `
    <p><strong>ID:</strong> ${sample.id}</p>
    <p><strong>${translations[currentLanguage].sampleType}:</strong> ${sample.type}</p>
    <p><strong>${translations[currentLanguage].organ}:</strong> ${sample.organ}</p>
    <p><strong>${translations[currentLanguage].device}:</strong> ${sample.deviceId}</p>
    <p><strong>${translations[currentLanguage].box}:</strong> ${sample.boxId}</p>
    <p><strong>${translations[currentLanguage].position}:</strong> ${sample.position}</p>
    <p><strong>${translations[currentLanguage].status}:</strong> ${statusLabel(sample.status)}</p>
    <div class="form-actions">
      <button class="primary" id="locate-btn">${translations[currentLanguage].goToBox}</button>
      <button class="danger" id="out-btn">${translations[currentLanguage].out}</button>
    </div>
  `;
  modal.classList.remove('hidden');

  document.getElementById('locate-btn').onclick = () => {
    modal.classList.add('hidden');
    document.querySelector('.tab-btn[data-target="boxes"]').click();
    document.getElementById('device-select').value = sample.deviceId;
    updateBoxSelect();
    document.getElementById('box-select').value = sample.boxId;
    renderGrid(sample.id);
  };

  document.getElementById('out-btn').onclick = () => {
    const reason = prompt('Reason (optional):');
    sample.status = reason && reason.toLowerCase().includes('destroy') ? 'destroyed' : 'out';
    sample.updatedAt = new Date().toISOString();
    syncSlotsFromSamples();
    saveState();
    renderGrid();
    renderDevices();
    renderSearchResults();
    modal.classList.add('hidden');
  };
}

function statusLabel(status) {
  if (status === 'out') return translations[currentLanguage].takenOut;
  if (status === 'destroyed') return translations[currentLanguage].destroyed;
  return translations[currentLanguage].inStorage;
}

function renderSearchResults() {
  const results = filterSamples();
  const container = document.getElementById('search-results');
  if (!results.length) {
    container.textContent = translations[currentLanguage].noResults;
    return;
  }
  container.innerHTML = '';
  const list = document.createElement('div');
  list.className = 'sample-list';
  results.forEach(sample => {
    const row = document.createElement('div');
    row.className = 'sample-row';
    row.innerHTML = `
      <strong>${sample.id}</strong>
      <span>${translations[currentLanguage].sampleType}: ${sample.type}</span>
      <span>${translations[currentLanguage].device}: ${sample.deviceId} • ${translations[currentLanguage].box}: ${sample.boxId} • ${translations[currentLanguage].position}: ${sample.position || '--'}</span>
      <span class="badge status ${sample.status === 'in' ? 'in' : sample.status === 'destroyed' ? 'destroyed' : 'out'}">${statusLabel(sample.status)}</span>
      <div class="form-actions">
        <button class="primary" data-action="details">${translations[currentLanguage].sampleDetails}</button>
        <button class="danger" data-action="out">${translations[currentLanguage].out}</button>
      </div>
    `;
    row.querySelector('[data-action="details"]').onclick = () => openSampleModal(sample);
    row.querySelector('[data-action="out"]').onclick = () => {
      sample.status = 'out';
      sample.updatedAt = new Date().toISOString();
      syncSlotsFromSamples();
      saveState();
      renderGrid();
      renderDevices();
      renderSearchResults();
    };
    list.appendChild(row);
  });
  container.appendChild(list);
}

function filterSamples() {
  const id = document.getElementById('search-id').value.trim();
  const type = document.getElementById('search-type').value;
  const organ = document.getElementById('search-organ').value.trim();
  const deviceId = document.getElementById('search-device').value;
  const status = document.getElementById('search-status').value || 'in';
  return samples.filter(s => {
    if (id && s.id !== id) return false;
    if (type && s.type !== type) return false;
    if (organ && !s.organ?.toLowerCase().includes(organ.toLowerCase())) return false;
    if (deviceId && s.deviceId !== deviceId) return false;
    if (status !== 'all' && (s.status || 'in') !== status) return false;
    return true;
  });
}

function setFormDefaults(id, boxId, deviceId, position) {
  document.getElementById('sample-id').value = id || '';
  document.getElementById('form-box').value = boxId || boxes[0]?.id;
  document.getElementById('form-device').value = deviceId || boxes[0]?.deviceId;
  document.getElementById('form-position').value = position || '';
}

async function startScan() {
  const video = document.getElementById('video');
  if (videoStream) {
    videoStream.getTracks().forEach(t => t.stop());
  }
  try {
    videoStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: useBackCamera ? 'environment' : 'user' },
    });
    video.srcObject = videoStream;
    await video.play();
    scanning = true;
    scanLoop();
  } catch (err) {
    document.getElementById('scan-result').textContent = err.message;
  }
}

function stopScan() {
  scanning = false;
  if (videoStream) videoStream.getTracks().forEach(t => t.stop());
}

function scanLoop() {
  const video = document.getElementById('video');
  const canvas = document.getElementById('scan-canvas');
  const ctx = canvas.getContext('2d');
  if (video.readyState === video.HAVE_ENOUGH_DATA) {
    canvas.height = video.videoHeight;
    canvas.width = video.videoWidth;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(imageData.data, imageData.width, imageData.height);
    if (code && scanning) {
      handleScanResult(code.data);
      stopScan();
    }
  }
  if (scanning) requestAnimationFrame(scanLoop);
}

function handleScanResult(value) {
  const display = document.getElementById('scan-result');
  display.textContent = value;
  if (value.startsWith('SMP-')) {
    let sample = samples.find(s => s.id === value);
    if (!sample) {
      document.querySelector('.tab-btn[data-target="sample-in"]').click();
      document.getElementById('sample-id').value = value;
    } else {
      openSampleModal(sample);
    }
  } else if (value.startsWith('BOX-')) {
    const box = boxes.find(b => b.id === value);
    if (box) {
      document.querySelector('.tab-btn[data-target="boxes"]').click();
      document.getElementById('device-select').value = box.deviceId;
      updateBoxSelect();
      document.getElementById('box-select').value = box.id;
      renderGrid();
    }
  }
}

function attachEvents() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
      document.getElementById(btn.dataset.target).classList.add('active');
    });
  });

  document.getElementById('device-select').addEventListener('change', updateBoxSelect);
  document.getElementById('box-select').addEventListener('change', () => renderGrid());
  document.getElementById('sample-form').addEventListener('submit', handleFormSubmit);
  document.getElementById('search-btn').addEventListener('click', renderSearchResults);
  document.getElementById('start-scan').addEventListener('click', startScan);
  document.getElementById('switch-camera').addEventListener('click', () => { useBackCamera = !useBackCamera; startScan(); });
  document.getElementById('modal-close').addEventListener('click', () => document.getElementById('modal').classList.add('hidden'));
  document.getElementById('clear-memory').addEventListener('click', () => localStorage.removeItem(storageKeys.memory));
  document.getElementById('reset-data').addEventListener('click', () => {
    if (!confirm('Clear all data?')) return;
    samples = defaultSamples.map(s => ({ ...s }));
    boxes = defaultBoxes.map(b => ({ ...b, slots: generateSlots() }));
    syncSlotsFromSamples();
    localStorage.removeItem(storageKeys.memory);
    saveState();
    renderDevices();
    updateSelectors();
    updateBoxSelect();
    renderSearchResults();
  });
  document.getElementById('lang-toggle').addEventListener('click', () => {
    currentLanguage = currentLanguage === 'en' ? 'zh' : 'en';
    localStorage.setItem(storageKeys.lang, currentLanguage);
    translatePage();
    renderDevices();
    renderDeviceLayout(document.getElementById('device-select').value);
    renderGrid();
    renderSearchResults();
  });
}

function init() {
  loadState();
  syncSlotsFromSamples();
  updateSelectors();
  updateBoxSelect();
  fillFormMemory();
  renderDevices();
  renderSearchResults();
  translatePage();
  attachEvents();
}

document.addEventListener('DOMContentLoaded', init);
