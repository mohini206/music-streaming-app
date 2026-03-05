package com.example.music.streaming.app.service;

import com.example.music.streaming.app.dto.PlaylistResponseDto;
import com.example.music.streaming.app.dto.SongDto;
import com.example.music.streaming.app.entity.Playlist;
import com.example.music.streaming.app.entity.PlaylistSong;
import com.example.music.streaming.app.entity.Song;
import com.example.music.streaming.app.repository.PlaylistRepository;
import com.example.music.streaming.app.repository.PlaylistSongRepository;
import com.example.music.streaming.app.repository.SongRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class PlaylistService {

    private final PlaylistRepository playlistRepository;
    private final SongRepository songRepository;
    private final PlaylistSongRepository playlistSongRepository;

    public PlaylistService(
            PlaylistRepository playlistRepository,
            SongRepository songRepository,
            PlaylistSongRepository playlistSongRepository
    ) {
        this.playlistRepository = playlistRepository;
        this.songRepository = songRepository;
        this.playlistSongRepository = playlistSongRepository;
    }

    // =========================
    // ✅ GET USER PLAYLISTS (DTO)
    // =========================
    public List<PlaylistResponseDto> getPlaylistsByUser(String email) {

        return playlistRepository.findAll()
                .stream()
                .filter(p -> email.equals(p.getCreatedBy()))
                .map(this::mapToDto)
                .toList();
    }

    // =========================
    // ✅ CREATE PLAYLIST
    // =========================
    public Playlist createPlaylist(Playlist playlist) {
        return playlistRepository.save(playlist);
    }

    // =========================
    // ✅ ADD SONG
    // =========================
    public void addSongToPlaylist(Long playlistId, Long songId) {

        Playlist playlist = playlistRepository.findById(playlistId)
                .orElseThrow(() -> new RuntimeException("Playlist not found"));

        Song song = songRepository.findById(songId)
                .orElseThrow(() -> new RuntimeException("Song not found"));

        if (playlistSongRepository
                .findByPlaylistIdAndSongId(playlistId, songId)
                .isPresent()) {
            throw new RuntimeException("Song already exists");
        }

        PlaylistSong ps = new PlaylistSong();
        ps.setPlaylist(playlist);
        ps.setSong(song);

        playlistSongRepository.save(ps);
    }

    // =========================
    // ✅ REMOVE SONG
    // =========================
    public void removeSongFromPlaylist(Long playlistId, Long songId) {

        PlaylistSong ps = playlistSongRepository
                .findByPlaylistIdAndSongId(playlistId, songId)
                .orElseThrow(() -> new RuntimeException("Song not in playlist"));

        playlistSongRepository.delete(ps);
    }

    // =========================
    // 🔄 ENTITY → DTO MAPPER
    // =========================
    private PlaylistResponseDto mapToDto(Playlist playlist) {

        PlaylistResponseDto dto = new PlaylistResponseDto();
        dto.setId(playlist.getId());
        dto.setName(playlist.getName());
        dto.setCreatedBy(playlist.getCreatedBy());

        List<SongDto> songs = playlist.getPlaylistSongs()
                .stream()
                .map(ps -> {
                    Song s = ps.getSong();
                    SongDto sd = new SongDto();
                    sd.setId(s.getId());
                    sd.setTitle(s.getTitle());
                    sd.setArtist(s.getArtist());
                    return sd;
                })
                .toList();

        dto.setSongs(songs);
        return dto;
    }
}
