package com.example.music.streaming.app.controller;

import com.example.music.streaming.app.dto.PlaylistResponseDto;
import com.example.music.streaming.app.entity.Playlist;
import com.example.music.streaming.app.service.PlaylistService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/playlists")
@CrossOrigin(origins = "http://localhost:5173") // Vite React
public class PlaylistController {

    private final PlaylistService playlistService;

    public PlaylistController(PlaylistService playlistService) {
        this.playlistService = playlistService;
    }

    // ===============================
    // ✅ GET ALL PLAYLISTS (with songs)
    // ===============================
    @GetMapping
    public ResponseEntity<List<PlaylistResponseDto>> getUserPlaylists(
            Authentication authentication
    ) {
        String email = authentication.getName();
        List<PlaylistResponseDto> playlists =
                playlistService.getPlaylistsByUser(email);

        return ResponseEntity.ok(playlists);
    }

    // ===============================
    // ✅ CREATE PLAYLIST
    // ===============================
    @PostMapping
    public ResponseEntity<Playlist> createPlaylist(
            @RequestBody Playlist playlist,
            Authentication authentication
    ) {
        playlist.setCreatedBy(authentication.getName());
        Playlist saved = playlistService.createPlaylist(playlist);
        return ResponseEntity.ok(saved);
    }

    // ===============================
    // ✅ ADD SONG TO PLAYLIST
    // ===============================
    @PostMapping("/{playlistId}/songs/{songId}")
    public ResponseEntity<String> addSongToPlaylist(
            @PathVariable Long playlistId,
            @PathVariable Long songId
    ) {
        playlistService.addSongToPlaylist(playlistId, songId);
        return ResponseEntity.ok("Song added to playlist");
    }

    // ===============================
    // ✅ REMOVE SONG FROM PLAYLIST
    // ===============================
    @DeleteMapping("/{playlistId}/songs/{songId}")
    public ResponseEntity<String> removeSongFromPlaylist(
            @PathVariable Long playlistId,
            @PathVariable Long songId
    ) {
        playlistService.removeSongFromPlaylist(playlistId, songId);
        return ResponseEntity.ok("Song removed from playlist");
    }
}
