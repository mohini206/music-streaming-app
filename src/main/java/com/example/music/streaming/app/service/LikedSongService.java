package com.example.music.streaming.app.service;

import com.example.music.streaming.app.entity.LikedSong;
import com.example.music.streaming.app.entity.Song;
import com.example.music.streaming.app.repository.LikedSongRepository;
import com.example.music.streaming.app.repository.SongRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class LikedSongService {

    private final LikedSongRepository likedSongRepository;
    private final SongRepository songRepository;

    public LikedSongService(
            LikedSongRepository likedSongRepository,
            SongRepository songRepository
    ) {
        this.likedSongRepository = likedSongRepository;
        this.songRepository = songRepository;
    }

    public void likeSong(String email, Long songId) {

        // ✅ prevent duplicate like
        if (likedSongRepository
                .findByUserEmailAndSong_Id(email, songId)
                .isPresent()) {
            return;
        }

        Song song = songRepository.findById(songId)
                .orElseThrow(() -> new RuntimeException("Song not found"));

        LikedSong likedSong = new LikedSong();
        likedSong.setUserEmail(email);
        likedSong.setSong(song);

        likedSongRepository.save(likedSong);
    }

    public void unlikeSong(String email, Long songId) {
        likedSongRepository
                .findByUserEmailAndSong_Id(email, songId)
                .ifPresent(likedSongRepository::delete);
    }

    // ✅ RETURN SONG LIST
    public List<Song> getLikedSongs(String email) {
        return likedSongRepository.findLikedSongs(email);
    }
}
