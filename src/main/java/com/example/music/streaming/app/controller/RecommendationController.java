package com.example.music.streaming.app.controller;

import com.example.music.streaming.app.entity.Song;
import com.example.music.streaming.app.service.RecommendationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recommendations")
@CrossOrigin(origins = "http://localhost:5173")
public class RecommendationController {

    private final RecommendationService recommendationService;

    public RecommendationController(RecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }

    /**
     * 🎧 Get recommended songs for logged-in user
     * Logic:
     *  - Based on liked songs
     *  - Same genre / artist
     *  - Excludes already liked songs
     */
    @GetMapping
    public ResponseEntity<List<Song>> getRecommendations(Authentication auth) {

        String userEmail = auth.getName(); // from JWT

        List<Song> recommendations =
                recommendationService.getRecommendations(userEmail);

        return ResponseEntity.ok(recommendations);
    }
}
