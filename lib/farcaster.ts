'use client';

import { useEffect, useState, useCallback } from 'react';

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

interface FrameSDK {
  context: FrameContext;
  actions: {
    ready: () => Promise<void>;
    openUrl: (url: string) => Promise<void>;
    close: () => Promise<void>;
    addFrame: () => Promise<{ added: boolean; notificationDetails?: any }>;
    composeCast: (params: { text: string; embeds?: string[] }) => Promise<void>;
  };
}

declare global {
  interface Window {
    __FRAME_SDK__?: FrameSDK;
  }
}

// Hook to use Farcaster Frame SDK
export function useFarcasterFrame() {
  const [sdk, setSdk] = useState<FrameSDK | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [context, setContext] = useState<FrameContext | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initializeSDK = async () => {
      try {
        // Dynamic import of the Frame SDK
        const frameModule = await import('@farcaster/frame-sdk');
        const frameSdk = frameModule.default || frameModule;
        
        if (frameSdk && typeof frameSdk.context !== 'undefined') {
          setSdk(frameSdk as unknown as FrameSDK);
          setContext(frameSdk.context as FrameContext);
          
          // Signal that the frame is ready
          if (frameSdk.actions?.ready) {
            await frameSdk.actions.ready();
          }
        }
        
        setIsLoaded(true);
      } catch (err) {
        console.error('Failed to load Frame SDK:', err);
        setError('Failed to load Farcaster SDK');
        setIsLoaded(true);
      }
    };

    // Only run on client side
    if (typeof window !== 'undefined') {
      initializeSDK();
    }
  }, []);

  const openUrl = useCallback(async (url: string) => {
    if (sdk?.actions?.openUrl) {
      await sdk.actions.openUrl(url);
    } else {
      window.open(url, '_blank');
    }
  }, [sdk]);

  const close = useCallback(async () => {
    if (sdk?.actions?.close) {
      await sdk.actions.close();
    }
  }, [sdk]);

  const addFrame = useCallback(async () => {
    if (sdk?.actions?.addFrame) {
      return await sdk.actions.addFrame();
    }
    return { added: false };
  }, [sdk]);

  const composeCast = useCallback(async (text: string, embeds?: string[]) => {
    if (sdk?.actions?.composeCast) {
      await sdk.actions.composeCast({ text, embeds });
    }
  }, [sdk]);

  return {
    sdk,
    isLoaded,
    context,
    user: context?.user || null,
    fid: context?.user?.fid || null,
    username: context?.user?.username || null,
    error,
    actions: {
      openUrl,
      close,
      addFrame,
      composeCast,
    },
  };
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
  
  return `🧠 DeFi Quiz Time!\n\n${truncatedQuestion}\n\nTest your knowledge 👇\n\n${baseUrl}/quiz/${quizId}`;
}

// Check if running inside Farcaster frame
export function isInFarcasterFrame(): boolean {
  if (typeof window === 'undefined') return false;
  
  // Check for frame SDK or frame-specific indicators
  return !!(
    window.__FRAME_SDK__ ||
    window.location.search.includes('fc_frame') ||
    document.referrer.includes('farcaster') ||
    document.referrer.includes('warpcast')
  );
}

// Get base URL for the app
export function getBaseUrl(): string {
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  
  // Fallback for server-side
  return process.env.NEXT_PUBLIC_APP_URL || 
         process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 
         'http://localhost:3000';
}
