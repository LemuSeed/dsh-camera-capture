window.__ModuleLoader__.load({
  id: '@lemuseed/dsh-camera-capture',
  factory(require) {
    const React = require('react');
    const { createPortal } = require('react-dom');
    const h = React.createElement;
    const { useState, useRef, useEffect, useCallback } = React;

    const NS = 'camera-capture';

    const en = {
      action: 'Take photo',
      capturing: 'Camera',
      opening: 'Starting camera…',
      shoot: 'Capture',
      retake: 'Retake',
      use: 'Use photo',
      close: 'Close camera',
      switchCamera: 'Switch camera',
      denied: 'Camera access was denied. Allow camera access for this site in your browser settings, then try again.',
      insecure: 'The camera needs a secure (HTTPS) connection.',
      noCamera: 'No camera was found on this device.',
      busy: 'The camera is already in use by another app.',
      failed: 'Could not start the camera.',
      added: 'Photo added to the draft.',
      cannotAdd: 'The draft is busy. Try again in a moment.',
      shootAria: 'Capture photo',
    };
    const zh = {
      action: '拍照',
      capturing: '相机',
      opening: '正在启动相机…',
      shoot: '拍摄',
      retake: '重拍',
      use: '使用照片',
      close: '关闭相机',
      switchCamera: '切换摄像头',
      denied: '相机权限被拒绝。请在浏览器设置中允许本站点使用相机，然后重试。',
      insecure: '相机需要安全（HTTPS）连接。',
      noCamera: '在此设备上未找到相机。',
      busy: '相机正被其他应用占用。',
      failed: '无法启动相机。',
      added: '照片已添加到草稿。',
      cannotAdd: '草稿正忙，请稍后再试。',
      shootAria: '拍摄照片',
    };
    const dicts = { en, zh };

    /** Resolved in apply(); returns the live Conversation service on each call. */
    let cameraService = () => null;

    const STYLE_ID = 'camera-capture-style';
    const CSS = [
      '.ccam-root{display:inline-flex;align-items:center;}',
      '.ccam-trigger{flex:none;display:inline-flex;align-items:center;justify-content:center;',
      'width:32px;height:32px;border:none;border-radius:8px;background:transparent;cursor:pointer;',
      'color:var(--dsw-alias-label-secondary);padding:0;}',
      '.ccam-trigger:hover{background:var(--dsw-alias-bg-secondary);color:var(--dsw-alias-label-primary);}',
      '.ccam-trigger:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#247bbf);outline-offset:2px;}',
      '.ccam-trigger[disabled]{opacity:.5;cursor:default;}',
      // Three fixed rows: the stage takes every pixel the bars leave, and the bars
      // never shrink. The stage is sized by the grid row itself, and the media
      // fills it outright. Sizing the media from a percentage of the stage would
      // be circular (row height depends on content, content on the row), which
      // collapses to a tiny box on iOS.
      '.ccam-overlay{position:fixed;inset:0;z-index:9000;display:grid;',
      'grid-template-rows:minmax(120px,1fr) auto auto;grid-template-columns:minmax(0,1fr);',
      'justify-items:center;align-items:stretch;',
      'background:rgba(0,0,0,.92);padding:calc(12px + env(safe-area-inset-top)) 16px calc(12px + env(safe-area-inset-bottom));',
      'gap:12px;overflow:hidden;}',
      '.ccam-stage{position:relative;min-height:0;min-width:0;width:100%;max-width:min(92vw,900px);',
      'height:100%;display:flex;align-items:center;justify-content:center;overflow:hidden;}',
      '.ccam-video,.ccam-snap{width:100%;height:100%;max-width:100%;max-height:100%;min-height:0;',
      'border-radius:12px;background:#000;display:block;object-fit:contain;}',
      '.ccam-msg{color:#fff;font-size:14px;line-height:1.5;text-align:center;max-width:520px;margin:0;}',
      '.ccam-bar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:center;flex:none;}',
      '.ccam-btn{appearance:none;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.10);',
      'color:#fff;font-size:15px;padding:10px 20px;border-radius:999px;cursor:pointer;line-height:1.2;}',
      '.ccam-btn:hover{background:rgba(255,255,255,.18);}',
      '.ccam-btn:focus-visible{outline:2px solid #fff;outline-offset:2px;}',
      '.ccam-btn[disabled]{opacity:.5;cursor:default;}',
      '.ccam-btn-primary{background:#fff;color:#111;border-color:#fff;font-weight:600;}',
      '.ccam-btn-primary:hover{background:#eee;}',
      '.ccam-shutter{width:68px;height:68px;border-radius:50%;border:4px solid #fff;background:transparent;',
      'cursor:pointer;padding:0;box-shadow:inset 0 0 0 4px rgba(0,0,0,.35);}',
      '.ccam-shutter:active{transform:scale(.96);}',
      '.ccam-shutter:focus-visible{outline:2px solid #fff;outline-offset:4px;}',
    ].join('');

    function ensureStyle() {
      if (typeof document === 'undefined') return () => {};
      let el = document.getElementById(STYLE_ID);
      if (el !== null) return () => {};
      el = document.createElement('style');
      el.id = STYLE_ID;
      el.textContent = CSS;
      document.head.appendChild(el);
      return () => {
        el.remove();
      };
    }

    function CameraIcon() {
      return h('svg', {
        viewBox: '0 0 24 24', width: 18, height: 18, 'aria-hidden': true,
        fill: 'none', stroke: 'currentColor', strokeWidth: 1.8,
        strokeLinecap: 'round', strokeLinejoin: 'round',
      },
      h('path', { d: 'M3 8.5A2.5 2.5 0 0 1 5.5 6h1.2a1 1 0 0 0 .83-.45l.74-1.1A1 1 0 0 1 9.1 4h5.8a1 1 0 0 1 .83.45l.74 1.1A1 1 0 0 0 17.3 6h1.2A2.5 2.5 0 0 1 21 8.5v8A2.5 2.5 0 0 1 18.5 19h-13A2.5 2.5 0 0 1 3 16.5z' }),
      h('circle', { cx: 12, cy: 12.5, r: 3.3 }));
    }

    /** 把拍摄结果包成 File，交给输入框的常规附件通路。 */
    function toFile(blob, mediaType) {
      const ext = mediaType === 'image/png' ? 'png' : mediaType === 'image/webp' ? 'webp' : 'jpg';
      const d = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      const name = 'photo-' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) +
        '-' + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds()) + '.' + ext;
      return new File([blob], name, { type: mediaType });
    }

    function describeError(t, error) {
      const name = error && error.name;
      if (name === 'NotAllowedError' || name === 'SecurityError') return t('denied');
      if (name === 'NotFoundError' || name === 'OverconstrainedError') return t('noCamera');
      if (name === 'NotReadableError') return t('busy');
      return t('failed');
    }

    function CameraCapture({ sessionId, inputActions, t: slotT }) {
      // The slot supplies its own translator; fall back to our dictionary so the
      // plugin stays readable if the Host locale service has no entry for us.
      const slotTRef = useRef(slotT);
      slotTRef.current = slotT;
      const t = useCallback((key) => {
        const translate = slotTRef.current;
        if (typeof translate === 'function') {
          const value = translate(key);
          if (typeof value === 'string' && value !== key) return value;
        }
        return en[key] ?? key;
      }, []);
      const [open, setOpen] = useState(false);
      const [permission, setPermission] = useState('idle');
      const videoRef = useRef(null);
      const streamRef = useRef(null);
      const [shotUrl, setShotUrl] = useState(null);
      const shotBlobRef = useRef(null);
      const shotTypeRef = useRef('image/jpeg');
      // Rear camera by default: it is what users expect for photographing things.
      // iOS lets the page choose via facingMode; without it Safari picks the front one.
      const facingRef = useRef('environment');

      const stop = useCallback(() => {
        const stream = streamRef.current;
        streamRef.current = null;
        if (stream !== null) for (const track of stream.getTracks()) track.stop();
      }, []);

      const shotUrlRef = useRef(null);
      const close = useCallback(() => {
        stop();
        shotBlobRef.current = null;
        const url = shotUrlRef.current;
        shotUrlRef.current = null;
        if (url !== null) URL.revokeObjectURL(url);
        setShotUrl(null);
        setPermission('idle');
        setOpen(false);
      }, [stop]);

      /**
       * Ask for the camera. MUST be called synchronously from a user gesture:
       * iOS Safari rejects or silently stalls getUserMedia outside one, so this
       * never runs from an effect.
       *
       * The constraints are deliberately plain. Safari ignores "signal" and
       * treats abnormal constraint shapes as a stall rather than an error, so
       * the request carries no options beyond the camera itself; facingMode is
       * requested as an ideal and the browser falls back on its own.
       */
      const start = useCallback(() => {
        const mediaDevices = typeof navigator === 'undefined' ? undefined : navigator.mediaDevices;
        if (!mediaDevices || typeof mediaDevices.getUserMedia !== 'function') {
          setPermission(t('insecure'));
          return;
        }
        setPermission('starting');
        let settled = false;
        const guard = setTimeout(() => {
          if (!settled) setPermission(t('failed'));
        }, 20000);
        const finish = () => {
          settled = true;
          clearTimeout(guard);
        };
        const facing = facingRef.current;
        let request;
        try {
          request = mediaDevices.getUserMedia({
            audio: false,
            video: { facingMode: { ideal: facing } },
          });
        } catch (error) {
          finish();
          setPermission(describeError(t, error));
          return;
        }
        if (!request || typeof request.then !== 'function') {
          finish();
          setPermission(t('failed'));
          return;
        }
        request.then(
          (stream) => {
            if (settled) {
              for (const track of stream.getTracks()) track.stop();
              return;
            }
            finish();
            streamRef.current = stream;
            setPermission('live');
          },
          (error) => {
            if (settled) return;
            finish();
            setPermission(describeError(t, error));
          },
        );
      }, [t]);

      // Live 预览接入 video 元素；流只由本组件持有。
      useEffect(() => {
        const stream = streamRef.current;
        const video = videoRef.current;
        if (permission !== 'live' || stream === null || video === null) return;
        video.srcObject = stream;
        const playing = video.play();
        if (playing && typeof playing.catch === 'function') playing.catch(() => {});
        return () => {
          video.srcObject = null;
        };
      }, [permission]);

      const shoot = useCallback(() => {
        const video = videoRef.current;
        if (video === null) return;
        const w = video.videoWidth, hh = video.videoHeight;
        if (!w || !hh) return;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = hh;
        const context = canvas.getContext('2d');
        if (context === null) return;
        context.drawImage(video, 0, 0, w, hh);
        const exportType = 'image/jpeg';
        canvas.toBlob((blob) => {
          if (blob === null) return;
          shotBlobRef.current = blob;
          shotTypeRef.current = blob.type || exportType;
          const url = URL.createObjectURL(blob);
          const previous = shotUrlRef.current;
          shotUrlRef.current = url;
          if (previous !== null) URL.revokeObjectURL(previous);
          setShotUrl(url);
          stop();
          setPermission('shot');
        }, exportType, 0.92);
      }, [stop]);

      const retake = useCallback(() => {
        const previous = shotUrlRef.current;
        shotUrlRef.current = null;
        if (previous !== null) URL.revokeObjectURL(previous);
        shotBlobRef.current = null;
        setShotUrl(null);
        start();
      }, [start]);

      /** Flip between the rear and front camera; must restart inside the click gesture. */
      const switchCamera = useCallback(() => {
        facingRef.current = facingRef.current === 'environment' ? 'user' : 'environment';
        stop();
        setPermission('idle');
        start();
      }, [start, stop]);

      /** Open the overlay and ask for the camera within the same click gesture. */
      const openCamera = useCallback(() => {
        setOpen(true);
        start();
      }, [start]);

      // 把照片交给输入框自己的附件通路：先生成草稿附件，再挂到当前会话草稿。
      const useShot = useCallback(() => {
        const blob = shotBlobRef.current;
        if (blob === null) {
          notify('error', t('failed'));
          close();
          return;
        }
        try {
          const conversation = cameraService();
          if (conversation === null || conversation === undefined) {
            close();
            notify('error', t('failed'));
            return;
          }
          const file = toFile(blob, shotTypeRef.current);
          const drafts = conversation.createDrafts(sessionId, [file], true);
          const ids = drafts.map((draft) => draft.id);
          const added = ids.length > 0 && inputActions.addAttachments(ids);
          if (ids.length > 0 && !added) {
            conversation.releaseDraftAttachments(drafts);
            close();
            notify('error', t('cannotAdd'));
            return;
          }
          close();
        } catch (error) {
          close();
          notify('error', t('failed'));
        }
      }, [close, inputActions, sessionId, t]);

      const notify = useCallback((level, text) => {
        if (typeof inputActions.notify === 'function') inputActions.notify(level, text);
      }, [inputActions]);

      // Cleanup only. getUserMedia is started from the click handler, never here:
      // an effect runs outside the user gesture and iOS Safari would stall it.
      useEffect(() => {
        if (!open) return;
        return () => stop();
      }, [open, stop]);

      // Esc 关闭；overlay 打开期间恢复背景滚动。
      useEffect(() => {
        if (!open) return;
        const onKey = (event) => {
          if (event.key === 'Escape') {
            event.stopPropagation();
            close();
          }
        };
        document.addEventListener('keydown', onKey, true);
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
          document.removeEventListener('keydown', onKey, true);
          document.body.style.overflow = previous;
        };
      }, [open, close]);

      const trigger = h('button', {
        type: 'button',
        className: 'ccam-trigger',
        title: t('action'),
        'aria-label': t('action'),
        onClick: openCamera,
      }, h(CameraIcon));

      if (!open) return h('span', { className: 'ccam-root' }, trigger);

      let body;
      if (permission === 'shot' && shotUrl !== null) {
        body = h('div', { className: 'ccam-bar' },
          h('button', { type: 'button', className: 'ccam-btn', onClick: retake }, t('retake')),
          h('button', { type: 'button', className: 'ccam-btn ccam-btn-primary', onClick: useShot }, t('use')));
      } else if (permission === 'live') {
        body = h('button', {
          type: 'button', className: 'ccam-shutter',
          'aria-label': t('shootAria'), title: t('shoot'),
          onClick: shoot,
        });
      } else {
        body = h('p', { className: 'ccam-msg' },
          permission === 'starting' || permission === 'idle' ? t('opening') : permission);
      }

      const stage = permission === 'shot' && shotUrl !== null
        ? h('img', { className: 'ccam-snap', src: shotUrl, alt: '' })
        : h('video', {
          ref: videoRef, className: 'ccam-video',
          playsInline: true, autoPlay: true, muted: true,
        });

      const overlay = h('div', {
        className: 'ccam-overlay',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': t('capturing'),
        onClick: (event) => {
          if (event.target === event.currentTarget) close();
        },
      },
      h('div', { className: 'ccam-stage' }, stage),
      body,
      h('div', { className: 'ccam-bar' },
        h('button', { type: 'button', className: 'ccam-btn', onClick: switchCamera }, t('switchCamera')),
        h('button', { type: 'button', className: 'ccam-btn', onClick: close }, t('close'))));

      // The plugin renders inside the composer, whose ancestors carry
      // transform/backdrop-filter. Those make a fixed child resolve against that
      // ancestor instead of the viewport, collapsing the overlay. A portal to
      // <body> restores a true full-viewport dialog.
      const portalTarget = typeof document === 'undefined' ? null : document.body;
      return h('span', { className: 'ccam-root' },
        portalTarget === null ? null : createPortal(overlay, portalTarget));
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        // Resolve the Conversation service at call time: the slot registration can
        // outlive a reload of the conversation plugin, and a captured reference
        // would then point at a disposed controller.
        cameraService = () => {
          // \`ctx.get\` reaches the live service instance; the tracked property can
          // read back an unbound shell on a root context.
          const fromGet = typeof ctx.get === 'function' ? ctx.get('conversation') : undefined;
          return fromGet !== undefined && fromGet !== null ? fromGet : ctx.conversation;
        };
        const disposeStyle = ensureStyle();
        ctx.effect(() => disposeStyle);
        ctx.effect(() => {
          const onUnload = () => disposeStyle();
          return () => onUnload();
        });
        // \`conversation.input.activity\` is a single-slot seat the voice-input
        // plugin already owns, so a second entry there is never rendered. The
        // composer exposes \`conversation.input.right\` as a list instead: every
        // entry renders, which is where an additional composer control belongs.
        ctx.slots.inject('conversation.input.right', () => ctx.slots.register({
          name: 'conversation.input.right',
          id: 'camera-capture',
          order: 10,
          locale: NS,
        }, CameraCapture));
      },
    };
  },
});