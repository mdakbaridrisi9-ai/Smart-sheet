import React, { useState } from 'react';
import {
  Download,
  CheckCircle2,
  Smartphone,
  Monitor,
  Share,
  MoreVertical,
  PlusSquare,
  WifiOff,
  X,
} from 'lucide-react';
import { PlatformKind } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface InstallGuideModalProps {
  isInstalled: boolean;
  isInstallable: boolean;
  platform: PlatformKind;
  swReady: boolean;
  onInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
  onClose: () => void;
}

export const InstallGuideModal: React.FC<InstallGuideModalProps> = ({
  isInstalled,
  isInstallable,
  platform,
  swReady,
  onInstall,
  onClose,
}) => {
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const triggerInstall = async () => {
    const result = await onInstall();
    if (result === 'accepted') {
      setStatusMsg('SMART SHEET is being installed to your device.');
    } else if (result === 'dismissed') {
      setStatusMsg('Installation prompt dismissed. You can install anytime from here or your browser menu.');
    } else {
      setStatusMsg('Use the browser steps below to install SMART SHEET on this device.');
    }
  };

  const platformLabel =
    platform === 'ios'
      ? 'iPhone / iPad'
      : platform === 'android'
      ? 'Android'
      : platform === 'windows'
      ? 'Windows'
      : platform === 'macos'
      ? 'macOS'
      : 'Web Browser';

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl border overflow-hidden"
        style={{
          backgroundColor: 'var(--ss-panel-bg)',
          borderColor: 'var(--ss-panel-border)',
          color: 'var(--ss-panel-text)',
          boxShadow: 'var(--ss-shadow)',
        }}
      >
        <div
          className="px-5 py-3.5 border-b flex items-center justify-between"
          style={{ borderColor: 'var(--ss-panel-border)' }}
        >
          <div className="flex items-center gap-2.5">
            <img src="/icons/icon-72x72.png" alt="SMART SHEET" className="w-7 h-7 rounded-md" />
            <div>
              <h3 className="text-sm font-bold leading-tight">Install SMART SHEET</h3>
              <div className="text-[11px] opacity-65">Detected device: {platformLabel}</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-[var(--ss-ribbon-hover)] cursor-pointer"
            aria-label="Close install dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          {/* Status Row */}
          <div
            className="p-3 rounded-lg border flex items-start gap-2.5"
            style={{
              backgroundColor: isInstalled ? 'var(--ss-primary-soft)' : 'var(--ss-ribbon-bg)',
              borderColor: isInstalled ? 'var(--ss-primary-border)' : 'var(--ss-panel-border)',
            }}
          >
            {isInstalled ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--ss-primary)' }} />
            ) : (
              <Download className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--ss-primary)' }} />
            )}
            <div className="leading-relaxed">
              <div className="font-semibold">
                {isInstalled
                  ? 'Already installed (Standalone App Mode)'
                  : isInstallable
                  ? 'Ready for one-click installation'
                  : 'Browser-guided installation available'}
              </div>
              <div className="opacity-70 mt-0.5">
                {swReady
                  ? 'Offline cache active · Works without an internet connection after loading.'
                  : 'Install as an app for standalone launch, custom icon, and local workbook storage.'}
              </div>
            </div>
          </div>

          {/* Native One-Click Install Button when browser supports beforeinstallprompt */}
          {!isInstalled && isInstallable && (
            <button
              onClick={triggerInstall}
              className="w-full py-2.5 text-xs font-semibold ss-btn-primary flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Install SMART SHEET Now
            </button>
          )}

          {statusMsg && (
            <div className="text-[11px] px-3 py-2 rounded border opacity-85" style={{ borderColor: 'var(--ss-panel-border)' }}>
              {statusMsg}
            </div>
          )}

          {/* Platform-specific honest fallback instructions */}
          {!isInstalled && (
            <div className="space-y-2.5">
              <div className="font-bold text-[11px] uppercase tracking-wide opacity-65">
                {platform === 'ios' ? 'Add to Home Screen (Safari)' : 'Manual Install Instructions'}
              </div>

              {platform === 'ios' && (
                <ol className="space-y-2 list-decimal pl-4 leading-relaxed opacity-85">
                  <li>
                    Open this page in <strong>Safari</strong> on your iPhone or iPad.
                  </li>
                  <li>
                    Tap the <Share className="w-3.5 h-3.5 inline mx-0.5 -mt-0.5" /> <strong>Share</strong> button in the toolbar.
                  </li>
                  <li>
                    Scroll down and select <PlusSquare className="w-3.5 h-3.5 inline mx-0.5 -mt-0.5" /> <strong>Add to Home Screen</strong>.
                  </li>
                  <li>
                    Tap <strong>Add</strong> — SMART SHEET will launch fullscreen with its own icon.
                  </li>
                </ol>
              )}

              {platform === 'android' && (
                <ol className="space-y-2 list-decimal pl-4 leading-relaxed opacity-85">
                  <li>
                    Open SMART SHEET in <strong>Google Chrome</strong> or <strong>Microsoft Edge</strong>.
                  </li>
                  <li>
                    Tap the <MoreVertical className="w-3.5 h-3.5 inline mx-0.5 -mt-0.5" /> menu button in the top-right corner.
                  </li>
                  <li>
                    Choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                  </li>
                </ol>
              )}

              {(platform === 'windows' || platform === 'macos' || platform === 'other') && (
                <div className="space-y-2.5 opacity-85 leading-relaxed">
                  <div className="flex items-start gap-2">
                    <Monitor className="w-4 h-4 shrink-0 mt-0.5 opacity-70" />
                    <div>
                      <strong>Chrome / Edge:</strong> Click the install icon in the address bar (or Menu → <strong>Install SMART SHEET</strong> / <strong>Apps → Install this site as an app</strong>).
                    </div>
                  </div>
                  {platform === 'macos' && (
                    <div className="flex items-start gap-2">
                      <Smartphone className="w-4 h-4 shrink-0 mt-0.5 opacity-70" />
                      <div>
                        <strong>Safari (macOS Sonoma+):</strong> Choose <strong>File → Add to Dock…</strong> to run SMART SHEET as a standalone desktop app.
                      </div>
                    </div>
                  )}
                  <div className="text-[11px] opacity-65">
                    Firefox supports the full web version directly in browser tabs with local IndexedDB auto-save and offline caching.
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="pt-2 border-t text-[11px] opacity-65 leading-relaxed" style={{ borderColor: 'var(--ss-panel-border)' }}>
            Note: Your workbooks and Theme Studio settings are stored locally on this device and stay shared between browser and installed mode on the same browser origin. Cross-device cloud sync requires a backend account.
          </div>

          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded border text-xs font-medium hover:bg-[var(--ss-ribbon-hover)] cursor-pointer"
              style={{ borderColor: 'var(--ss-panel-border)' }}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface OfflineIndicatorProps {
  className?: string;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ className = '' }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      className={`fixed bottom-12 left-4 z-50 flex items-center gap-2 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-medium text-white shadow-lg no-print ${className}`}
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Offline Mode — Cached app & local workbooks active.</span>
    </div>
  );
};
