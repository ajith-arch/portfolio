# VYN Command

Fleet-operations side of VYN, an autonomous campus-delivery design concept.
Plain HTML, CSS and JavaScript. No framework, no build step. Sibling of VYN User.

> Attention first, map second. AI recommends; humans approve anything with consequences.

**Everything on these screens is sample data.** There is no fleet, no telemetry and no production metric behind any number.

## Screens

| # | Screen | File | Status |
|---|--------|------|--------|
| 1 | Fleet Overview | `overview.html` | Built |
| 2 | Incident Workspace (VYN-04, Mission #491) | `incident.html` | Built |
| 3 | Robot Detail (VYN-07) | `robot.html` | Built |
| 4 | Activity / Automation Log | `activity.html` | Built |
| 5 | Mission Orchestration | `orchestration.html` | Built |
| 6 | Remote Assist | `remote-assist.html` | Built |
| 7 | Robot Deployment (tablet) | `deployment.html` | Built |

Extra states of Fleet Overview (use the switcher at the top right, or `overview.html?state=degraded|clear|approved`):
AI unavailable, queue clear, approval confirmed.

## Run locally

Double-click `index.html` to flip through all screens. `overview.html` is the Fleet Overview on its own. No server or install needed.

## Design system

- Tokens: `css/tokens.css` (brand blue and neutrals match VYN User; desktop radii and type are Command-only).
- Type: Inter (self-hosted) for UI, JetBrains Mono for robot and mission IDs. Tabular figures only where numbers align.
- Icons: one Lucide-style line set in `js/icons.js` (24px grid, 1.75 stroke). No emoji.
- Status is always icon + text label, never colour alone.
- Shell (sidebar, top bar): `js/shell.js`. Each page sets `<body data-page="…">`.
- Sample data: `js/data.js`.
