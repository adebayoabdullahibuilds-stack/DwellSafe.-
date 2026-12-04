import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
  type ReactNode,
} from 'react';
import { registerSW } from 'virtual:pwa-register';

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

type PWAInstallState = {
  canInstall: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  iosGuideOpen: boolean;
  openIOSGuide: () => void;
  closeIOSGuide: () => void;
  install: () => Promise<void>;
};

type PWAUpdateState = {
  updateAvailable: boolean;
  dismissUpdate: () => void;
  updateNow: () => void;
};

type NetworkState = {
  isOnline: boolean;
  showRecovery: boolean;
};

type PWAContextValue = {
  install: PWAInstallState;
  update: PWAUpdateState;
  network: NetworkState;
};

const PWAContext = createContext<PWAContextValue | null>(null);

const installDismissedKey = 'dwellsafe-pwa-install-dismissed-v1';
const iosGuideDismissedKey = 'dwellsafe-pwa-ios-guide-dismissed-v1';

function isStandaloneMode() {
  return window.matchMedia('(display-mode: standalone)').matches
    || ('standalone' in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
}

function detectIOS() {
  const navigatorWithTouch = navigator as Navigator & { maxTouchPoints?: number };
  return /iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && (navigatorWithTouch.maxTouchPoints ?? 0) > 1);
}

function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(isStandaloneMode);
  const [iosGuideOpen, setIOSGuideOpen] = useState(false);
  const isIOS = detectIOS();

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      const promptEvent = event as BeforeInstallPromptEvent;
      if (!isInstalled
        && window.localStorage.getItem(installDismissedKey) !== 'true') {
        setDeferredPrompt(promptEvent);
      }
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsInstalled(true);
      setIOSGuideOpen(false);
      window.localStorage.removeItem(installDismissedKey);
    };

    const standaloneMedia = window.matchMedia('(display-mode: standalone)');
    const handleStandaloneChange = () => setIsInstalled(isStandaloneMode());

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    standaloneMedia.addEventListener?.('change', handleStandaloneChange);

    if (isIOS
      && !isStandaloneMode()
      && window.localStorage.getItem(iosGuideDismissedKey) !== 'true') {
      setIOSGuideOpen(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      standaloneMedia.removeEventListener?.('change', handleStandaloneChange);
    };
  }, [isIOS, isInstalled]);

  const install = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      if (choice.outcome === 'dismissed') {
        window.localStorage.setItem(installDismissedKey, 'true');
      }
    }
  };

  const openIOSGuide = () => {
    if (isIOS && !isInstalled) setIOSGuideOpen(true);
  };

  const closeIOSGuide = () => {
    setIOSGuideOpen(false);
    window.localStorage.setItem(iosGuideDismissedKey, 'true');
  };

  return {
    canInstall: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    iosGuideOpen,
    openIOSGuide,
    closeIOSGuide,
    install,
  };
}

function usePWAUpdate() {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const updateServiceWorkerRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null);
  const registeredRef = useRef(false);

  useEffect(() => {
    if (registeredRef.current) return;
    registeredRef.current = true;
    const update = registerSW({
      immediate: true,
      onNeedRefresh() {
        setUpdateAvailable(true);
        setDismissed(false);
      },
      onOfflineReady() {
        // Static app-shell readiness is intentionally informational only.
      },
    });
    updateServiceWorkerRef.current = update;
  }, []);

  return {
    updateAvailable: updateAvailable && !dismissed,
    dismissUpdate: () => setDismissed(true),
    updateNow: () => {
      if (updateServiceWorkerRef.current) {
        void updateServiceWorkerRef.current(true);
      }
    },
  };
}

function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showRecovery, setShowRecovery] = useState(false);

  useEffect(() => {
    let recoveryTimer: number | undefined;

    const handleOffline = () => {
      window.clearTimeout(recoveryTimer);
      setShowRecovery(false);
      setIsOnline(false);
    };

    const handleOnline = () => {
      setIsOnline(true);
      setShowRecovery(true);
      recoveryTimer = window.setTimeout(() => setShowRecovery(false), 4000);
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      window.clearTimeout(recoveryTimer);
    };
  }, []);

  return { isOnline, showRecovery };
}

export function PWAExperienceProvider({ children }: PropsWithChildren) {
  const install = usePWAInstall();
  const update = usePWAUpdate();
  const network = useNetworkStatus();

  return (
    <PWAContext.Provider value={{ install, update, network }}>
      {children}
    </PWAContext.Provider>
  );
}

function usePWAContext() {
  const context = useContext(PWAContext);
  if (!context) throw new Error('PWA components must be rendered inside PWAExperienceProvider.');
  return context;
}

export function PWAInstallButton({
  className = 'button button-primary',
}: {
  className?: string;
}) {
  const { install } = usePWAContext();

  if (install.isInstalled) return null;

  if (install.isIOS) {
    return (
      <button className={className} type="button" onClick={install.openIOSGuide}>
        Install DwellSafe
      </button>
    );
  }

  if (!install.canInstall) return null;

  return (
    <button className={className} type="button" onClick={() => void install.install()}>
      Install DwellSafe
    </button>
  );
}

function Notification({
  role,
  children,
  className,
}: {
  role: 'status' | 'alert';
  children: ReactNode;
  className: string;
}) {
  return (
    <div className={`pwa-notification ${className}`} role={role} aria-live={role === 'status' ? 'polite' : 'assertive'}>
      {children}
    </div>
  );
}

export function PWAExperienceNotifications() {
  const { install, update, network } = usePWAContext();

  useEffect(() => {
    if (!install.iosGuideOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') install.closeIOSGuide();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [install.iosGuideOpen, install]);

  return (
    <>
      {install.iosGuideOpen && (
        <div className="pwa-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) install.closeIOSGuide();
        }}>
          <section className="pwa-ios-guide" role="dialog" aria-modal="true" aria-labelledby="pwa-ios-title">
            <button className="pwa-modal-close" type="button" aria-label="Close installation guide" onClick={install.closeIOSGuide}>×</button>
            <p className="eyebrow">Install DwellSafe</p>
            <h2 id="pwa-ios-title">Add DwellSafe to your Home Screen</h2>
            <ol>
              <li>Open DwellSafe in Safari.</li>
              <li>Tap the Share button in the browser toolbar.</li>
              <li>Choose <strong>Add to Home Screen</strong>, then tap Add.</li>
            </ol>
            <button className="button button-primary" type="button" onClick={install.closeIOSGuide}>Done</button>
          </section>
        </div>
      )}

      {update.updateAvailable && (
        <Notification role="status" className="pwa-update-notification">
          <div>
            <strong>A new DwellSafe update is ready.</strong>
            <span>Update when you are ready.</span>
          </div>
          <div className="pwa-notification-actions">
            <button className="button button-primary" type="button" onClick={update.updateNow}>Update now</button>
            <button className="button button-outline" type="button" onClick={update.dismissUpdate}>Later</button>
          </div>
        </Notification>
      )}

      {!network.isOnline && (
        <Notification role="status" className="pwa-network-notification">
          <span aria-hidden="true">●</span>
          <div><strong>You are offline.</strong><span>DwellSafe may have limited availability.</span></div>
        </Notification>
      )}

      {network.isOnline && network.showRecovery && (
        <Notification role="status" className="pwa-network-notification pwa-network-recovery">
          <span aria-hidden="true">●</span>
          <div><strong>Your connection has returned.</strong></div>
        </Notification>
      )}
    </>
  );
}
