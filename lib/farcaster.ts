'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import sdk from '@farcaster/frame-sdk';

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
  const initCalled = useRef(false);

  useEffect(() => {
    const initializeSDK = async () => {
      // Prevent double initialization in React strict mode
      if (initCalled.current) return;
      initCalled.current = true;

      // Skip on server side
      if (typeof window === 'undefined') {
        setIsLoaded(true);
        return;
      }

      try {
        console.log('🚀 Initializing Farcaster SDK...');

        // Get context from SDK - this contains user info
        const context = await sdk.context;
        
        console.log('📱 SDK Context:', context);

        if (context?.user) {
          console.log('✅ Farcaster user found:', context.user.fid, context.user.username);
          setUser({
            fid: context.user.fid,
            username: context.user.username || undefined,
            displayName: context.user.displayName || undefined,
            pfpUrl: context.user.pfpUrl || undefined,
          });
          setIsInFrame(true);
        } else {
          console.log('⚠️ No user context found - checking dev mode');
          
          // Fallback for local development
          const devFid = process.env.NEXT_PUBLIC_DEV_FID;
          if (devFid) {
            console.log('🧪 Using dev FID:', devFid);
            setUser({
              fid: parseInt(devFid),
              username: 'dev_user',
              displayName: 'Dev User',
            });
          }
        }

        // IMPORTANT: Signal to Farcaster that the app is ready
        // This hides the loading screen
        await sdk.actions.ready();
        console.log('✅ SDK ready signal sent');

        setIsLoaded(true);
      } catch (err) {
        console.error('❌ SDK initialization error:', err);
        setError('Failed to initialize Farcaster SDK');
        
        // Still try dev mode on error
        const devFid = process.env.NEXT_PUBLIC_DEV_FID;
        if (devFid) {
          setUser({
            fid: parseInt(devFid),
            username: 'dev_user',
          });
        }
        
        setIsLoaded(true);
      }
    };

    initializeSDK();
  }, []);

  // Open URL action
  const openUrl = useCallback(async (url: string) => {
    try {
      await sdk.actions.openUrl(url);
    } catch (e) {
      console.warn('SDK openUrl failed, using fallback:', e);
      window.open(url, '_blank');
    }
  }, []);

  // Close the Mini App
  const close = useCallback(async () => {
    try {
      await sdk.actions.close();
    } catch (e) {
      console.warn('Failed to close:', e);
    }
  }, []);

  // Compose a cast (share to Farcaster)
  const composeCast = useCallback(async (text: string, embeds?: string[]) => {
    try {
      // Build Warpcast compose URL
      let url = `https://warpcast.com/~/compose?text=${encodeURIComponent(text)}`;
      if (embeds && embeds.length > 0) {
        embeds.forEach(embed => {
          url += `&embeds[]=${encodeURIComponent(embed)}`;
        });
      }
      await sdk.actions.openUrl(url);
    } catch (e) {
      console.warn('SDK composeCast failed, using fallback:', e);
      let url = `https://warpcast.com/~/compose?text=${encodeURIComponent(text)}`;
      if (embeds && embeds.length > 0) {
        embeds.forEach(embed => {
          url += `&embeds[]=${encodeURIComponent(embed)}`;
        });
      }
      window.open(url, '_blank');
    }
  }, []);

  // Add Mini App to user's favorites
  const addFrame = useCallback(async () => {
    try {
      const result = await sdk.actions.addFrame();
      return result;
    } catch (e) {
      console.warn('Failed to add frame:', e);
      return { added: false };
    }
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
      composeCast,
      addFrame,
    },
  };
}

// Get base URL for the app
export function getBaseUrl(): string {
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  return process.env.NEXT_PUBLIC_APP_URL || 'https://quiz-app-7g9p.vercel.app';
}

// Generate share text for quiz
export function getShareText(question: string, quizId: string, baseUrl: string): string {
  const truncatedQuestion = question.length > 200 
    ? question.substring(0, 197) + '...' 
    : question;
  
  return `🧠 DeFi Quiz Time!\n\n${truncatedQuestion}\n\nTest your knowledge 👇`;
}

// Generate Frame embed URL
export function getFrameEmbedUrl(quizId: string, baseUrl: string): string {
  return `${baseUrl}/quiz/${quizId}`;
}

// Check if running inside Farcaster frame
export function isInFarcasterFrame(): boolean {
  if (typeof window === 'undefined') return false;
  
  try {
    const inIframe = window.self !== window.top;
    const hasFrameParam = window.location.search.includes('fc_frame') ||
                          window.location.search.includes('farcaster');
    const hasFarcasterReferrer = document.referrer.includes('farcaster') || 
                                 document.referrer.includes('warpcast');

    return inIframe || hasFrameParam || hasFarcasterReferrer;
  } catch (e) {
    return false;
  }
}
