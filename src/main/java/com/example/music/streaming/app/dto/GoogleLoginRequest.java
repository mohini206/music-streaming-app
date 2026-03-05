package com.example.music.streaming.app.dto;

public class GoogleLoginRequest {
    private String email;
    private String name;

    public String getEmail() { return email; }
    public String getName() { return name; }

    public void setEmail(String email) { this.email = email; }
    public void setName(String name) { this.name = name; }
}