# Camera capture

Adds a camera button beside the microphone in the message composer. It opens the
device camera in the page, captures a still photo, and adds it to the conversation
draft exactly like a file picked with **Attach file** — the photo appears in the
draft's attachment rail, uploads through the ordinary image path, and is sent with
the next message.

<p align="center">
  <img src="screenshot-capture.png" alt="Camera viewfinder" width="49%">
  <img src="screenshot-draft.png" alt="Photo in the draft attachment rail" width="49%">
</p>

## Usage

1. Open the composer on a device with a camera.
2. Tap the camera button.
3. Allow camera access the first time the browser asks.
4. Tap the shutter to capture, then **Use photo** (or **Retake**).
5. The photo lands in the draft attachment rail; type a message and send as usual.

The rear camera is preferred when the device has more than one. **Close camera**
or Escape discards the capture and releases the camera immediately.

## Requirements

- **HTTPS or loopback.** Browsers only expose the camera in a secure context.
  Serving this Web GUI over plain `http://` on a LAN address hides the camera
  entirely; reach it through HTTPS instead.
- Browser permission for this site. If it was denied, allow camera access in the
  site settings and try again.
- iOS Safari requires a user gesture to start capture — the button provides it.

## Limitations

- Captures one still photo at a time; no video recording and no continuous preview
  after the shutter.
- The photo is sent at the camera's resolution as JPEG. No in-app cropping,
  rotation, or retouching.
- The camera is released when the overlay closes; it is never held in the
  background.