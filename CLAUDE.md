# Sutton Capital — Workflow Builder

## What This Is
A single-page interactive workflow canvas app for Sutton Capital, a real estate and construction holding company. It lets the owner and team visually map, manage, and navigate all business workflows across 4 entities.

## Owner Context
- **Sutton Capital** — parent holding company
- **Sutton Construction** — GC, residential remodels, Fix & Flip rehabs, junk removal
- **Fix & Flip** — #1 priority, target 4-6 deals/year at $30k+ net profit each
- **Real Estate License** — buyer/seller representation, internal flip commissions
- Small team of 3-10 people

## App Architecture
Single HTML file (`index.html`) — all HTML, CSS, and JavaScript in one file. No build system, no dependencies, no backend.

### Key Systems Inside index.html
- **Canvas** — absolutely positioned node elements on a 2400x1800 scrollable canvas
- **SVG connections** — curved bezier paths between nodes with port-aware routing
- **Storage** — `window.storage` API (Claude.ai artifact persistent storage) for auto-save
- **State** — `nodes[]` and `connections[]` arrays as source of truth

### Node Structure
```js
{
  id: 'n1',
  x: 900, y: 60,
  emoji: '🏛️',
  name: 'SUTTON CAPITAL',
  sub: 'PARENT · STRATEGY · CAPITAL',
  color: '#d4a853',
  collapsed: false,       // collapse to header-only
  tabs: [
    {
      id: 't1',
      label: 'Overview',
      expanded: true,     // expand/collapse section inside tab
      steps: [{ id: 's1', text: 'Step text here' }],
      // OR for KPI tabs:
      kpis: [{ id: 'k1', label: 'Revenue', val: '$400k' }]
    }
  ],
  activeTab: 't1'
}
```

### Connection Structure
```js
{
  id: 'c1',
  from: 'n1', to: 'n3',
  fromPort: 'bottom',   // top | bottom | left | right
  toPort: 'top',
  label: 'Funds'
}
```

## Key Functions
- `renderNode(nd)` — renders a node to the DOM
- `renderConnections()` — redraws all SVG connection paths
- `renderAll()` — full re-render (nodes + connections)
- `rerenderNode(nid)` — remove and re-render a single node
- `saveAll()` / `scheduleSave()` — persist to storage
- `pushUndo()` / `undo()` — 30-step undo history
- `startConnect(e, nid, port)` — begin drawing a connection from a port
- `toggleCollapse(e, nid)` — collapse/expand a block to header-only
- `toggleSection(nid, tid)` — expand/collapse a tab section

## Ports
Each node has 4 connector ports: top, bottom, left, right.
Hover a node to reveal them. Drag from any port to another node to draw a connection.
Connections route using bezier curves that respect port direction.

## What's Already Built
- ✅ Drag-to-move blocks
- ✅ Box (rubber-band) select + group drag + group delete
- ✅ Collapse blocks to just name
- ✅ Add/rename/delete tabs per block
- ✅ Expandable tab sections
- ✅ Steps list with drag-to-reorder
- ✅ KPI tracker tabs
- ✅ 4-port connectors (top/bottom/left/right)
- ✅ Connection delete (hover line → red ✕ appears)
- ✅ Inline connection label editor
- ✅ Undo (Ctrl+Z, up to 30 steps)
- ✅ Auto-save to persistent storage
- ✅ Right-click context menu
- ✅ Zoom (Ctrl+scroll)

## Things To Build Next
- Search/filter blocks by name
- Color-coded connection lines (not just gray dashes)
- Export to PDF / printable view
- Lock blocks in place (prevent accidental moves)
- Block templates (quickly add a pre-filled business workflow block)
- Notes/annotations floating on the canvas

## How To Run Locally
```bash
# Option 1 — just open it
open index.html

# Option 2 — serve it (avoids any browser file restrictions)
npx serve .
# then visit http://localhost:3000
```

## Development Notes
- No `confirm()`, `prompt()`, or `alert()` — they are blocked in the embedded browser environment. Use modals or inline editors instead.
- `window.storage` is the Claude.ai artifact storage API. When running locally, this will throw — wrap all storage calls in try/catch.
- All CSS variables are defined in `:root` at the top of the `<style>` block.
- Font stack: Bebas Neue (headings), Sora (body), JetBrains Mono (code/labels) — loaded from Google Fonts.
- Color palette: `--gold: #d4a853`, `--blue: #3b82f6`, `--green: #22c55e`, `--orange: #f97316`, `--purple: #a855f7`
