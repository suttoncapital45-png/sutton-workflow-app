# Sutton Capital — Workflow Builder

Interactive business workflow canvas for Sutton Capital.

## Quick Start

Open `index.html` in any browser — or serve it locally:

```bash
npx serve .
```

Then visit `http://localhost:3000`

## Using With Claude Code

1. Install Claude Code (see below)
2. Open your terminal in this folder
3. Run `claude`
4. Tell Claude what you want to add or change

### Example prompts for Claude Code:
- *"Add a search bar that filters blocks by name"*
- *"Make connection lines colored to match the source block's color"*
- *"Add a lock button to blocks so they can't be accidentally moved"*
- *"Add an export button that saves the canvas as a PDF"*
- *"Add a mini-map in the bottom right corner"*
- *"Make the canvas background color customizable"*

## Installing Claude Code

Claude Code is Anthropic's terminal coding agent. You need a Claude Pro subscription ($20/month) or higher.

**macOS / Linux:**
```bash
# Install via native installer (recommended)
curl -fsSL https://claude.ai/install.sh | sh
```

**Windows:**
- Download from https://claude.ai/download
- Or use WSL (Windows Subsystem for Linux) and run the curl command above

**After installing:**
```bash
cd sutton-workflow-app
claude
```

Claude Code reads the `CLAUDE.md` file automatically and understands the full project context — no re-explaining needed.

## Project Structure

```
sutton-workflow-app/
├── index.html      ← The entire app (HTML + CSS + JS)
├── CLAUDE.md       ← Project context for Claude Code
└── README.md       ← This file
```

## What's Inside

- Drag-and-drop workflow canvas
- 5 pre-built Sutton Capital business blocks
- Collapsible blocks and expandable tab sections  
- 4-port connectors with smart bezier routing
- Add/rename/delete tabs and steps
- KPI tracker tabs
- Box select + group move + group delete
- Undo (Ctrl+Z)
- Auto-saves everything
