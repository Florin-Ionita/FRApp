package com.mobylab.springbackend.service.dto;

public class UserCreateDto {

    private String name;
    private String email;
    private String password;
    private String role;

    public String getName() { return name; }
    public UserCreateDto setName(String name) { this.name = name; return this; }

    public String getEmail() { return email; }
    public UserCreateDto setEmail(String email) { this.email = email; return this; }

    public String getPassword() { return password; }
    public UserCreateDto setPassword(String password) { this.password = password; return this; }

    public String getRole() { return role; }
    public UserCreateDto setRole(String role) { this.role = role; return this; }
}
