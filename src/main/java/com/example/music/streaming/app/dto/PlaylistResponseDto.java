package com.example.music.streaming.app.dto;

import java.util.List;

public class PlaylistResponseDto {

    private Long id;
    private String name;
    private String createdBy;
    private List<SongDto> songs;

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getCreatedBy() { return createdBy; }
    public List<SongDto> getSongs() { return songs; }

    public void setId(Long id) { this.id = id; }
    public void setName(String name) { this.name = name; }
    public void setCreatedBy(String createdBy) { this.createdBy = createdBy; }
    public void setSongs(List<SongDto> songs) { this.songs = songs; }
}
