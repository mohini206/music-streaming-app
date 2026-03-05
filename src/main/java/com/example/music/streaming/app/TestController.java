package com.example.music.streaming.app;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TestController {

    @GetMapping("/")
    public String home() {
        return "Music Streaming App is running!";
    }

    @GetMapping("/test")
    public String test() {
        return "Test API working!";
    }
}
