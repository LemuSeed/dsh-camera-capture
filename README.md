# dsh-camera-capture

Take a photo with your device camera and drop it straight into a DeepSeek Harness
conversation — no file picker, no `<input type="file">`.

A camera button appears next to the standard composer controls. Tapping it opens a
full-screen viewfinder, captures a still frame, and adds the result to the draft
attachment rail exactly like an attached file. Send the message and the model sees
the photo.

<p align="center">
  <img src="docs/screenshot-capture.png" alt="Camera viewfinder open over the conversation, with a shutter button, Switch camera and Close" width="49%">
  <img src="docs/screenshot-draft.png" alt="The captured photo shown as a thumbnail in the composer draft attachment rail" width="49%">
</p>

English | [中文](#中文说明)

---

## Why this exists

On phones and tablets the usual attachment flow is clumsy: tap attach, get the OS
file browser, hunt for "Photo Library" or "Take Photo", confirm twice. For
something like pointing a camera at a whiteboard, a document, or a part you are
holding, that is four taps too many.

This plugin makes it one tap, and it works on iPad/iPhone Safari, where web apps
are most often used as the only DSH client.

## Features

- **Rear camera by default**, with a **Switch camera** button for front/rear.
- **Full-screen viewfinder** that fills the viewport and never traps the shutter
  button off-screen.
- **One-shot capture**: shutter → preview → *Use photo* or *Retake*.
- Adds the image through the composer's ordinary attachment path, so upload,
  progress, limits and error handling behave exactly like a picked file.
- Camera tracks are released when the dialog closes; nothing runs in the
  background.
- English and Simplified Chinese UI.

## Requirements

| Item | Requirement |
|---|---|
| DeepSeek Harness | `>= 0.2.2-rc.4 < 0.3.0` |
| Node.js | `>= 22` |
| Browser | Anything with `MediaDevices` (Safari 11+, Chrome, Edge, Firefox) |
| Transport | **HTTPS or loopback** — browsers only expose the camera in a secure context |
| Route | The Web profile (`dsh web`), not Desktop or headless |

> **HTTPS matters.** Over plain HTTP on a LAN address a browser hides
> `navigator.mediaDevices` entirely and the button will report that the camera
> needs a secure connection. Put the Web GUI behind HTTPS (a TLS-terminating
> reverse proxy is enough). The LAN microphone has the same requirement.

## Installation

### From GitHub (no npm account needed)

```bash
cd "$DSH_PROFILE_DIR"          # e.g. ~/.dsh/profiles/web
pnpm add github:LemuSeed/dsh-camera-capture
```

Then add the bundle to your profile manifest, `package.json`:

```json
{
  "dsh": {
    "profile": {
      "bundles": ["@deepseek-ai/dsh-base", "@deepseek-ai/dsh-web-app", "@lemuseed/dsh-camera-capture"]
    }
  }
}
```

Restart `dsh web` and reload the page.

### From npm

```bash
cd "$DSH_PROFILE_DIR"
pnpm add @lemuseed/dsh-camera-capture
```

Add `"@lemuseed/dsh-camera-capture"` to `dsh.profile.bundles` the same way, then
restart.

### Verify it loaded

Open **Plugins** in the sidebar. A row named *Camera capture* should be listed and
enabled. If it is missing, the bundle name in `dsh.profile.bundles` does not match
the installed package name.

## Usage

1. Open any conversation.
2. Tap the camera icon in the composer's control row.
3. Allow camera access when the browser asks (first time only).
4. Use **Switch camera** if you need the other lens.
5. Tap the shutter, then **Use photo**.
6. The photo appears in the draft attachment rail. Type your message and send.

**Close camera** or ++Esc++ discards the capture and stops the camera immediately.

## Limitations

- **One still photo per capture.** No video, no burst, no continuous scan.
- **JPEG at camera resolution.** No in-app cropping, rotation, or retouching.
- **Untested on Desktop.** The plugin targets the Web profile; the Desktop shell
  uses a different surface and is not supported.
- **Camera permission is per-origin.** Changing the host or scheme resets it.

## Compatibility and risk

This plugin uses DeepSeek Harness **internal client APIs**, not a published
extension contract:

- the `conversation` service (`createDrafts`, `releaseDraftAttachments`),
- the `conversation.input.right` slot,
- the `InputActions` face passed to slot components.

These can change without notice between Harness releases. `engines.dsh` pins the
range this version was verified against (`0.2.2-rc.4`). Outside that range the
plugin may stop rendering or silently fail to attach photos. If you upgrade the
Harness and the button disappears, that is the cause.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| No camera icon | Bundle not enabled, or page cached old modules | Check **Plugins**, then fully close the tab and reopen |
| "The camera needs a secure connection" | Served over plain HTTP on a LAN address | Use HTTPS or loopback |
| "Camera access was denied" | Permission previously refused for this origin | Allow camera for the site in browser settings |
| "The camera is already in use" | Another app holds the camera | Close the other app and retry |
| Photo does not appear in the draft | Harness version mismatch | Check the `dsh` version against `engines` |
| Stuck on "Starting camera…" | Request never settled | Close the dialog and retry; it gives up after 20s |

## Development

The plugin is plain ES modules — no build step.

```
index.js            Host half (no configuration surface)
client.js           Browser module: button, viewfinder, draft hand-off
cordis.patch.yml    Loader row the bundle inserts
locale/*.json       Plugin Manager title and description
docs/DETAIL.md      Bundle detail page
```

Link it into a profile and iterate:

```bash
cd "$DSH_PROFILE_DIR"
pnpm add link:/absolute/path/to/dsh-camera-capture
```

Restart `dsh web` after editing `client.js`, then reload the page.

Two implementation notes that are easy to get wrong:

- `getUserMedia` must be called **synchronously from the click handler**. iOS
  Safari stalls or rejects calls made from an effect.
- The dialog is rendered through `createPortal` onto `document.body`. The composer
  ancestors use `backdrop-filter`/`transform`, which would otherwise become the
  containing block and collapse a `position: fixed` overlay.

## License

Apache-2.0 — see [LICENSE](./LICENSE).

---

## 中文说明

用设备相机拍一张照片，直接放进 DeepSeek Harness 的对话草稿，不用打开文件选择器。

输入框控件区会出现一个相机按钮。点开后是全屏取景器，拍下的照片会像附件一样
进入草稿的附件条，发消息时模型就能看到。（截图见上方）

**特性**

- 默认**后置镜头**，可点「切换摄像头」前后切换
- 全屏取景器，按钮始终可见
- 拍摄 → 预览 → 「使用照片」或「重拍」
- 通过输入框自身的附件通路添加，上传进度与错误处理与选择文件完全一致
- 关闭浮层即释放相机，后台不留占用
- 中英文界面

**要求**

- DeepSeek Harness `>= 0.2.2-rc.4 < 0.3.0`，Node.js `>= 22`
- **必须通过 HTTPS 或本机回环访问**。浏览器只在安全上下文中开放相机；
  走明文 HTTP 的局域网地址时 `navigator.mediaDevices` 根本不存在
- 仅支持 Web 端（`dsh web`），不支持 Desktop

**安装**

```bash
cd "$DSH_PROFILE_DIR"
pnpm add github:LemuSeed/dsh-camera-capture
```

然后在 profile 的 `package.json` 里把 `@lemuseed/dsh-camera-capture` 加入
`dsh.profile.bundles`，重启 `dsh web`。

**已知限制**

- 每次只拍一张静态照片，无录像、无连拍、无扫描
- JPEG 原图，插件内不提供裁剪、旋转或美颜
- 依赖 Harness 内部 API（`conversation` 服务、`conversation.input.right` 插槽），
  版本超出 `engines.dsh` 范围时可能失效