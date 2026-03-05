package com.example.music.streaming.app.controller;

import com.example.music.streaming.app.entity.Song;
import com.example.music.streaming.app.repository.SongRepository;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;

@RestController
@RequestMapping("/api/admin/songs")
@PreAuthorize("hasRole('ADMIN')")
public class AdminSongController {

    private final SongRepository songRepository;
    private static final String UPLOAD_DIR = System.getProperty("user.dir") + "/uploaded-songs/";

    public AdminSongController(SongRepository songRepository) {
        this.songRepository = songRepository;
    }

    @PostMapping("/upload")
    public Song uploadSong(
            @RequestParam String title,
            @RequestParam String artist,
            @RequestParam(required = false) String genre,
            @RequestParam(required = false) String mood,
            @RequestParam(required = false, defaultValue = "5") Integer energy,
            @RequestParam MultipartFile file
    ) throws IOException {

        // Ensure upload folder exists
        Path dir = Paths.get(UPLOAD_DIR);
        if (!Files.exists(dir)) Files.createDirectories(dir);

        // Generate safe filename
        String originalFileName = file.getOriginalFilename().replace(" ", "_");
        String fileName = System.currentTimeMillis() + "_" + originalFileName;
        Path filePath = dir.resolve(fileName);

        // Save file to disk
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        // Save song record in DB
        Song song = new Song();
        song.setTitle(title);
        song.setArtist(artist);
        song.setGenre(genre);
        song.setMood(mood);
        song.setEnergy(energy);
        song.setFilePath(fileName);
        song.setContentType(file.getContentType());

        return songRepository.save(song);
    }
}