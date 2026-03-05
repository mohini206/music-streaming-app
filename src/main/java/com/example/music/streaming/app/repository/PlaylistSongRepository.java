package com.example.music.streaming.app.repository;

import com.example.music.streaming.app.entity.PlaylistSong;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PlaylistSongRepository extends JpaRepository<PlaylistSong, Long> {

    Optional<PlaylistSong> findByPlaylistIdAndSongId(Long playlistId, Long songId);

    // ✅ Corrected: delete all playlist entries by song ID
    void deleteAllBySong_Id(Long songId);
}