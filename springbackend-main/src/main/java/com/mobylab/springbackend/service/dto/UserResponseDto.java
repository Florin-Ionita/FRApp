package com.mobylab.springbackend.service.dto;

import java.util.UUID;

public class UserResponseDto {

    private UUID id;
    private String name;
    private String email;
    private String role;

    public UUID getId() { return id; }
    public UserResponseDto setId(UUID id) { this.id = id; return this; }

    public String getName() { return name; }
    public UserResponseDto setName(String name) { this.name = name; return this; }

    public String getEmail() { return email; }
    public UserResponseDto setEmail(String email) { this.email = email; return this; }

    public String getRole() { return role; }
    public UserResponseDto setRole(String role) { this.role = role; return this; }
}
