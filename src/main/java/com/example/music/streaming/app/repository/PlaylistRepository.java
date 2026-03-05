package com.example.music.streaming.app.repository;

import com.example.music.streaming.app.entity.Playlist;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PlaylistRepository extends JpaRepository<Playlist, Long> {
    List<Playlist> findByCreatedBy(String createdBy);
}
