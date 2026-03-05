package com.example.music.streaming.app.dto;

public class SongDto {

    private Long id;
    private String title;
    private String artist;

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getArtist() { return artist; }

    public void setId(Long id) { this.id = id; }
    public void setTitle(String title) { this.title = title; }
    public void setArtist(String artist) { this.artist = artist; }
}
