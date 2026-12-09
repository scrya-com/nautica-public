# Mouse Clicks, Gestures & Nested Context Menus

Plugins cannot escape iframe clipping on their own, so Nautica provides first-class host mediation for mouse gestures, nested menus, and drags.

## Standard Plugin Grid Gestures (`contributes.clickActions`)

Every visual grid plugin is encouraged to preserve Nautica's muscle memory:

| Gesture | Standard Behavior | RPC Call |
|---|---|---|
| **Click** | Apply item prompt (replace visual description) | `prompt.apply({ text, mode: 'replace' })` |
| **Shift + Click** | Append fragment to current prompt | `prompt.apply({ text, mode: 'append' })` |
| **Middle-click (`auxclick`)** | Add media to next open reference slot | `slots.assignUrl({ url, group: 'reference', op: 'add' })` |
| **Drag-out** | Drop directly onto First frame, Last frame, or Reference N | `e.dataTransfer.setData('text/x-nautica-plugin-media', ...)` |
| **Right-click** | Open Nautica's native portal context menu | `ui.showContextMenu({ x, y, media, items })` |

## Host Right-Click `Send to Reference ▸` Submenu

When `ui.showContextMenu` includes a `media` payload — or when right-clicking any tile in Nautica's gallery, viewer, or filmstrip — Nautica renders a nested submenu aware of the active workflow's live slots:

- **Send to First frame** (shows `Replace · <basename>` if occupied)
- **Send to Last frame** (shows `Replace · <basename>` if occupied)
- **Send to Reference ▸**
  - **Add to next open slot** (`Ref N`, disabled with reason when full or at video-reference limit)
  - **Replace Reference 1..N** (lists each occupied slot's filename and inline prompt tag such as `<Picture 1>` or `<Video 1>`)
  - **Replace all references** / **Clear all references**

## Contributing Menu Entries to Nautica Surfaces

Declare static entries in `manifest.json` under `contributes.contextMenus`:

```json
{
  "id": "search-similar-pose",
  "label": "__MSG_findSimilar__",
  "surfaces": ["gallery", "viewer", "filmstrip"],
  "when": { "kind": ["image", "video"], "selection": "single" },
  "dynamicSubmenu": false
}
```

Idle plugins are never woken up until the user invokes your menu item (or hovers a `dynamicSubmenu: true` item).
