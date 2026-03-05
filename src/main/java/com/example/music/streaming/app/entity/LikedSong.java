package com.example.music.streaming.app.entity;

import jakarta.persistence.*;

@Entity
@Table(
        name = "liked_songs",
        uniqueConstraints = @UniqueConstraint(columnNames = {"user_email", "song_id"})
)
public class LikedSong {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_email", nullable = false)
    private String userEmail;

    // ✅ FIX: EAGER fetch
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "song_id", nullable = false)
    private Song song;

    // ===== GETTERS & SETTERS =====

    public Long getId() {
        return id;
    }

    public String getUserEmail() {
        return userEmail;
    }

    public Song getSong() {
        return song;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }

    public void setSong(Song song) {
        this.song = song;
    }
}
