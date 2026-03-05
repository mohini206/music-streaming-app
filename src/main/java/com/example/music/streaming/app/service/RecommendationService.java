package com.example.music.streaming.app.service;

import com.example.music.streaming.app.entity.Song;
import com.example.music.streaming.app.repository.LikedSongRepository;
import com.example.music.streaming.app.repository.SongRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RecommendationService {

    private final LikedSongRepository likedSongRepository;
    private final SongRepository songRepository;

    public RecommendationService(
            LikedSongRepository likedSongRepository,
            SongRepository songRepository
    ) {
        this.likedSongRepository = likedSongRepository;
        this.songRepository = songRepository;
    }

    /**
     * 🎧 Industry-style recommendation
     * Flow:
     * 1. User ke liked songs nikalo
     * 2. Artist + Genre preference lo
     * 3. Similar songs recommend karo
     * 4. Already liked songs exclude karo
     * 5. Cold-start fallback handle karo
     */
    public List<Song> getRecommendations(String userEmail) {

        // 1️⃣ User ke liked songs
        List<Song> likedSongs =
                likedSongRepository.findLikedSongs(userEmail);

        // 🧊 Cold start: agar user ne kuch like hi nahi kiya
        if (likedSongs.isEmpty()) {
            return songRepository.findTop10ByOrderByIdDesc();
        }

        // 2️⃣ Artist & Genre preference (first liked song = strongest signal)
        String artist = likedSongs.get(0).getArtist();
        String genre = likedSongs.get(0).getGenre();

        // 🛡️ SAFETY FIX (NULL protection)
        if (artist == null) artist = "";
        if (genre == null) genre = "";

        // 3️⃣ Already liked song IDs (exclude karne ke liye)
        List<Long> likedSongIds =
                likedSongs.stream()
                        .map(Song::getId)
                        .toList();

        // 4️⃣ Recommend similar songs (artist OR genre match)
        List<Song> recommendations =
                songRepository.findRecommendedSongs(
                        artist,
                        genre,
                        likedSongIds
                );

        // 🛟 Safety fallback: agar match na mile
        if (recommendations.isEmpty()) {
            return songRepository.findTop10ByOrderByIdDesc();
        }

        return recommendations;
    }
}
