'use client';

import { useEffect, useState, useCallback, useRef } from 'react';

// Types for Farcaster Frame SDK
interface FrameContext {
  user?: {
    fid: number;
    username?: string;
    displayName?: string;
    pfpUrl?: string;
  };
  client?: {
    clientFid: number;
    added: boolean;
  };
}

interface SafeUser {
  fid: number;
  username?: string;
  displayName?: string;
  pfpUrl?: string;
}

// Hook to use Farcaster Frame SDK
export function useFarcasterFrame() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [user, setUser] = useState<SafeUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isInFrame, setIsInFrame] = useState(false);

  // Store SDK reference in a ref (NOT in React state - avoids DataCloneError)
  const sdkRef = useRef<any>(null);

  useEffect(() => {
    const initializeSDK = async () => {
      // Skip on server side
      if (typeof window === 'undefined') {
        setIsLoaded(true);
        return;
      }

      try {
        // Check if we're likely in a Farcaster frame
        const inFrame = checkIsInFrame();
        setIsInFrame(inFrame);

        if (!inFrame) {
          // Running outside Farcaster (local dev, direct browser access)
          console.log('🔧 Running outside Farcaster frame - dev mode enabled');
          
          // Use mock data for local development testing
          // Set NEXT_PUBLIC_DEV_FID in .env.local to test with a FID
          const mockFid = parseInt(process.env.NEXT_PUBLIC_DEV_FID || '0');
          
          if (mockFid) {
            setUser({
              fid: mockFid,
              username: 'dev_user',
              displayName: 'Dev User',
            });
            console.log(`🧪 Using dev FID: ${mockFid}`);
          } else {
            console.log('💡 Tip: Set NEXT_PUBLIC_DEV_FID in .env.local to test with a FID');
          }
          
          setIsLoaded(true);
          return;
        }

        // We're in a Farcaster frame - load the SDK
        console.log('📱 Loading Farcaster Frame SDK...');
        
        const frameModule = await import('@farcaster/frame-sdk');
        const sdk = frameModule.default || frameModule;
        
        // Store reference in ref (not state!)
        sdkRef.current = sdk;

        // Get context safely - handle various SDK versions
        let ctx: FrameContext | null = null;
        
        try {
          if (sdk.context) {
            if (typeof sdk.context === 'object' && !(sdk.context instanceof Promise)) {
              // Direct object
              ctx = sdk.context;
            } else if (sdk.context instanceof Promise) {
              // Promise
              ctx = await sdk.context;
            } else if (typeof sdk.context === 'function') {
              // Function that returns context
              const result = (sdk.context as any)();
              ctx = result instanceof Promise ? await result : result;
            }
          }
        } catch (ctxError) {
          console.warn('Could not get frame context:', ctxError);
        }

        // Extract user data as plain object (no proxies, no promises)
        if (ctx?.user) {
          setUser({
            fid: ctx.user.fid,
            username: ctx.user.username || undefined,
            displayName: ctx.user.displayName || undefined,
            pfpUrl: ctx.user.pfpUrl || undefined,
          });
          console.log(`✅ Farcaster user loaded: FID ${ctx.user.fid}`);
        }

        // Signal that the frame is ready
        try {
          if (sdk.actions?.ready) {
            await sdk.actions.ready();
            console.log('✅ Frame ready signal sent');
          }
        } catch (readyError) {
          console.warn('Failed to signal ready:', readyError);
        }

        setIsLoaded(true);
      } catch (err) {
        console.error('❌ Failed to initialize Frame SDK:', err);
        setError('Failed to load Farcaster SDK');
        setIsLoaded(true);
      }
    };

    initializeSDK();
  }, []);

  // Action handlers that use the ref
  const openUrl = useCallback(async (url: string) => {
    const sdk = sdkRef.current;
    if (sdk?.actions?.openUrl) {
      try {
        await sdk.actions.openUrl(url);
        return;
      } catch (e) {
        console.warn('SDK openUrl failed, using fallback:', e);
      }
    }
    // Fallback
    window.open(url, '_blank');
  }, []);

  const close = useCallback(async () => {
    const sdk = sdkRef.current;
    if (sdk?.actions?.close) {
      try {
        await sdk.actions.close();
      } catch (e) {
        console.warn('Failed to close frame:', e);
      }
    }
  }, []);

  const addFrame = useCallback(async () => {
    const sdk = sdkRef.current;
    if (sdk?.actions?.addFrame) {
      try {
        return await sdk.actions.addFrame();
      } catch (e) {
        console.warn('Failed to add frame:', e);
      }
    }
    return { added: false };
  }, []);

  const composeCast = useCallback(async (text: string, embeds?: string[]) => {
    const sdk = sdkRef.current;
    
    // Try SDK first
    if (sdk?.actions?.composeCast) {
      try {
        await sdk.actions.composeCast({ text, embeds });
        return;
      } catch (e) {
        console.warn('SDK composeCast failed, using fallback:', e);
      }
    }
    
    // Fallback: open Warpcast compose URL
    const embedParams = embeds?.map(e => `embeds[]=${encodeURIComponent(e)}`).join('&') || '';
    const url = `https://warpcast.com/~/compose?text=${encodeURIComponent(text)}${embedParams ? '&' + embedParams : ''}`;
    window.open(url, '_blank');
  }, []);

  return {
    isLoaded,
    isInFrame,
    user,
    fid: user?.fid || null,
    username: user?.username || null,
    error,
    actions: {
      openUrl,
      close,
      addFrame,
      composeCast,
    },
  };
}

// Check if running inside Farcaster frame (helper function, not in React)
function checkIsInFrame(): boolean {
  if (typeof window === 'undefined') return false;
  
  try {
    // Check if we're in an iframe
    const inIframe = window.self !== window.top;
    
    // Check URL params
    const hasFrameParam = window.location.search.includes('fc_frame') ||
                          window.location.search.includes('farcaster');
    
    // Check referrer
    const hasFarcasterReferrer = document.referrer.includes('farcaster') || 
                                 document.referrer.includes('warpcast');
    
    // Check for injected SDK globals
    const hasInjectedSDK = !!(window as any).__FRAME_READY__ || 
                           !!(window as any).FarcasterFrame ||
                           !!(window as any).__farcaster__;

    return inIframe || hasFrameParam || hasFarcasterReferrer || hasInjectedSDK;
  } catch (e) {
    // If we can't check (e.g., cross-origin), assume not in frame
    return false;
  }
}

// Public helper to check frame status
export function isInFarcasterFrame(): boolean {
  return checkIsInFrame();
}

// Generate Frame embed URL
export function getFrameEmbedUrl(quizId: string, baseUrl: string): string {
  return `${baseUrl}/quiz/${quizId}`;
}

// Generate share text for quiz
export function getShareText(question: string, quizId: string, baseUrl: string): string {
  const truncatedQuestion = question.length > 200 
    ? question.substring(0, 197) + '...' 
    : question;
  
  return `🧠 DeFi Quiz Time!\n\n${truncatedQuestion}\n\nTest your knowledge 👇`;
}

// Get base URL for the app
export function getBaseUrl(): string {
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  
  // Fallback for server-side
  return process.env.NEXT_PUBLIC_APP_URL || 
         (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');
}
