package com.minlight.music.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "recently_played", uniqueConstraints = @UniqueConstraint(columnNames = { "user_id", "song_id" }))
@Getter
@Setter
@NoArgsConstructor
public class RecentlyPlayed {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "song_id", nullable = false)
    private Song song;
    @Column(nullable = false)
    private Integer playCount = 1;
    @Column(nullable = false)
    private LocalDateTime lastPlayedAt;

    @PrePersist
    protected void onCreate() {
        if (playCount == null)
            playCount = 1;
        if (lastPlayedAt == null)
            lastPlayedAt = LocalDateTime.now();
    }
}
