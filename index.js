/**
 * Host half of the camera-capture bundle.
 *
 * Capture runs entirely in the browser: `getUserMedia` needs the page's secure
 * context and the user's permission, so the Host contributes nothing beyond
 * the bundle row. The Client module owns the button, the capture overlay, and
 * the hand-off into the composer's ordinary attachment path.
 */
export function apply() {}
