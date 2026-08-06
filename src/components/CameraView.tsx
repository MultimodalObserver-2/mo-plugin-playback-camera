import type { PluginViewProps } from "mo-sdk";
import { useEffect, useState, useRef } from "react";

const SYNC_TOLERANCE = 100;

export function CameraView({ controls, context }: PluginViewProps) {
    const [timeMs, setTimeMs] = useState(0);
    const timeMsRef = useRef(timeMs);
    const [isPlaying, setIsPlaying] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const rafIdRef = useRef<number | null>(null);
    const lastRealTimeRef = useRef<number>(0);

    const getDisplayName = (filePath: string): string => {
        const fileName = filePath.split(/[\/\\]/).pop() || 'Camera Recorging';
        return fileName.replace(/\.[^/.]+$/, "");
    };

    const getFileUrl = (filePath: string): string => {
        const normalizedPath = filePath.replace(/\\/g, '/').replace(/^\/+/, '');
        return `file:///${normalizedPath}`;
    };

    useEffect(() => {
        timeMsRef.current = timeMs;
    }, [timeMs]);

    useEffect(() => {
        const video = videoRef.current;
        if (!video)
            return;

        const targetTime = timeMs / 1000;
        if (Math.abs(video.currentTime - targetTime) > 0.1 ) {
            video.currentTime = targetTime;
        }
    }, [timeMs]);

    useEffect(() => {
        const video = videoRef.current;
        if (!video)
            return;

        if (isPlaying) {
            video.play().catch(error => {
                console.error("Error playing video:", error);
            });
        } else {
            video.pause();
        }
    }, [isPlaying]);

    const tick= (now: number) => {
        const delta = now - lastRealTimeRef.current;
        lastRealTimeRef.current = now;
        setTimeMs((prev) => prev + delta);
        rafIdRef.current = requestAnimationFrame(tick);
    };

    useEffect(() => {
        const unsubPlay = controls.onPlay((from) => {
            setTimeMs(from);
            lastRealTimeRef.current = performance.now();
            setIsPlaying(true);
        });
        const unsubPause = controls.onPause(() => {
            setIsPlaying(false);
        });

        const unsubSeek = controls.onSeek((to) => {
            setTimeMs(to);
            lastRealTimeRef.current = performance.now();
        });
        const unsubSync = controls.onSync((syncTime) => {
            if (Math.abs(syncTime - timeMsRef.current) > SYNC_TOLERANCE) {
                setTimeMs(syncTime);
                lastRealTimeRef.current = performance.now();
            }
        });
        
        return () => {
            unsubPlay();
            unsubPause();
            unsubSeek();
            unsubSync();
        };
    }, [controls]);

    useEffect(() => {
        if(isPlaying) {
            lastRealTimeRef.current = performance.now();
            rafIdRef.current = requestAnimationFrame(tick);
            return () => {
                if (rafIdRef.current !== null) {
                    cancelAnimationFrame(rafIdRef.current);
                    rafIdRef.current = null;
                }
            };
        } else {
            if (rafIdRef.current !== null) {
                cancelAnimationFrame(rafIdRef.current);
                rafIdRef.current = null;
            }
            return;
        }
    }, [isPlaying]);

    return (
        <div
            style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection:'column',
                gap: '16px'
            }}
        >
            <div style={{
                fontSize: '1.2rem',
                fontWeight: 'bold',
                color: '#333',
                textAlign: 'center'
            }}>
                Camera Playback - {getDisplayName(context.filePath)}
            </div>

            <div style={{
                flex: 1,
                border: '1px solid #ccc',
                borderRadius: '8px',
                overflow: 'hidden',
                backgroundColor: '#000',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <video
                    ref={videoRef}
                    src={getFileUrl(context.filePath)}
                    style={{
                        maxWidth: '100%',
                        maxHeight: '100%',
                        objectFit: 'contain'
                    }}
                    controls={false}
                    preload="metadata"
                />
            </div>

            <div style={{
                display: 'flex',
                justifyContent:'space-between',
                alignItems: 'center',
                fontSize: '0.9rem',
                color: '#666',
                padding: '8px 16px',
                backgroundColor: '#f5f5f5',
                borderRadius: '4px'
            }}>
                <span>Time: {(timeMs / 1000).toFixed(1)}s</span>
                <span>Status: {isPlaying ? 'Playing' : 'Paused'}</span>
            </div>
        </div>
    )
}