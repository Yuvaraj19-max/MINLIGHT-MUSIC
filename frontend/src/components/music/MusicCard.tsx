
import './MusicCard.css';

interface MusicCardProps {
  title: string;
  artist: string;
  image: string;
  onPlay: () => void;
  isLiked: boolean;
  onToggleLike: () => void;
  onAddToPlaylist: () => void;
}

function MusicCard({
  title,
  artist,
  image,
  onPlay,
  isLiked,
  onToggleLike,
  onAddToPlaylist
}: MusicCardProps) {
  return (
<div
  className="music-card"
  onClick={onPlay}
  style={{ cursor: "pointer" }}
>

      <div className="music-card-artwork">

        <img
          src={image}
          alt={title}
          className="music-card-image"
        />

        <button
          className="music-play-button"
          onClick={(event) => {
  event.stopPropagation();
  onPlay();
}}
          aria-label={`Play ${title}`}
          type="button"
        >
          ▶
        </button>

        <button
          className={`music-like-button ${isLiked ? 'liked' : ''}`}
          onClick={(event) => {
            event.stopPropagation();
            onToggleLike();
          }}
          aria-label={isLiked ? `Unlike ${title}` : `Like ${title}`}
          type="button"
        >
          {isLiked ? '❤️' : '🤍'}
        </button>

        <button
          className="music-add-button"
          onClick={(event) => {
            event.stopPropagation();
            onAddToPlaylist();
          }}
          aria-label={`Add ${title} to playlist`}
          type="button"
        >
          +
        </button>

      </div>

      <div className="music-card-info">
        <h3>{title}</h3>
        <p>{artist}</p>
      </div>

    </div>
  );
}

export default MusicCard;
