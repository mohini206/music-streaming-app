package com.example.music.streaming.app.repository;

import com.example.music.streaming.app.entity.LikedSong;
import com.example.music.streaming.app.entity.Song;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface LikedSongRepository extends JpaRepository<LikedSong, Long> {

    Optional<LikedSong> findByUserEmailAndSong_Id(String userEmail, Long songId);

    @Query("""
        SELECT DISTINCT l.song
        FROM LikedSong l
        WHERE l.userEmail = :email
    """)
    List<Song> findLikedSongs(@Param("email") String email);

    // ✅ Corrected: delete all likes by song ID
    void deleteAllBySong_Id(Long songId);
}