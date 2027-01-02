import "./MusicCard.css";

interface MusicCardProps {
  title: string;
  artist: string;
  image: string;
  onPlay: () => void;
  isLiked: boolean;
  onToggleLike: () => void;
  onAddToPlaylist: () => void;
  recommendationReason?: string;
}

function MusicCard({
  title,
  artist,
  image,
  onPlay,
  isLiked,
  onToggleLike,
  onAddToPlaylist,
  recommendationReason,
}: MusicCardProps) {
  return (
    <article className="music-card">
      <div
        className="music-card-artwork"
        onClick={onPlay}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onPlay();
          }
        }}
        aria-label={`Play ${title}`}
      >
        <img
          src={image}
          alt={`${title} album artwork`}
          className="music-card-image"
          loading="lazy"
        />

        <div className="music-card-image-overlay" />

        <button
          className="music-play-button"
          onClick={(event) => {
            event.stopPropagation();
            onPlay();
          }}
          aria-label={`Play ${title}`}
          type="button"
        >
          <span>▶</span>
        </button>

        <button
          className={`music-like-button ${isLiked ? "liked" : ""}`}
          onClick={(event) => {
            event.stopPropagation();
            onToggleLike();
          }}
          aria-label={isLiked ? `Unlike ${title}` : `Like ${title}`}
          type="button"
        >
          {isLiked ? "♥" : "♡"}
        </button>
      </div>

      <div className="music-card-info">
        {recommendationReason && (
          <span className="music-card-recommendation-reason">{recommendationReason}</span>
        )}
        <h3 title={title}>{title}</h3>
        <p title={artist}>{artist}</p>

        <button
          className="music-add-button"
          onClick={onAddToPlaylist}
          type="button"
        >
          <span>＋</span>
          Add to playlist
        </button>
      </div>
    </article>
  );
}

export default MusicCard;
