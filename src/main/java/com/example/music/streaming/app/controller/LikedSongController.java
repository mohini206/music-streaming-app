package com.example.music.streaming.app.controller;

import com.example.music.streaming.app.entity.Song;
import com.example.music.streaming.app.service.LikedSongService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/likes")
@CrossOrigin(origins = "http://localhost:5173")
public class LikedSongController {

    private final LikedSongService likedSongService;

    public LikedSongController(LikedSongService likedSongService) {
        this.likedSongService = likedSongService;
    }

    @PostMapping("/{songId}")
    public ResponseEntity<Void> likeSong(
            @PathVariable Long songId,
            Authentication auth
    ) {
        likedSongService.likeSong(auth.getName(), songId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{songId}")
    public ResponseEntity<Void> unlikeSong(
            @PathVariable Long songId,
            Authentication auth
    ) {
        likedSongService.unlikeSong(auth.getName(), songId);
        return ResponseEntity.ok().build();
    }

    // ✅ DIRECT SONG LIST
    @GetMapping
    public ResponseEntity<List<Song>> getLikedSongs(Authentication auth) {
        return ResponseEntity.ok(
                likedSongService.getLikedSongs(auth.getName())
        );
    }
}
