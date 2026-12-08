import React, { useEffect, useRef, useState } from 'react';

function getYouTubeId(value) {
  try {
    const url = new URL(value);
    if (url.hostname.includes('youtube.com')) return url.searchParams.get('v') || url.pathname.split('/').pop();
    if (url.hostname === 'youtu.be') return url.pathname.slice(1);
  } catch {
    return '';
  }
  return '';
}

export default function DestinationVideo({ item }) {
  const frameRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);
  const youtubeId = getYouTubeId(item.url);
  const poster = item.fallbackUrl || item.image;

  useEffect(() => {
    if (!frameRef.current || !('IntersectionObserver' in window)) {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: '240px' });
    observer.observe(frameRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="wi-video-frame" ref={frameRef}>
      {failed && poster ? <img className="wi-video-fallback" src={poster} alt={item.title} /> : null}
      {!failed && visible && youtubeId ? (
        <iframe
          title={item.title}
          src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&mute=1&loop=1&playlist=${youtubeId}&rel=0&modestbranding=1`}
          loading="lazy"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      ) : null}
      {!failed && visible && !youtubeId && item.url ? (
        <video
          src={item.url}
          poster={poster}
          muted
          autoPlay
          loop
          playsInline
          preload="none"
          onError={() => setFailed(true)}
          aria-label={item.title}
        />
      ) : null}
      {!visible && poster ? <img className="wi-video-fallback" src={poster} alt="" aria-hidden="true" /> : null}
    </div>
  );
}
