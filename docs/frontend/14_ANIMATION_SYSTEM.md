# Animation System

## Animation Philosophy
Enterprise tools must feel fast, snappy, and entirely utilitarian. Do NOT overuse animations. Animations should only exist to explain state changes or direct the eye, never for decorative delight.

## Constraints
- **Maximum Duration:** `200ms`. Anything slower feels like lag.
- **Easing:** `cubic-bezier(0.2, 0.8, 0.2, 1)`. This provides a fast start and a smooth deceleration, making the UI feel highly responsive.

## Rules per Element

1. **Hover States:**
   - Elements (buttons, table rows) transitioning background color on hover should use a `100ms linear` transition. Instant is also acceptable.

2. **Loading / Skeleton:**
   - Use a subtle opacity pulse (e.g., 40% to 80% opacity) rather than a sweeping shimmer gradient. Shimmers are visually loud and distracting.

3. **Streaming (AI Output):**
   - No animation on text appearance. Text must snap instantly into the DOM token-by-token to maximize perceived speed.

4. **Execution Timeline:**
   - When a node succeeds, the connecting vertical line can "fill" with color from top to bottom over `150ms`.

5. **Page Transitions:**
   - None. Clicking a link in the sidebar should swap the DOM out instantly.

6. **Modals & Notification Toasts:**
   - **Enter:** Slide in slightly (e.g., `translateY(10px)` to `0`) and fade in over `150ms`.
   - **Exit:** Fade out instantly `50ms`. User intent is to dismiss; do not make them wait for an exit animation.

7. **Dropdowns / Command Palette:**
   - Snap open instantly. No scaling or fading. Time-to-interact must be 0ms.
