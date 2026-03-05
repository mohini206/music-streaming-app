package com.example.music.streaming.app.service;

import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;

import java.io.*;

@Service
public class SongStreamingService {

    private static final String SONG_DIR = "songs/";

    public Resource getSongResource(Long songId) {
        File file = new File(SONG_DIR + songId + ".mp3");

        if (!file.exists()) {
            throw new RuntimeException("Song not found");
        }

        return new FileSystemResource(file);
    }

    public Resource getPartialResource(Resource resource, long start, long end)
            throws IOException {

        File file = resource.getFile();
        RandomAccessFile raf = new RandomAccessFile(file, "r");

        raf.seek(start);
        byte[] buffer = new byte[(int) (end - start + 1)];
        raf.readFully(buffer);
        raf.close();

        return new ByteArrayResourceWithFileName(buffer, file.getName());
    }

    // helper inner class
    static class ByteArrayResourceWithFileName
            extends org.springframework.core.io.ByteArrayResource {

        private final String filename;

        public ByteArrayResourceWithFileName(byte[] byteArray, String filename) {
            super(byteArray);
            this.filename = filename;
        }

        @Override
        public String getFilename() {
            return this.filename;
        }
    }
}
