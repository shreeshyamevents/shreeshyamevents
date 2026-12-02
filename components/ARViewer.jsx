import { useEffect, useRef, useState } from 'react';

const DEMO_MODEL = 'https://modelviewer.dev/shared-assets/models/Astronaut.glb';
const SCRIPT_SRC = 'https://ajax.googleapis.com/ajax/libs/model-viewer/3.4.0/model-viewer.min.js';

export default function ARViewer({ modelUrl, title, onClose }) {
  const viewerRef = useRef(null);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [arMessage, setArMessage] = useState('');
  const src = modelUrl || DEMO_MODEL;

  useEffect(() => {
    if (!document.querySelector('script[src*="model-viewer"]')) {
      const script = document.createElement('script');
      script.type = 'module';
      script.src = SCRIPT_SRC;
      document.head.appendChild(script);
    }
    const el = viewerRef.current;
    if (!el) return undefined;
    const onLoad = () => setStatus('ready');
    const onError = () => setStatus('error');
    el.addEventListener('load', onLoad);
    el.addEventListener('error', onError);
    // The custom element may have finished loading before the listeners were attached.
    const timer = setTimeout(() => {
      setStatus((s) => (s === 'loading' ? (el.loaded ? 'ready' : 'error') : s));
    }, 15000);
    return () => {
      clearTimeout(timer);
      el.removeEventListener('load', onLoad);
      el.removeEventListener('error', onError);
    };
  }, [src]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  const triggerAR = async () => {
    setArMessage('');
    try {
      // Ask for camera permission first, then release the camera so AR can take it.
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach((t) => t.stop());
      const el = viewerRef.current;
      if (el && el.canActivateAR) {
        el.activateAR();
      } else if (/android/i.test(navigator.userAgent)) {
        const intent = `intent://arvr.google.com/scene-viewer/1.0?file=${encodeURIComponent(src)}&mode=ar_preferred#Intent;scheme=https;package=com.google.ar.core;action=android.intent.action.VIEW;end;`;
        window.location.href = intent;
      } else {
        setArMessage('AR works on a supported phone or tablet. Open this page on your phone.');
      }
    } catch (err) {
      setArMessage('Camera access is needed to place the setup in your room. Please allow it in your browser settings.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title ? `${title} in 3D` : 'Explore in 3D'}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 12 }}
    >
      <div style={{ background: '#fff', padding: 20, borderRadius: 8, width: '100%', maxWidth: 600 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, gap: 12 }}>
          <h3 style={{ margin: 0, fontFamily: 'Cinzel, serif' }}>{title || 'Explore in 3D'}</h3>
          <button onClick={onClose} style={{ background: 'transparent', border: '1px solid #1a1a1a', padding: '5px 15px', cursor: 'pointer', borderRadius: 4 }}>
            Close
          </button>
        </div>
        <div style={{ width: '100%', height: '60vh', minHeight: 320, maxHeight: 420, background: '#f5f5f5', position: 'relative', borderRadius: 8, overflow: 'hidden' }}>
          {status === 'loading' && <p style={{ position: 'absolute', top: '45%', width: '100%', textAlign: 'center', color: '#666', margin: 0 }}>Loading 3D model…</p>}
          {status === 'error' && (
            <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, transform: 'translateY(-50%)', textAlign: 'center', padding: '0 16px' }}>
              <p>The 3D model could not be loaded.</p>
              <p style={{ fontSize: '0.8rem', color: '#666' }}>Check your internet connection, or that the model file exists.</p>
            </div>
          )}
          <model-viewer
            ref={viewerRef}
            src={src}
            alt={title ? `3D model of ${title}` : 'A 3D model of an event setup'}
            ar
            ar-modes="scene-viewer webxr quick-look"
            camera-controls
            shadow-intensity="1"
            style={{ width: '100%', height: '100%', opacity: status === 'error' ? 0 : 1 }}
          >
            <button
              slot="ar-button"
              type="button"
              onClick={triggerAR}
              style={{ position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)', background: '#1a1a1a', color: '#fff', padding: '14px 26px', border: 'none', borderRadius: 30, fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 4px 15px rgba(0,0,0,0.3)', zIndex: 10, whiteSpace: 'nowrap' }}
            >
              View in Your Room (AR)
            </button>
          </model-viewer>
        </div>
        {arMessage && <p role="status" style={{ margin: '12px 0 0', fontSize: '0.9rem', color: '#8a1c1c' }}>{arMessage}</p>}
      </div>
    </div>
  );
}
