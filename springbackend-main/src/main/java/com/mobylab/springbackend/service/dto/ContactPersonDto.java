package com.mobylab.springbackend.service.dto;

import jakarta.validation.constraints.NotBlank;

public class ContactPersonDto {

    @NotBlank(message = "First name is required")
    private String firstName;
    @NotBlank(message = "Last name is required")
    private String lastName;
    private String email;
    private String phone;
    private String position;

    public String getFirstName() { return firstName; }
    public ContactPersonDto setFirstName(String firstName) { this.firstName = firstName; return this; }

    public String getLastName() { return lastName; }
    public ContactPersonDto setLastName(String lastName) { this.lastName = lastName; return this; }

    public String getEmail() { return email; }
    public ContactPersonDto setEmail(String email) { this.email = email; return this; }

    public String getPhone() { return phone; }
    public ContactPersonDto setPhone(String phone) { this.phone = phone; return this; }

    public String getPosition() { return position; }
    public ContactPersonDto setPosition(String position) { this.position = position; return this; }
}
