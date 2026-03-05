package com.example.music.streaming.app.controller;

import com.example.music.streaming.app.entity.Song;
import com.example.music.streaming.app.repository.LikedSongRepository;
import com.example.music.streaming.app.repository.SongRepository;
import com.example.music.streaming.app.service.SongService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.ResourceRegion;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.io.File;
import java.io.IOException;
import java.nio.file.*;
import java.util.List;

@RestController
@RequestMapping("/api/songs")
@CrossOrigin
public class SongController {

    private static final long CHUNK_SIZE = 1024 * 1024; // 1 MB
    private static final String UPLOAD_DIR = System.getProperty("user.dir") + "/uploaded-songs/";

    private final SongRepository songRepository;
    private final LikedSongRepository likedSongRepository;
    private final SongService songService;

    public SongController(SongRepository songRepository,
                          LikedSongRepository likedSongRepository,
                          SongService songService) {
        this.songRepository = songRepository;
        this.likedSongRepository = likedSongRepository;
        this.songService = songService;
    }

    // ================== GET ALL SONGS ==================
    @GetMapping
    public List<Song> getAllSongs() {
        return songRepository.findAll();
    }

    // ================== RECOMMENDATIONS ==================
    @GetMapping("/recommendations")
    public List<Song> getRecommendations() {
        return songRepository.findTop10ByOrderByIdDesc();
    }

    // ================== STREAM SONG ==================
    @GetMapping(value = "/{id}/stream", produces = "audio/mpeg")
    public ResponseEntity<ResourceRegion> streamSong(@PathVariable Long id,
                                                     HttpServletRequest request) throws IOException {
        Song song = songRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Song not found"));

        Path filePath = Paths.get(UPLOAD_DIR).resolve(song.getFilePath()).normalize();
        File file = filePath.toFile();
        Resource resource = new FileSystemResource(file);

        if (!resource.exists()) return ResponseEntity.notFound().build();

        long length = resource.contentLength();
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType(song.getContentType()));
        headers.set(HttpHeaders.ACCEPT_RANGES, "bytes");

        String range = request.getHeader(HttpHeaders.RANGE);
        if (range == null) {
            return ResponseEntity.ok()
                    .headers(headers)
                    .contentLength(length)
                    .body(new ResourceRegion(resource, 0, length));
        }

        HttpRange r = HttpRange.parseRanges(range).get(0);
        long start = r.getRangeStart(length);
        long end = r.getRangeEnd(length);
        long size = Math.min(CHUNK_SIZE, end - start + 1);

        return ResponseEntity.status(HttpStatus.PARTIAL_CONTENT)
                .headers(headers)
                .contentLength(size)
                .body(new ResourceRegion(resource, start, size));
    }

    // ================== DELETE SONG (ADMIN ONLY) ==================
    @DeleteMapping("/admin/songs/{id}")
    public ResponseEntity<?> deleteSong(@PathVariable Long id) {
        try {
            songService.delete(id);
            return ResponseEntity.ok("Deleted");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Delete failed: " + e.getMessage());
        }
    }
}