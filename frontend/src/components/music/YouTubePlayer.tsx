
import "./YouTubePlayer.css";

interface YouTubePlayerProps {
  videoId: string;
  title: string;
  onClose: () => void;
}

function YouTubePlayer({
  videoId,
  title,
  onClose,
}: YouTubePlayerProps) {
  return (
    <div className="youtube-player-container">
      <div className="youtube-player-header">
        <h3>{title}</h3>

        <button
          onClick={onClose}
          aria-label="Close YouTube player"
        >
          ✕
        </button>
      </div>

      <div className="youtube-video-wrapper">
        <iframe
          src={`https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=1`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      </div>
    </div>
  );
}

export default YouTubePlayer;
