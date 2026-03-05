package com.example.music.streaming.app.service;

import com.example.music.streaming.app.entity.Song;
import com.example.music.streaming.app.repository.LikedSongRepository;
import com.example.music.streaming.app.repository.PlaylistSongRepository;
import com.example.music.streaming.app.repository.SongRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@Service
public class SongService {

    private final SongRepository songRepository;
    private final LikedSongRepository likedSongRepository;
    private final PlaylistSongRepository playlistSongRepository;

    public SongService(SongRepository songRepository,
                       LikedSongRepository likedSongRepository,
                       PlaylistSongRepository playlistSongRepository) {
        this.songRepository = songRepository;
        this.likedSongRepository = likedSongRepository;
        this.playlistSongRepository = playlistSongRepository;
    }

    // =====================
    // 🎵 GET SONG FILE
    // =====================
    public File getSongFile(Long songId) {
        Song song = songRepository.findById(songId)
                .orElseThrow(() -> new RuntimeException("Song not found"));
        // ✅ Use full path for file
        return new File(System.getProperty("user.dir") + "/uploaded-songs/" + song.getFilePath());
    }

    // =====================
    // 👑 DELETE SONG (ADMIN)
    // =====================
    @Transactional
    public void delete(Long id) {
        Song song = songRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Song not found"));

        // 1️⃣ Delete references from liked_songs
        likedSongRepository.deleteAllBySong_Id(id);

        // 2️⃣ Delete references from playlist_songs
        playlistSongRepository.deleteAllBySong_Id(id);

        // 3️⃣ Delete file from disk
        try {
            Path filePath = Paths.get(System.getProperty("user.dir") + "/uploaded-songs/" + song.getFilePath());
            Files.deleteIfExists(filePath);
        } catch (Exception e) {
            e.printStackTrace();
        }

        // 4️⃣ Delete song from DB
        songRepository.deleteById(id);
    }
}