package com.example.music.streaming.app.repository;

import com.example.music.streaming.app.entity.Song;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface SongRepository extends JpaRepository<Song, Long> {

    // 🔹 Fallback songs
    List<Song> findTop10ByOrderByIdDesc();

    // 🔹 Recommendation logic
    @Query("""
        SELECT s
        FROM Song s
        WHERE (s.artist = :artist OR s.genre = :genre)
          AND s.id NOT IN :likedIds
    """)
    List<Song> findRecommendedSongs(
            @Param("artist") String artist,
            @Param("genre") String genre,
            @Param("likedIds") List<Long> likedIds
    );
}
