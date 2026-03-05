package com.example.music.streaming.app.controller;

import com.example.music.streaming.app.service.SongService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final SongService songService;

    public AdminController(SongService songService) {
        this.songService = songService;
    }

    // 👑 ADMIN ONLY: delete song
    @DeleteMapping("/songs/{id}")
    public void deleteSong(@PathVariable Long id) {
        songService.delete(id);
    }
}
