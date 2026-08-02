# Motion System

Animation in OrbitDesk AI serves one purpose: Usability. If an animation is purely decorative, it must be removed.

## 1. Philosophy
Enterprise tools must feel deterministic and fast. Waiting for an animation to finish before being able to click a button is unacceptable.

## 2. Animation Constraints
- **Maximum Duration:** `200ms`. 
- **Standard UI Transition:** `100ms` (for color changes, border changes).
- **Easing:** `cubic-bezier(0.2, 0.8, 0.2, 1)`. 

## 3. Specific Element Rules

### Hover & Focus
- `100ms` linear fade for background colors and focus rings. 

### Dialogs & Modals
- **In:** `150ms`. Slide up from `translateY(4px)` to `0`, while fading from opacity `0` to `1`.
- **Out:** `50ms` instant fade. Users want modals gone immediately when they click 'Close'.

### Page Transitions
- **Banned.** Do not animate page transitions. Navigating from the Dashboard to the AI Workspace must be a 0ms DOM swap. 

### Notifications / Toasts
- **In:** `200ms` slide down from top.
- **Out:** `100ms` fade out.

### Loading & Streaming
- Streaming text must snap into the DOM with **0ms** animation.
- Skeleton loaders use a `1500ms` infinite linear opacity pulse (40% to 80%).

## 4. Reduced Motion
All CSS transitions must be wrapped in a `@media (prefers-reduced-motion: reduce)` query that forces the duration to `0ms` to respect OS-level accessibility settings.
