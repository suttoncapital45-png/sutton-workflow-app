import { useEffect } from 'react';
import Head from 'next/head';
import { supabase } from '../lib/supabase';

export default function Home() {
  useEffect(() => {
    // ── STATE ──────────────────────────────────────────────────────────────────
    let nodes = [];
    let connections = [];
    let selectedNodes = new Set();
    let activeColor = '#d4a853';
    let connectMode = false;
    let connectSource = null;
    let connectSourcePort = 'bottom';
    let dragNode = null, dragOffX = 0, dragOffY = 0;
    let multiDragOffsets = {};
    let isGroupDrag = false;
    let ctxPos = { x: 0, y: 0 };
    let pendingEditId = null;
    let selectedEmoji = '🏗️';
    let selectedModalColor = '#d4a853';
    let tempLine = null;
    let zoom = 1;
    let autoSaveTimer = null;
    let isBoxSelecting = false;
    let boxStart = { x: 0, y: 0 };
    let undoStack = [];
    const MAX_UNDO = 30;
    let pendingTabNodeId = null;
    let pendingTabType = 'steps';
    let pendingRenameNid = null;
    let pendingRenameTid = null;
    let stepDragSrc = null;
    let nodeIdCounter = 10;

    const canvas = document.getElementById('canvas');
    const inner = document.getElementById('canvasInner');
    const svg = document.getElementById('connSvg');
    const selectBoxEl = () => document.getElementById('selectBox');

    // ── DEFAULT DATA ──────────────────────────────────────────────────────────
    const DEFAULT_NODES = [
      {
        id: 'n1', x: 900, y: 60, emoji: '🏛️', name: 'SUTTON CAPITAL',
        sub: 'PARENT · STRATEGY · CAPITAL', color: '#d4a853',
        tabs: [
          { id: 't1', label: 'Overview', steps: [{ id: 's1', text: 'Holds all entities and capital' }, { id: 's2', text: 'Funds Fix & Flip acquisitions' }, { id: 's3', text: 'Allocates profit across businesses' }] },
          { id: 't2', label: 'Goals', steps: [{ id: 's4', text: '4-6 Fix & Flip deals per year' }, { id: 's5', text: '$750k+ total revenue' }, { id: 's6', text: '20%+ net profit margin' }] },
          { id: 't3', label: 'KPIs', steps: [], kpis: [{ id: 'k1', label: 'Total Revenue', val: '$400k' }, { id: 'k2', label: 'Net Margin', val: 'TBD' }, { id: 'k3', label: 'Active Deals', val: '0' }] }
        ],
        activeTab: 't1'
      },
      {
        id: 'n2', x: 340, y: 360, emoji: '🏗️', name: 'SUTTON CONSTRUCTION',
        sub: 'GC · REHAB · JUNK REMOVAL', color: '#f97316',
        tabs: [
          { id: 't1', label: 'Pipeline', steps: [{ id: 's1', text: 'Lead comes in → respond within 4hrs' }, { id: 's2', text: 'Site visit & estimate within 48hrs' }, { id: 's3', text: 'Proposal sent → deposit collected' }, { id: 's4', text: 'Contract signed before work starts' }, { id: 's5', text: 'Weekly cost vs estimate tracking' }, { id: 's6', text: 'Final payment at completion' }] },
          { id: 't2', label: 'KPIs', steps: [], kpis: [{ id: 'k1', label: 'Monthly Revenue', val: 'TBD' }, { id: 'k2', label: 'Job Margin', val: '25-35%' }, { id: 'k3', label: 'Active Jobs', val: '0' }, { id: 'k4', label: 'Crew Utilization', val: 'TBD' }] },
          { id: 't3', label: 'Notes', steps: [{ id: 's7', text: 'Pain points: crew scheduling, cost tracking, collections' }, { id: 's8', text: 'Rex (PM agent) handles workflow questions' }] }
        ],
        activeTab: 't1'
      },
      {
        id: 'n3', x: 800, y: 360, emoji: '🔄', name: 'FIX & FLIP',
        sub: 'ACQUIRE · REHAB · SELL', color: '#22c55e',
        tabs: [
          { id: 't1', label: 'Pipeline', steps: [{ id: 's1', text: 'Source deals → 10-15 analyzed/month' }, { id: 's2', text: 'Run Hunter analysis → MAO check' }, { id: 's3', text: 'Offer at or below MAO' }, { id: 's4', text: 'Secure financing → close' }, { id: 's5', text: 'Construction executes rehab' }, { id: 's6', text: 'List with RE license → sell in 45 days' }, { id: 's7', text: 'Close → profit to Sutton Capital' }] },
          { id: 't2', label: 'Criteria', steps: [{ id: 's8', text: 'Purchase below 65% of ARV' }, { id: 's9', text: 'Rehab $20k – $80k' }, { id: 's10', text: 'Target ARV $150k – $400k' }, { id: 's11', text: 'Min $30k net profit per deal' }, { id: 's12', text: '90-150 day hold target' }] },
          { id: 't3', label: 'KPIs', steps: [], kpis: [{ id: 'k1', label: 'Deals Analyzed/Mo', val: 'TBD' }, { id: 'k2', label: 'Deals Closed/Yr', val: '0 / 6' }, { id: 'k3', label: 'Avg Net Profit', val: '$30k+' }, { id: 'k4', label: 'Avg Days on Mkt', val: 'TBD' }] }
        ],
        activeTab: 't1'
      },
      {
        id: 'n4', x: 1260, y: 360, emoji: '🏡', name: 'REAL ESTATE',
        sub: 'LICENSED AGENT · DEALS · LISTINGS', color: '#3b82f6',
        tabs: [
          { id: 't1', label: 'Pipeline', steps: [{ id: 's1', text: 'Lead → qualify (pre-approval, timeline)' }, { id: 's2', text: 'Buyer: MLS search + batch showings' }, { id: 's3', text: 'Seller: CMA + pro photos + MLS listing' }, { id: 's4', text: 'Offer → negotiate → contract' }, { id: 's5', text: 'Close → 30/60/90 day follow-up' }] },
          { id: 't2', label: 'Revenue', steps: [{ id: 's6', text: 'Buyer rep: 3% on client purchases' }, { id: 's7', text: 'Seller rep: 2.5-3% on listings' }, { id: 's8', text: 'Internal flips: saves 5-6% per deal' }, { id: 's9', text: 'Referral income from out-of-area deals' }] },
          { id: 't3', label: 'KPIs', steps: [], kpis: [{ id: 'k1', label: 'Transaction Sides/Yr', val: 'TBD' }, { id: 'k2', label: 'GCI', val: '$80k-$120k' }, { id: 'k3', label: 'Active Buyer Leads', val: 'TBD' }, { id: 'k4', label: 'Avg Days to Close', val: 'TBD' }] }
        ],
        activeTab: 't1'
      },
      {
        id: 'n5', x: 1720, y: 360, emoji: '🚛', name: 'JUNK REMOVAL',
        sub: 'RESIDENTIAL · CLEANOUTS · COMMERCIAL', color: '#a855f7',
        tabs: [
          { id: 't1', label: 'Pipeline', steps: [{ id: 's1', text: 'Inquiry → respond within 2 hours' }, { id: 's2', text: 'Phone/photo quote for simple jobs' }, { id: 's3', text: 'Confirm crew, truck, date' }, { id: 's4', text: 'Before/after photos on every job' }, { id: 's5', text: 'Collect payment before leaving' }, { id: 's6', text: 'Ask for Google review same day' }] },
          { id: 't2', label: 'Upsells', steps: [{ id: 's7', text: 'Note remodel needs → pass to Construction' }, { id: 's8', text: 'Estate/foreclosure → motivated seller lead' }, { id: 's9', text: 'Leave Sutton Construction card with every client' }] },
          { id: 't3', label: 'KPIs', steps: [], kpis: [{ id: 'k1', label: 'Jobs/Month', val: 'TBD' }, { id: 'k2', label: 'Avg Job Revenue', val: 'TBD' }, { id: 'k3', label: 'Google Reviews', val: '0' }] }
        ],
        activeTab: 't1'
      }
    ];

    const DEFAULT_CONNECTIONS = [
      { id: 'c1', from: 'n1', to: 'n3', label: 'Funds' },
      { id: 'c2', from: 'n1', to: 'n2', label: 'Owns' },
      { id: 'c3', from: 'n3', to: 'n2', label: 'Rehab' },
      { id: 'c4', from: 'n4', to: 'n3', label: 'Sources deals' },
      { id: 'c5', from: 'n3', to: 'n4', label: 'Lists & sells' },
      { id: 'c6', from: 'n5', to: 'n3', label: 'Cleanouts' },
    ];

    // ── STORAGE (Supabase primary, localStorage fallback) ─────────────────────
    async function loadData() {
      let loaded = false;

      // 1 — Try Supabase (shared across devices)
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from('workflow_data')
            .select('nodes, connections, counter')
            .eq('id', 'singleton')
            .maybeSingle();
          if (error) throw error;
          if (data) {
            nodes = data.nodes?.length ? data.nodes : JSON.parse(JSON.stringify(DEFAULT_NODES));
            connections = data.connections?.length ? data.connections : JSON.parse(JSON.stringify(DEFAULT_CONNECTIONS));
            nodeIdCounter = data.counter || 10;
            loaded = true;
          }
        } catch (e) {
          console.warn('[Supabase] load failed, falling back to localStorage:', e.message);
        }
      }

      // 2 — Fall back to localStorage (offline / Supabase not configured)
      if (!loaded) {
        try {
          const stored = localStorage.getItem('sutton-workflow-v2');
          if (stored) {
            const d = JSON.parse(stored);
            nodes = d.nodes || JSON.parse(JSON.stringify(DEFAULT_NODES));
            connections = d.connections || JSON.parse(JSON.stringify(DEFAULT_CONNECTIONS));
            nodeIdCounter = d.counter || 10;
            loaded = true;
          }
        } catch (e) {
          console.warn('[localStorage] load failed:', e.message);
        }
      }

      // 3 — First-time defaults
      if (!loaded) {
        nodes = JSON.parse(JSON.stringify(DEFAULT_NODES));
        connections = JSON.parse(JSON.stringify(DEFAULT_CONNECTIONS));
      }

      renderAll();
    }

    async function saveAll() {
      const payload = { nodes, connections, counter: nodeIdCounter };

      // Always mirror to localStorage for instant reload / offline resilience
      try {
        localStorage.setItem('sutton-workflow-v2', JSON.stringify(payload));
      } catch (_) {}

      // Push to Supabase when configured
      if (supabase) {
        try {
          const { error } = await supabase
            .from('workflow_data')
            .upsert({ id: 'singleton', ...payload, updated_at: new Date().toISOString() });
          if (error) throw error;
        } catch (e) {
          console.warn('[Supabase] save failed:', e.message);
        }
      }

      const badge = document.getElementById('savedBadge');
      if (badge) { badge.classList.add('show'); setTimeout(() => badge.classList.remove('show'), 2000); }
    }

    function scheduleSave() {
      clearTimeout(autoSaveTimer);
      autoSaveTimer = setTimeout(saveAll, 1500);
    }

    // ── UNDO ──────────────────────────────────────────────────────────────────
    function pushUndo() {
      undoStack.push(JSON.stringify({ nodes, connections }));
      if (undoStack.length > MAX_UNDO) undoStack.shift();
      const btn = document.getElementById('undoBtn');
      if (btn) { btn.style.opacity = '1'; btn.style.cursor = 'pointer'; }
    }

    function undo() {
      if (undoStack.length === 0) return;
      const prev = JSON.parse(undoStack.pop());
      nodes = prev.nodes;
      connections = prev.connections;
      renderAll();
      scheduleSave();
      if (undoStack.length === 0) {
        const btn = document.getElementById('undoBtn');
        if (btn) { btn.style.opacity = '.4'; btn.style.cursor = 'not-allowed'; }
      }
    }

    // ── RENDER ────────────────────────────────────────────────────────────────
    function hex2rgb(hex) {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return `${r},${g},${b}`;
    }

    function renderAll() {
      inner.querySelectorAll('.node').forEach(n => n.remove());
      nodes.forEach(renderNode);
      renderConnections();
    }

    function renderNode(nd) {
      const el = document.createElement('div');
      el.className = 'node';
      el.id = 'node-' + nd.id;
      el.style.left = nd.x + 'px';
      el.style.top = nd.y + 'px';
      el.style.borderColor = nd.color;
      if (selectedNodes.has(nd.id)) {
        el.style.outline = `2px solid ${nd.color}`;
        el.style.outlineOffset = '2px';
      }

      el.innerHTML = `
        <div class="node-header" style="background:linear-gradient(135deg,rgba(${hex2rgb(nd.color)},.12),rgba(${hex2rgb(nd.color)},.04))"
          onmousedown="window._wf.startDrag(event,'${nd.id}')"
          ondblclick="window._wf.editNodeName(event,'${nd.id}')">
          <div class="node-emoji">${nd.emoji}</div>
          <div class="node-title-area">
            <div class="node-name" style="color:${nd.color}" contenteditable="true"
              onblur="window._wf.saveNodeName('${nd.id}',this)"
              onkeydown="if(event.key==='Enter'){event.preventDefault();this.blur()}"
              onclick="event.stopPropagation()">${nd.name}</div>
            <div class="node-sub" contenteditable="true"
              onblur="window._wf.saveNodeSub('${nd.id}',this)"
              onkeydown="if(event.key==='Enter'){event.preventDefault();this.blur()}"
              onclick="event.stopPropagation()">${nd.sub || ''}</div>
          </div>
          <div class="node-actions">
            <button class="collapse-btn" onmousedown="event.stopPropagation()" onclick="window._wf.toggleCollapse(event,'${nd.id}')" title="${nd.collapsed ? 'Expand' : 'Collapse'}">${nd.collapsed ? '▶' : '▼'}</button>
            <button class="node-btn del" onmousedown="event.stopPropagation()" onclick="window._wf.deleteNode('${nd.id}')" title="Delete block">✕</button>
          </div>
        </div>
        <div class="node-body">
          <div class="node-tabs" id="tabs-${nd.id}">
            ${nd.tabs.map(t => `
              <div class="tab-wrap">
                <button class="tab-btn ${t.id === nd.activeTab ? 'active' : ''}"
                  style="${t.id === nd.activeTab ? 'border-bottom-color:' + nd.color : 'color:#64748b'}"
                  onclick="window._wf.switchTab('${nd.id}','${t.id}')">${t.label}</button>
                <div class="tab-actions">
                  <button class="tab-micro" onclick="window._wf.renameTab('${nd.id}','${t.id}')" title="Rename tab">✎</button>
                  <button class="tab-micro del-tab" onclick="window._wf.deleteTab('${nd.id}','${t.id}')" title="Delete tab">✕</button>
                </div>
              </div>
            `).join('')}
            <button class="tab-btn add-tab" onclick="window._wf.addTab('${nd.id}')" title="Add tab">+</button>
          </div>
          ${nd.tabs.map(t => renderTabContent(nd, t)).join('')}
        </div>
        <div class="port port-out"   data-node="${nd.id}" data-port="bottom" onmousedown="window._wf.startConnect(event,'${nd.id}','bottom')"></div>
        <div class="port port-in"    data-node="${nd.id}" data-port="top"    onmousedown="window._wf.startConnect(event,'${nd.id}','top')"></div>
        <div class="port port-left"  data-node="${nd.id}" data-port="left"   onmousedown="window._wf.startConnect(event,'${nd.id}','left')"></div>
        <div class="port port-right" data-node="${nd.id}" data-port="right"  onmousedown="window._wf.startConnect(event,'${nd.id}','right')"></div>
      `;

      if (nd.collapsed) el.classList.add('collapsed');
      inner.appendChild(el);
    }

    function renderTabContent(nd, tab) {
      const active = tab.id === nd.activeTab;
      const openClass = tab.expanded !== false ? 'open' : '';
      let innerHtml = '';
      if (tab.kpis) {
        innerHtml = `
          ${tab.kpis.map(k => `
            <div class="kpi-row">
              <input class="kpi-label" value="${k.label}" onchange="window._wf.updateKpiLabel('${nd.id}','${tab.id}','${k.id}',this.value)" />
              <input class="kpi-val" value="${k.val}" onchange="window._wf.updateKpiVal('${nd.id}','${tab.id}','${k.id}',this.value)" />
              <button class="kpi-del" onclick="window._wf.deleteKpi('${nd.id}','${tab.id}','${k.id}')">✕</button>
            </div>
          `).join('')}
          <button class="add-step-btn" onclick="window._wf.addKpi('${nd.id}','${tab.id}')">+ Add KPI</button>`;
      } else {
        innerHtml = `
          <div class="step-list" id="steps-${nd.id}-${tab.id}">
            ${tab.steps.map(s => renderStep(nd.id, tab.id, s)).join('')}
          </div>
          <button class="add-step-btn" onclick="window._wf.addStep('${nd.id}','${tab.id}')">+ Add Step</button>`;
      }
      return `<div class="tab-content ${active ? 'active' : ''}" id="tc-${nd.id}-${tab.id}">
        <div class="tab-section ${openClass}" id="ts-${nd.id}-${tab.id}">
          <div class="tab-section-header" onclick="window._wf.toggleSection('${nd.id}','${tab.id}')">
            <span class="tab-section-label" style="color:${nd.color}">${tab.label}</span>
            <span class="tab-section-chevron">▼</span>
          </div>
          <div class="tab-section-body">${innerHtml}</div>
        </div>
      </div>`;
    }

    function renderStep(nid, tid, step) {
      return `<div class="step-item" id="si-${step.id}" draggable="true"
        ondragstart="window._wf.stepDragStart(event,'${nid}','${tid}','${step.id}')"
        ondragover="event.preventDefault()"
        ondrop="window._wf.stepDrop(event,'${nid}','${tid}','${step.id}')">
        <span class="step-drag">⠿</span>
        <textarea class="step-text" rows="1"
          oninput="window._wf.autoResize(this);window._wf.updateStepText('${nid}','${tid}','${step.id}',this.value)"
          onfocus="window._wf.autoResize(this)">${step.text}</textarea>
        <button class="step-del" onclick="window._wf.deleteStep('${nid}','${tid}','${step.id}')">✕</button>
      </div>`;
    }

    function autoResize(el) {
      el.style.height = 'auto';
      el.style.height = el.scrollHeight + 'px';
    }

    // ── CONNECTIONS ───────────────────────────────────────────────────────────
    function renderConnections() {
      svg.innerHTML = '';
      connections.forEach(c => {
        const from = nodes.find(n => n.id === c.from);
        const to = nodes.find(n => n.id === c.to);
        if (!from || !to) return;
        const fromPort = c.fromPort || 'bottom';
        const toPort = c.toPort || 'top';
        const p1 = getPortXY(from, fromPort);
        const p2 = getPortXY(to, toPort);
        const { x: x1, y: y1 } = p1, { x: x2, y: y2 } = p2;
        const path = makePathByPorts(x1, y1, fromPort, x2, y2, toPort);
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('class', 'conn-group');

        const hitLine = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        hitLine.setAttribute('d', path);
        hitLine.setAttribute('stroke', 'transparent');
        hitLine.setAttribute('stroke-width', '20');
        hitLine.setAttribute('fill', 'none');
        hitLine.style.cursor = 'pointer';
        hitLine.style.pointerEvents = 'stroke';

        const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        line.setAttribute('d', path);
        line.setAttribute('class', 'conn-line');

        const arrow = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        arrow.setAttribute('cx', x2); arrow.setAttribute('cy', y2);
        arrow.setAttribute('r', '4'); arrow.setAttribute('fill', '#2d3a52');
        arrow.setAttribute('stroke', '#3d4f6e'); arrow.setAttribute('stroke-width', '1');

        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        const labelBg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        labelBg.setAttribute('x', mx + 4); labelBg.setAttribute('y', my - 11);
        labelBg.setAttribute('width', c.label ? c.label.length * 6 + 12 : 0);
        labelBg.setAttribute('height', '14'); labelBg.setAttribute('rx', '3');
        labelBg.setAttribute('fill', '#0e1117'); labelBg.setAttribute('opacity', '0.8');

        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', mx + 10); text.setAttribute('y', my);
        text.setAttribute('fill', '#64748b'); text.setAttribute('font-size', '10');
        text.setAttribute('font-family', 'JetBrains Mono, monospace');
        text.textContent = c.label || '';

        const delCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        delCircle.setAttribute('cx', mx); delCircle.setAttribute('cy', my - 20);
        delCircle.setAttribute('r', '9');
        delCircle.setAttribute('fill', '#1c2333');
        delCircle.setAttribute('stroke', '#2d3a52'); delCircle.setAttribute('stroke-width', '1.5');
        delCircle.style.cursor = 'pointer'; delCircle.style.opacity = '0'; delCircle.style.transition = 'opacity .15s';

        const delX = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        delX.setAttribute('x', mx); delX.setAttribute('y', my - 16);
        delX.setAttribute('text-anchor', 'middle');
        delX.setAttribute('fill', '#ef4444'); delX.setAttribute('font-size', '11'); delX.setAttribute('font-weight', 'bold');
        delX.style.cursor = 'pointer'; delX.style.opacity = '0'; delX.style.transition = 'opacity .15s'; delX.style.pointerEvents = 'none';
        delX.textContent = '✕';

        const showDel = () => {
          line.style.stroke = '#ef4444'; line.style.strokeWidth = '2.5';
          delCircle.style.opacity = '1'; delX.style.opacity = '1';
          delCircle.setAttribute('fill', 'rgba(239,68,68,0.18)'); delCircle.setAttribute('stroke', '#ef4444');
        };
        const hideDel = () => {
          line.style.stroke = ''; line.style.strokeWidth = '';
          delCircle.style.opacity = '0'; delX.style.opacity = '0';
          delCircle.setAttribute('fill', '#1c2333'); delCircle.setAttribute('stroke', '#2d3a52');
        };
        hitLine.addEventListener('mouseenter', showDel);
        hitLine.addEventListener('mouseleave', hideDel);
        delCircle.addEventListener('mouseenter', showDel);
        delCircle.addEventListener('mouseleave', hideDel);

        const doDelete = e => { e.stopPropagation(); e.preventDefault(); pushUndo(); deleteConnection(c.id); };
        hitLine.addEventListener('click', doDelete);
        hitLine.addEventListener('contextmenu', doDelete);
        delCircle.addEventListener('click', doDelete);
        g.addEventListener('contextmenu', doDelete);

        g.appendChild(line); g.appendChild(arrow);
        if (c.label) { g.appendChild(labelBg); g.appendChild(text); }
        g.appendChild(delCircle); g.appendChild(delX); g.appendChild(hitLine);
        svg.appendChild(g);
      });
    }

    function makePathByPorts(x1, y1, fromPort, x2, y2, toPort) {
      const dist = Math.max(60, Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2) * 0.45);
      let cx1 = x1, cy1 = y1, cx2 = x2, cy2 = y2;
      switch (fromPort) {
        case 'bottom': cy1 = y1 + dist; break;
        case 'top': cy1 = y1 - dist; break;
        case 'right': cx1 = x1 + dist; break;
        case 'left': cx1 = x1 - dist; break;
      }
      switch (toPort) {
        case 'top': cy2 = y2 - dist; break;
        case 'bottom': cy2 = y2 + dist; break;
        case 'left': cx2 = x2 - dist; break;
        case 'right': cx2 = x2 + dist; break;
        default:
          if (!toPort) {
            if (Math.abs(x2 - x1) > Math.abs(y2 - y1)) cx2 = x2 + (x2 > x1 ? -dist : dist);
            else cy2 = y2 + (y2 > y1 ? -dist : dist);
          }
      }
      return `M${x1},${y1} C${cx1},${cy1} ${cx2},${cy2} ${x2},${y2}`;
    }

    function getPortXY(nd, port) {
      const el = document.getElementById('node-' + nd.id);
      const h = el ? el.offsetHeight : 200;
      const w = 240;
      switch (port) {
        case 'top': return { x: nd.x + w / 2, y: nd.y };
        case 'bottom': return { x: nd.x + w / 2, y: nd.y + h };
        case 'left': return { x: nd.x, y: nd.y + h / 2 };
        case 'right': return { x: nd.x + w, y: nd.y + h / 2 };
        default: return { x: nd.x + w / 2, y: nd.y + h };
      }
    }

    function autoTargetPort(fromPort) {
      switch (fromPort) {
        case 'bottom': return 'top';
        case 'top': return 'bottom';
        case 'right': return 'left';
        case 'left': return 'right';
        default: return 'top';
      }
    }

    function deleteConnection(id) {
      connections = connections.filter(c => c.id !== id);
      renderConnections();
      scheduleSave();
    }

    function showConnLabelEditor(connId) {
      document.querySelectorAll('.conn-label-editor').forEach(el => el.remove());
      const c = connections.find(x => x.id === connId);
      if (!c) return;
      const from = nodes.find(n => n.id === c.from);
      const to = nodes.find(n => n.id === c.to);
      if (!from || !to) return;
      const p1 = getPortXY(from, c.fromPort || 'bottom');
      const p2 = getPortXY(to, c.toPort || 'top');
      const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
      const div = document.createElement('div');
      div.className = 'conn-label-editor';
      div.style.left = (mx - 70) + 'px';
      div.style.top = (my - 18) + 'px';
      div.innerHTML = `
        <input class="conn-label-input" placeholder="Label (optional)" value="${c.label || ''}" id="cli-${connId}" />
        <button class="conn-label-ok" onclick="window._wf.saveConnLabel('${connId}')">✓ Done</button>
      `;
      inner.appendChild(div);
      setTimeout(() => {
        const inp = document.getElementById('cli-' + connId);
        if (inp) {
          inp.focus();
          inp.addEventListener('keydown', e => { if (e.key === 'Enter') saveConnLabel(connId); });
        }
        function onOutsideClick(e) {
          if (!div.contains(e.target)) {
            saveConnLabel(connId);
            document.removeEventListener('mousedown', onOutsideClick, true);
          }
        }
        document.addEventListener('mousedown', onOutsideClick, true);
      }, 50);
    }

    function saveConnLabel(connId) {
      const inp = document.getElementById('cli-' + connId);
      const c = connections.find(x => x.id === connId);
      if (c && inp) c.label = inp.value.trim();
      inp?.closest('.conn-label-editor')?.remove();
      renderConnections();
      scheduleSave();
    }

    // ── DRAG NODE ─────────────────────────────────────────────────────────────
    function startDrag(e, nid) {
      if (connectMode) return;
      if (e.button !== 0) return;
      e.stopPropagation();
      const canvasRect = canvas.getBoundingClientRect();
      const mouseX = (e.clientX - canvasRect.left + canvas.scrollLeft) / zoom;
      const mouseY = (e.clientY - canvasRect.top + canvas.scrollTop) / zoom;
      if (selectedNodes.has(nid) && selectedNodes.size > 1) {
        isGroupDrag = true;
        dragNode = nid;
        multiDragOffsets = {};
        selectedNodes.forEach(id => {
          const n = nodes.find(x => x.id === id);
          if (n) multiDragOffsets[id] = { dx: mouseX - n.x, dy: mouseY - n.y };
        });
        selectedNodes.forEach(id => document.getElementById('node-' + id)?.classList.add('dragging'));
      } else {
        isGroupDrag = false;
        dragNode = nid;
        const nd = nodes.find(n => n.id === nid);
        dragOffX = mouseX - nd.x;
        dragOffY = mouseY - nd.y;
        clearSelection();
        selectedNodes.add(nid);
        document.getElementById('node-' + nid)?.classList.add('dragging');
        updateMultiBar();
      }
    }

    // ── CONNECT ───────────────────────────────────────────────────────────────
    function startConnect(e, nid, port) {
      e.stopPropagation(); e.preventDefault();
      connectSource = nid;
      connectSourcePort = port || 'bottom';
      const nd = nodes.find(n => n.id === nid);
      const { x, y } = getPortXY(nd, connectSourcePort);
      tempLine = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      tempLine.setAttribute('class', 'conn-temp');
      tempLine.setAttribute('d', `M${x},${y} L${x},${y}`);
      svg.appendChild(tempLine);
    }

    function updateTempLine(e) {
      if (!connectSource || !tempLine) return;
      const nd = nodes.find(n => n.id === connectSource);
      const { x: x1, y: y1 } = getPortXY(nd, connectSourcePort);
      const rect = inner.getBoundingClientRect();
      const x2 = (e.clientX - rect.left) / zoom;
      const y2 = (e.clientY - rect.top) / zoom;
      tempLine.setAttribute('d', makePathByPorts(x1, y1, connectSourcePort, x2, y2, null));
    }

    function toggleConnectMode() {
      connectMode = !connectMode;
      const btn = document.getElementById('connectModeBtn');
      btn.style.color = connectMode ? 'var(--gold)' : '';
      btn.style.borderColor = connectMode ? 'var(--gold)' : '';
      canvas.style.cursor = connectMode ? 'crosshair' : 'default';
    }

    // ── COLLAPSE / TABS ───────────────────────────────────────────────────────
    function toggleCollapse(e, nid) {
      e.stopPropagation();
      const nd = nodes.find(n => n.id === nid);
      nd.collapsed = !nd.collapsed;
      const el = document.getElementById('node-' + nid);
      el.classList.toggle('collapsed', nd.collapsed);
      const btn = el.querySelector('.collapse-btn');
      if (btn) { btn.textContent = nd.collapsed ? '▶' : '▼'; btn.title = nd.collapsed ? 'Expand' : 'Collapse'; }
      renderConnections();
      scheduleSave();
    }

    function toggleSection(nid, tid) {
      const nd = nodes.find(n => n.id === nid);
      const tab = nd.tabs.find(t => t.id === tid);
      if (!tab) return;
      tab.expanded = tab.expanded === false ? true : false;
      const el = document.getElementById('ts-' + nid + '-' + tid);
      if (el) el.classList.toggle('open', tab.expanded !== false);
      renderConnections();
      scheduleSave();
    }

    function switchTab(nid, tid) {
      const nd = nodes.find(n => n.id === nid);
      nd.activeTab = tid;
      const el = document.getElementById('node-' + nid);
      el.querySelectorAll('.tab-btn:not(.add-tab)').forEach((b, i) => {
        b.classList.toggle('active', nd.tabs[i]?.id === tid);
        b.style.borderBottomColor = nd.tabs[i]?.id === tid ? nd.color : 'transparent';
        b.style.color = nd.tabs[i]?.id === tid ? '' : '#64748b';
      });
      el.querySelectorAll('.tab-content').forEach(tc => {
        tc.classList.toggle('active', tc.id === `tc-${nid}-${tid}`);
      });
      scheduleSave();
    }

    function addTab(nid) { showAddTabModal(nid); }

    function showAddTabModal(nid) {
      pendingTabNodeId = nid;
      pendingTabType = 'steps';
      document.getElementById('newTabName').value = '';
      selectTabType('steps');
      document.getElementById('addTabModal').classList.add('open');
      setTimeout(() => document.getElementById('newTabName').focus(), 50);
    }

    function selectTabType(type) {
      pendingTabType = type;
      const steps = document.getElementById('tabTypeSteps');
      const kpi = document.getElementById('tabTypeKpi');
      if (type === 'steps') {
        steps.style.borderColor = 'var(--gold)'; steps.style.background = 'rgba(212,168,83,.1)'; steps.style.color = 'var(--gold)';
        kpi.style.borderColor = 'var(--border2)'; kpi.style.background = 'var(--s2)'; kpi.style.color = 'var(--muted)';
      } else {
        kpi.style.borderColor = 'var(--gold)'; kpi.style.background = 'rgba(212,168,83,.1)'; kpi.style.color = 'var(--gold)';
        steps.style.borderColor = 'var(--border2)'; steps.style.background = 'var(--s2)'; steps.style.color = 'var(--muted)';
      }
    }

    function closeTabModal() { document.getElementById('addTabModal').classList.remove('open'); }

    function confirmAddTab() {
      const label = document.getElementById('newTabName').value.trim();
      if (!label) return;
      const nd = nodes.find(n => n.id === pendingTabNodeId);
      if (!nd) return;
      const tid = 'tab-' + Date.now();
      const tab = pendingTabType === 'kpi'
        ? { id: tid, label, steps: [], kpis: [{ id: 'k' + Date.now(), label: 'Metric', val: '' }] }
        : { id: tid, label, steps: [{ id: 's' + Date.now(), text: '' }] };
      pushUndo();
      nd.tabs.push(tab);
      nd.activeTab = tid;
      rerenderNode(pendingTabNodeId);
      closeTabModal();
      scheduleSave();
    }

    function renameTab(nid, tid) {
      const nd = nodes.find(n => n.id === nid);
      const tab = nd.tabs.find(t => t.id === tid);
      if (!tab) return;
      pendingRenameNid = nid;
      pendingRenameTid = tid;
      document.getElementById('renameTabInput').value = tab.label;
      document.getElementById('renameTabModal').classList.add('open');
      setTimeout(() => document.getElementById('renameTabInput').focus(), 50);
    }

    function confirmRenameTab() {
      const val = document.getElementById('renameTabInput').value.trim();
      if (!val) return;
      const nd = nodes.find(n => n.id === pendingRenameNid);
      const tab = nd?.tabs.find(t => t.id === pendingRenameTid);
      if (tab) tab.label = val;
      document.getElementById('renameTabModal').classList.remove('open');
      rerenderNode(pendingRenameNid);
      scheduleSave();
    }

    function deleteTab(nid, tid) {
      const nd = nodes.find(n => n.id === nid);
      if (nd.tabs.length <= 1) return;
      pushUndo();
      nd.tabs = nd.tabs.filter(t => t.id !== tid);
      if (nd.activeTab === tid) nd.activeTab = nd.tabs[0].id;
      rerenderNode(nid);
      scheduleSave();
    }

    // ── STEPS ─────────────────────────────────────────────────────────────────
    function addStep(nid, tid) {
      const nd = nodes.find(n => n.id === nid);
      const tab = nd.tabs.find(t => t.id === tid);
      const sid = 's' + Date.now();
      tab.steps.push({ id: sid, text: '' });
      const container = document.getElementById('steps-' + nid + '-' + tid);
      const div = document.createElement('div');
      div.innerHTML = renderStep(nid, tid, { id: sid, text: '' });
      container.appendChild(div.firstElementChild);
      container.lastElementChild.querySelector('.step-text').focus();
      scheduleSave();
    }

    function deleteStep(nid, tid, sid) {
      const nd = nodes.find(n => n.id === nid);
      const tab = nd.tabs.find(t => t.id === tid);
      tab.steps = tab.steps.filter(s => s.id !== sid);
      document.getElementById('si-' + sid)?.remove();
      scheduleSave();
    }

    function updateStepText(nid, tid, sid, val) {
      const nd = nodes.find(n => n.id === nid);
      const tab = nd.tabs.find(t => t.id === tid);
      const step = tab.steps.find(s => s.id === sid);
      if (step) step.text = val;
      scheduleSave();
    }

    function stepDragStart(e, nid, tid, sid) {
      stepDragSrc = { nid, tid, sid };
      e.dataTransfer.effectAllowed = 'move';
    }

    function stepDrop(e, nid, tid, sid) {
      if (!stepDragSrc || stepDragSrc.nid !== nid || stepDragSrc.tid !== tid || stepDragSrc.sid === sid) return;
      e.preventDefault();
      const nd = nodes.find(n => n.id === nid);
      const tab = nd.tabs.find(t => t.id === tid);
      const fromIdx = tab.steps.findIndex(s => s.id === stepDragSrc.sid);
      const toIdx = tab.steps.findIndex(s => s.id === sid);
      const [item] = tab.steps.splice(fromIdx, 1);
      tab.steps.splice(toIdx, 0, item);
      const container = document.getElementById('steps-' + nid + '-' + tid);
      container.innerHTML = tab.steps.map(s => renderStep(nid, tid, s)).join('');
      stepDragSrc = null;
      scheduleSave();
    }

    // ── KPIs ──────────────────────────────────────────────────────────────────
    function addKpi(nid, tid) {
      const nd = nodes.find(n => n.id === nid);
      const tab = nd.tabs.find(t => t.id === tid);
      if (!tab.kpis) tab.kpis = [];
      tab.kpis.push({ id: 'k' + Date.now(), label: 'New KPI', val: '' });
      rerenderTabContent(nid, tid);
      scheduleSave();
    }

    function deleteKpi(nid, tid, kid) {
      const nd = nodes.find(n => n.id === nid);
      const tab = nd.tabs.find(t => t.id === tid);
      tab.kpis = tab.kpis.filter(k => k.id !== kid);
      rerenderTabContent(nid, tid);
      scheduleSave();
    }

    function updateKpiLabel(nid, tid, kid, val) {
      const nd = nodes.find(n => n.id === nid);
      const tab = nd.tabs.find(t => t.id === tid);
      const kpi = tab.kpis.find(k => k.id === kid);
      if (kpi) kpi.label = val;
      scheduleSave();
    }

    function updateKpiVal(nid, tid, kid, val) {
      const nd = nodes.find(n => n.id === nid);
      const tab = nd.tabs.find(t => t.id === tid);
      const kpi = tab.kpis.find(k => k.id === kid);
      if (kpi) kpi.val = val;
      scheduleSave();
    }

    // ── NODE EDIT ─────────────────────────────────────────────────────────────
    function editNodeName(e, nid) {
      e.stopPropagation();
      const nameEl = document.getElementById('node-' + nid)?.querySelector('.node-name');
      if (!nameEl) return;
      nameEl.focus();
      const range = document.createRange();
      const sel = window.getSelection();
      range.selectNodeContents(nameEl);
      range.collapse(false);
      sel.removeAllRanges();
      sel.addRange(range);
    }

    function saveNodeName(nid, el) {
      const nd = nodes.find(n => n.id === nid);
      nd.name = el.textContent.trim();
      scheduleSave();
    }

    function saveNodeSub(nid, el) {
      const nd = nodes.find(n => n.id === nid);
      nd.sub = el.textContent.trim();
      scheduleSave();
    }

    function rerenderNode(nid) {
      const nd = nodes.find(n => n.id === nid);
      document.getElementById('node-' + nid)?.remove();
      renderNode(nd);
      renderConnections();
    }

    function rerenderTabContent(nid, tid) {
      const nd = nodes.find(n => n.id === nid);
      const tab = nd.tabs.find(t => t.id === tid);
      const el = document.getElementById('tc-' + nid + '-' + tid);
      if (el) el.outerHTML = renderTabContent(nd, tab);
    }

    function deleteNode(nid) {
      pushUndo();
      nodes = nodes.filter(n => n.id !== nid);
      connections = connections.filter(c => c.from !== nid && c.to !== nid);
      document.getElementById('node-' + nid)?.remove();
      renderConnections();
      selectedNodes.delete(nid);
      updateMultiBar();
      scheduleSave();
    }

    // ── ADD NODE MODAL ────────────────────────────────────────────────────────
    function showAddNode(x, y) {
      pendingEditId = null;
      document.getElementById('newNodeName').value = '';
      document.getElementById('newNodeSub').value = '';
      selectedEmoji = '🏗️';
      selectedModalColor = activeColor;
      document.getElementById('modalTitle').textContent = 'Add Workflow Block';
      const emojis = ['🏗️', '🏡', '🔄', '💰', '📣', '🏛️', '🚛', '👔', '🔑', '📊', '📋', '✅', '🎯', '🔧', '💼', '📈', '🤝', '🏠', '💡', '⚡'];
      document.getElementById('emojiGrid').innerHTML = emojis.map(em =>
        `<span class="emoji-opt ${em === '🏗️' ? 'sel' : ''}" onclick="window._wf.pickEmoji(this,'${em}')">${em}</span>`
      ).join('');
      document.querySelectorAll('.modal-color').forEach(c => {
        c.classList.toggle('sel', c.dataset.c === activeColor);
      });
      document.getElementById('addNodeModal').classList.add('open');
      setTimeout(() => document.getElementById('newNodeName').focus(), 50);

      // Place node at center of whatever part of the canvas the user is looking at
      if (x !== undefined && y !== undefined) {
        pendingEditId = { x, y };
      } else {
        const rect = canvas.getBoundingClientRect();
        const cx = (canvas.scrollLeft + rect.width / 2) / zoom;
        const cy = (canvas.scrollTop + rect.height / 2) / zoom;
        pendingEditId = { x: Math.max(20, Math.round(cx - 120)), y: Math.max(20, Math.round(cy - 80)) };
      }
    }

    function closeModal() { document.getElementById('addNodeModal').classList.remove('open'); }

    function pickEmoji(el, emoji) {
      selectedEmoji = emoji;
      document.querySelectorAll('.emoji-opt').forEach(e => e.classList.remove('sel'));
      el.classList.add('sel');
    }

    function pickModalColor(el) {
      selectedModalColor = el.dataset.c;
      document.querySelectorAll('.modal-color').forEach(e => e.classList.remove('sel'));
      el.classList.add('sel');
    }

    function confirmAddNode() {
      const name = document.getElementById('newNodeName').value.trim();
      if (!name) { document.getElementById('newNodeName').focus(); return; }
      const sub = document.getElementById('newNodeSub').value.trim();
      const pos = typeof pendingEditId === 'object' && pendingEditId?.x ? pendingEditId : { x: 300, y: 300 };
      pushUndo();
      const nd = {
        id: 'n' + Date.now(),
        x: pos.x, y: pos.y,
        emoji: selectedEmoji,
        name: name.toUpperCase(),
        sub,
        color: selectedModalColor,
        tabs: [
          { id: 't1', label: 'Steps', steps: [{ id: 's1', text: 'Add your first step...' }] },
          { id: 't2', label: 'Notes', steps: [{ id: 's2', text: '' }] },
          { id: 't3', label: 'KPIs', steps: [], kpis: [{ id: 'k1', label: 'Metric', val: '' }] }
        ],
        activeTab: 't1'
      };
      nodes.push(nd);
      renderNode(nd);
      closeModal();
      scheduleSave();
      // Scroll the canvas so the new node is centered in the viewport
      // (scrollIntoView is unreliable inside overflow:auto + CSS transform containers)
      setTimeout(() => {
        if (document.getElementById('node-' + nd.id)) {
          canvas.scrollTo({
            left: Math.max(0, nd.x * zoom - canvas.clientWidth / 2 + 120),
            top: Math.max(0, nd.y * zoom - canvas.clientHeight / 2 + 80),
            behavior: 'smooth'
          });
        }
      }, 50);
    }

    // ── MULTI-SELECT ──────────────────────────────────────────────────────────
    function updateMultiBar() {
      const bar = document.getElementById('multiBar');
      const count = document.getElementById('multiCount');
      if (selectedNodes.size > 1) {
        bar.classList.add('visible');
        count.textContent = `${selectedNodes.size} blocks selected`;
      } else {
        bar.classList.remove('visible');
      }
      nodes.forEach(nd => {
        const el = document.getElementById('node-' + nd.id);
        if (!el) return;
        if (selectedNodes.has(nd.id)) { el.classList.add('selected'); el.style.outlineColor = nd.color; }
        else { el.classList.remove('selected'); el.style.outlineColor = ''; }
      });
    }

    function clearSelection() { selectedNodes.clear(); updateMultiBar(); }

    function deleteSelected() {
      if (selectedNodes.size === 0) return;
      pushUndo();
      selectedNodes.forEach(nid => {
        nodes = nodes.filter(n => n.id !== nid);
        connections = connections.filter(c => c.from !== nid && c.to !== nid);
        document.getElementById('node-' + nid)?.remove();
      });
      selectedNodes.clear();
      renderConnections();
      updateMultiBar();
      scheduleSave();
    }

    function duplicateSelected() {
      if (selectedNodes.size === 0) return;
      pushUndo();
      const newIds = [];
      selectedNodes.forEach(nid => {
        const nd = nodes.find(n => n.id === nid);
        if (!nd) return;
        const copy = JSON.parse(JSON.stringify(nd));
        copy.id = 'n' + Date.now() + Math.random().toString(36).slice(2, 6);
        copy.x += 260; copy.y += 40;
        nodes.push(copy);
        renderNode(copy);
        newIds.push(copy.id);
      });
      selectedNodes.clear();
      newIds.forEach(id => selectedNodes.add(id));
      updateMultiBar();
      scheduleSave();
    }

    // ── COLOR ─────────────────────────────────────────────────────────────────
    function setActiveColor(el) {
      activeColor = el.dataset.color;
      document.querySelectorAll('.color-chip').forEach(c => c.classList.remove('active'));
      el.classList.add('active');
    }

    // ── CONTEXT MENU ──────────────────────────────────────────────────────────
    function onCanvasRightClick(e) {
      e.preventDefault();
      ctxPos = {
        x: (e.clientX - canvas.getBoundingClientRect().left + canvas.scrollLeft) / zoom,
        y: (e.clientY - canvas.getBoundingClientRect().top + canvas.scrollTop) / zoom
      };
      const menu = document.getElementById('ctxMenu');
      menu.style.left = e.clientX + 'px';
      menu.style.top = e.clientY + 'px';
      menu.classList.add('open');
    }

    function closeCtx() { document.getElementById('ctxMenu').classList.remove('open'); }
    function ctxAddNode() { closeCtx(); showAddNode(ctxPos.x - 120, ctxPos.y); }
    function ctxAddNote() {
      closeCtx();
      const nd = { id: 'n' + Date.now(), x: ctxPos.x - 100, y: ctxPos.y, emoji: '📝', name: 'NOTE', sub: 'Double-click to edit', color: '#64748b', tabs: [{ id: 't1', label: 'Notes', steps: [{ id: 's1', text: 'Add note here...' }] }], activeTab: 't1' };
      nodes.push(nd); renderNode(nd); scheduleSave();
    }
    function ctxSelectAll() { closeCtx(); nodes.forEach(n => selectedNodes.add(n.id)); updateMultiBar(); }
    function ctxDeleteSelected() { closeCtx(); deleteSelected(); }

    // ── RESET VIEW ────────────────────────────────────────────────────────────
    function resetView() { canvas.scrollTo({ left: 600, top: 0, behavior: 'smooth' }); }

    // ── EVENT LISTENERS ───────────────────────────────────────────────────────
    function onMouseMove(e) {
      const canvasRect = canvas.getBoundingClientRect();
      if (isBoxSelecting) {
        const mouseX = (e.clientX - canvasRect.left + canvas.scrollLeft) / zoom;
        const mouseY = (e.clientY - canvasRect.top + canvas.scrollTop) / zoom;
        const x = Math.min(mouseX, boxStart.x), y = Math.min(mouseY, boxStart.y);
        const w = Math.abs(mouseX - boxStart.x), h = Math.abs(mouseY - boxStart.y);
        const sb = selectBoxEl();
        sb.style.left = x + 'px'; sb.style.top = y + 'px';
        sb.style.width = w + 'px'; sb.style.height = h + 'px';
        nodes.forEach(nd => {
          const inBox = nd.x < x + w && nd.x + 240 > x && nd.y < y + h && nd.y + 50 > y;
          const el = document.getElementById('node-' + nd.id);
          if (inBox) { selectedNodes.add(nd.id); el?.classList.add('selected'); }
          else if (!selectedNodes.has(nd.id)) { el?.classList.remove('selected'); }
        });
        updateMultiBar();
        return;
      }
      if (dragNode) {
        const mouseX = (e.clientX - canvasRect.left + canvas.scrollLeft) / zoom;
        const mouseY = (e.clientY - canvasRect.top + canvas.scrollTop) / zoom;
        if (isGroupDrag) {
          selectedNodes.forEach(id => {
            const nd = nodes.find(n => n.id === id);
            const off = multiDragOffsets[id];
            if (nd && off) {
              nd.x = Math.max(0, mouseX - off.dx);
              nd.y = Math.max(0, mouseY - off.dy);
              const el = document.getElementById('node-' + id);
              if (el) { el.style.left = nd.x + 'px'; el.style.top = nd.y + 'px'; }
            }
          });
        } else {
          const nd = nodes.find(n => n.id === dragNode);
          nd.x = Math.max(0, mouseX - dragOffX);
          nd.y = Math.max(0, mouseY - dragOffY);
          const el = document.getElementById('node-' + dragNode);
          el.style.left = nd.x + 'px'; el.style.top = nd.y + 'px';
        }
        renderConnections();
      }
      if (tempLine && !dragNode) updateTempLine(e);
    }

    function onDocumentMouseUp(e) {
      if (connectSource) {
        if (tempLine) { try { svg.removeChild(tempLine); } catch (_) { } tempLine = null; }
        connectSource = null;
        if (connectMode) toggleConnectMode();
      }
      if (isBoxSelecting) {
        isBoxSelecting = false;
        selectBoxEl().style.display = 'none';
        updateMultiBar();
        return;
      }
      if (dragNode) {
        if (isGroupDrag) selectedNodes.forEach(id => document.getElementById('node-' + id)?.classList.remove('dragging'));
        else document.getElementById('node-' + dragNode)?.classList.remove('dragging');
        dragNode = null; isGroupDrag = false; multiDragOffsets = {};
        scheduleSave();
      }
    }

    function onInnerMouseDown(e) {
      if (connectMode) return;
      if (e.button !== 0) return;
      if (e.target !== inner && !e.target.classList.contains('connections-svg') && e.target.id !== 'selectBox') return;
      const canvasRect = canvas.getBoundingClientRect();
      boxStart.x = (e.clientX - canvasRect.left + canvas.scrollLeft) / zoom;
      boxStart.y = (e.clientY - canvasRect.top + canvas.scrollTop) / zoom;
      isBoxSelecting = true;
      clearSelection();
      const sb = selectBoxEl();
      sb.style.display = 'block';
      sb.style.left = boxStart.x + 'px'; sb.style.top = boxStart.y + 'px';
      sb.style.width = '0'; sb.style.height = '0';
    }

    function onInnerMouseUp(e) {
      if (!connectSource) return;
      const target = e.target.closest('.node');
      if (target && target.id !== 'node-' + connectSource) {
        const toId = target.id.replace('node-', '');
        const toPort = e.target.dataset.port || autoTargetPort(connectSourcePort);
        const exists = connections.find(c => c.from === connectSource && c.to === toId && c.fromPort === connectSourcePort);
        if (!exists) {
          pushUndo();
          const connId = 'c' + Date.now();
          connections.push({ id: connId, from: connectSource, to: toId, fromPort: connectSourcePort, toPort, label: '' });
          renderConnections();
          scheduleSave();
          showConnLabelEditor(connId);
        }
      }
      if (tempLine) { try { svg.removeChild(tempLine); } catch (_) { } tempLine = null; }
      connectSource = null;
      if (connectMode) toggleConnectMode();
    }

    function onKeyDown(e) {
      if (e.key === 'Escape') {
        closeCtx(); closeModal(); closeTabModal();
        document.getElementById('renameTabModal').classList.remove('open');
        connectMode = false; clearSelection();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
      if (e.key === 'Delete' && selectedNodes.size > 0) deleteSelected();
      if (e.key === 'Enter') {
        if (document.getElementById('addTabModal').classList.contains('open')) confirmAddTab();
        if (document.getElementById('renameTabModal').classList.contains('open')) confirmRenameTab();
      }
    }

    function onWheel(e) {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      zoom = Math.min(2, Math.max(0.4, zoom - e.deltaY * 0.001));
      inner.style.transform = `scale(${zoom})`;
      inner.style.transformOrigin = '0 0';
    }

    const onDocumentClick = () => closeCtx();

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onDocumentMouseUp);
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('click', onDocumentClick);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    inner.addEventListener('mousedown', onInnerMouseDown);
    inner.addEventListener('mouseup', onInnerMouseUp);

    // ── EXPOSE TO WINDOW (for innerHTML inline handlers) ──────────────────────
    window._wf = {
      undo, saveAll, resetView, showAddNode, closeModal, confirmAddNode,
      pickEmoji, pickModalColor, setActiveColor, toggleConnectMode,
      onCanvasRightClick, ctxAddNode, ctxAddNote, ctxSelectAll, ctxDeleteSelected,
      startDrag, startConnect, toggleCollapse, toggleSection, switchTab,
      addTab, renameTab, deleteTab, confirmAddTab, closeTabModal, selectTabType, confirmRenameTab,
      addStep, deleteStep, updateStepText, stepDragStart, stepDrop,
      addKpi, deleteKpi, updateKpiLabel, updateKpiVal,
      saveNodeName, saveNodeSub, editNodeName, deleteNode,
      duplicateSelected, deleteSelected, clearSelection, saveConnLabel, autoResize,
    };

    loadData();
    setTimeout(() => canvas.scrollTo({ left: 500, top: 0 }), 300);

    return () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onDocumentMouseUp);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('click', onDocumentClick);
      canvas.removeEventListener('wheel', onWheel);
      inner.removeEventListener('mousedown', onInnerMouseDown);
      inner.removeEventListener('mouseup', onInnerMouseUp);
      delete window._wf;
    };
  }, []);

  return (
    <>
      <Head>
        <title>Sutton Capital — Workflow Builder</title>
        <meta name="description" content="Sutton Capital Live Workflow Builder" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Sora:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </Head>

      {/* TOPBAR */}
      <div className="topbar">
        <div>
          <div className="logo">⬡ SUTTON CAPITAL</div>
          <span className="logo-sub">LIVE WORKFLOW BUILDER</span>
        </div>
        <div className="topbar-actions">
          <span className="saved-badge" id="savedBadge">✓ Saved</span>
          <button className="btn btn-ghost" id="undoBtn" onClick={() => window._wf.undo()} title="Undo (Ctrl+Z)" style={{ opacity: '.4', cursor: 'not-allowed' }}>↩ Undo</button>
          <button className="btn btn-ghost" onClick={() => window._wf.resetView()}>⌖ Reset View</button>
          <button className="btn btn-ghost" onClick={() => window._wf.showAddNode()}>+ Add Block</button>
          <button className="btn btn-primary" onClick={() => window._wf.saveAll()}>💾 Save</button>
        </div>
      </div>

      {/* TOOLBAR */}
      <div className="toolbar">
        <span className="toolbar-label">COLOR</span>
        {[
          { c: '#d4a853', t: 'Gold' }, { c: '#3b82f6', t: 'Blue' }, { c: '#22c55e', t: 'Green' },
          { c: '#f97316', t: 'Orange' }, { c: '#a855f7', t: 'Purple' }, { c: '#ef4444', t: 'Red' },
          { c: '#06b6d4', t: 'Cyan' }, { c: '#ec4899', t: 'Pink' }
        ].map(({ c, t }, i) => (
          <div key={c} className={`color-chip${i === 0 ? ' active' : ''}`} style={{ background: c }}
            data-color={c} onClick={e => window._wf.setActiveColor(e.currentTarget)} title={t} />
        ))}
        <div className="toolbar-sep" />
        <span className="toolbar-label">CONNECT</span>
        <button className="btn btn-ghost" id="connectModeBtn" onClick={() => window._wf.toggleConnectMode()} style={{ fontSize: '11px' }}>🔗 Draw Connection</button>
        <div className="toolbar-sep" />
        <span style={{ fontSize: '11px', color: 'var(--muted)' }}>Scroll to zoom · Drag header to move · Hover node for ● ports · Drag port to connect</span>
      </div>

      {/* CANVAS */}
      <div className="canvas-wrap">
        <div className="canvas" id="canvas" onContextMenu={e => window._wf?.onCanvasRightClick(e)}>
          <div className="canvas-inner" id="canvasInner">
            <svg className="connections-svg" id="connSvg"></svg>
            <div className="select-box" id="selectBox"></div>
          </div>
        </div>
      </div>

      {/* HINT */}
      <div className="hint">
        Right-click canvas to add block · Double-click name to edit<br />
        Drag ● port to connect · Click 🗑 on connection to delete · Ctrl+Z to undo
      </div>

      {/* MULTI SELECT BAR */}
      <div className="multi-bar" id="multiBar">
        <div id="multiCount">0 selected</div>
        <div style={{ color: 'var(--muted)', fontSize: '11px' }}>Drag any selected block to move all</div>
        <div style={{ width: '1px', height: '20px', background: 'var(--border)' }} />
        <button className="btn btn-ghost" onClick={() => window._wf.duplicateSelected()} style={{ fontSize: '11px' }}>⧉ Duplicate</button>
        <button className="btn btn-danger" onClick={() => window._wf.deleteSelected()} style={{ fontSize: '11px' }}>🗑 Delete All</button>
        <button className="btn btn-ghost" onClick={() => window._wf.clearSelection()} style={{ fontSize: '11px' }}>✕ Deselect</button>
      </div>

      {/* CONTEXT MENU */}
      <div className="ctx-menu" id="ctxMenu">
        <div className="ctx-item" onClick={() => window._wf.ctxAddNode()}>➕ Add Block Here</div>
        <div className="ctx-item" onClick={() => window._wf.ctxAddNote()}>📝 Add Note</div>
        <div className="ctx-sep" />
        <div className="ctx-item" onClick={() => window._wf.ctxSelectAll()}>◻ Select All</div>
        <div className="ctx-item danger" onClick={() => window._wf.ctxDeleteSelected()}>🗑 Delete Selected</div>
      </div>

      {/* ADD TAB MODAL */}
      <div className="modal-bg" id="addTabModal">
        <div className="modal" style={{ maxWidth: '340px' }}>
          <h3>Add Tab</h3>
          <div className="modal-field">
            <label>Tab Name</label>
            <input className="modal-input" id="newTabName" placeholder="e.g. Red Flags" />
          </div>
          <div className="modal-field">
            <label>Tab Type</label>
            <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
              <div id="tabTypeSteps" onClick={() => window._wf.selectTabType('steps')}
                style={{ flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid var(--gold)', background: 'rgba(212,168,83,.1)', cursor: 'pointer', textAlign: 'center', fontSize: '12px', color: 'var(--gold)' }}>
                📋 Steps List
              </div>
              <div id="tabTypeKpi" onClick={() => window._wf.selectTabType('kpi')}
                style={{ flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid var(--border2)', background: 'var(--s2)', cursor: 'pointer', textAlign: 'center', fontSize: '12px', color: 'var(--muted)' }}>
                📊 KPI Tracker
              </div>
            </div>
          </div>
          <div className="modal-actions">
            <button className="btn btn-ghost" onClick={() => window._wf.closeTabModal()}>Cancel</button>
            <button className="btn btn-primary" onClick={() => window._wf.confirmAddTab()}>Add Tab</button>
          </div>
        </div>
      </div>

      {/* RENAME TAB MODAL */}
      <div className="modal-bg" id="renameTabModal">
        <div className="modal" style={{ maxWidth: '300px' }}>
          <h3>Rename Tab</h3>
          <div className="modal-field">
            <label>New Name</label>
            <input className="modal-input" id="renameTabInput" placeholder="Tab name" />
          </div>
          <div className="modal-actions">
            <button className="btn btn-ghost" onClick={() => document.getElementById('renameTabModal').classList.remove('open')}>Cancel</button>
            <button className="btn btn-primary" onClick={() => window._wf.confirmRenameTab()}>Save</button>
          </div>
        </div>
      </div>

      {/* ADD NODE MODAL */}
      <div className="modal-bg" id="addNodeModal">
        <div className="modal">
          <h3 id="modalTitle">Add Workflow Block</h3>
          <div className="modal-field">
            <label>Name</label>
            <input className="modal-input" id="newNodeName" placeholder="e.g. Fix & Flip Pipeline" />
          </div>
          <div className="modal-field">
            <label>Subtitle</label>
            <input className="modal-input" id="newNodeSub" placeholder="e.g. FIND → BUY → REHAB → SELL" />
          </div>
          <div className="modal-field">
            <label>Icon</label>
            <div className="emoji-grid" id="emojiGrid"></div>
          </div>
          <div className="modal-field">
            <label>Color</label>
            <div className="color-row">
              {['#d4a853', '#3b82f6', '#22c55e', '#f97316', '#a855f7', '#ef4444', '#06b6d4', '#ec4899'].map((c, i) => (
                <div key={c} className={`modal-color${i === 0 ? ' sel' : ''}`} style={{ background: c }}
                  data-c={c} onClick={e => window._wf.pickModalColor(e.currentTarget)} />
              ))}
            </div>
          </div>
          <div className="modal-actions">
            <button className="btn btn-ghost" onClick={() => window._wf.closeModal()}>Cancel</button>
            <button className="btn btn-primary" onClick={() => window._wf.confirmAddNode()}>Add Block</button>
          </div>
        </div>
      </div>
    </>
  );
}
