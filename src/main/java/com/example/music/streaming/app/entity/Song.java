package com.example.music.streaming.app.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "songs")
public class Song {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String artist;
    private String genre;

    @Column(name = "file_path")
    private String filePath;

    @Column(name = "content_type")
    private String contentType;

    // ===== New fields =====
    private String mood;       // e.g., Happy, Sad
    private Integer energy;    // e.g., 1-10

    // ===== GETTERS =====
    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getArtist() { return artist; }
    public String getGenre() { return genre; }
    public String getFilePath() { return filePath; }
    public String getContentType() { return contentType; }
    public String getMood() { return mood; }
    public Integer getEnergy() { return energy; }

    // ===== SETTERS =====
    public void setId(Long id) { this.id = id; }
    public void setTitle(String title) { this.title = title; }
    public void setArtist(String artist) { this.artist = artist; }
    public void setGenre(String genre) { this.genre = genre; }
    public void setFilePath(String filePath) { this.filePath = filePath; }
    public void setContentType(String contentType) { this.contentType = contentType; }
    public void setMood(String mood) { this.mood = mood; }
    public void setEnergy(Integer energy) { this.energy = energy; }
}