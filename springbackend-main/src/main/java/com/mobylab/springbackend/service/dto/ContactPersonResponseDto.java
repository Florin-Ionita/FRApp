package com.mobylab.springbackend.service.dto;

import java.util.UUID;

public class ContactPersonResponseDto {

    private UUID id;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String position;
    private UUID companyId;
    private String companyName;

    public UUID getId() { return id; }
    public ContactPersonResponseDto setId(UUID id) { this.id = id; return this; }

    public String getFirstName() { return firstName; }
    public ContactPersonResponseDto setFirstName(String firstName) { this.firstName = firstName; return this; }

    public String getLastName() { return lastName; }
    public ContactPersonResponseDto setLastName(String lastName) { this.lastName = lastName; return this; }

    public String getEmail() { return email; }
    public ContactPersonResponseDto setEmail(String email) { this.email = email; return this; }

    public String getPhone() { return phone; }
    public ContactPersonResponseDto setPhone(String phone) { this.phone = phone; return this; }

    public String getPosition() { return position; }
    public ContactPersonResponseDto setPosition(String position) { this.position = position; return this; }

    public UUID getCompanyId() { return companyId; }
    public ContactPersonResponseDto setCompanyId(UUID companyId) { this.companyId = companyId; return this; }

    public String getCompanyName() { return companyName; }
    public ContactPersonResponseDto setCompanyName(String companyName) { this.companyName = companyName; return this; }
}
