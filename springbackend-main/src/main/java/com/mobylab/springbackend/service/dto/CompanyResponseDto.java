package com.mobylab.springbackend.service.dto;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.util.UUID;

public class CompanyResponseDto {

    private UUID id;
    private String name;
    private String industry;
    private String address;
    private String phone;
    private String website;
    private BigDecimal totalDonated;
    private Double averageRating;
    private Integer contactCount;
    private Timestamp createdAt;

    public UUID getId() { return id; }
    public CompanyResponseDto setId(UUID id) { this.id = id; return this; }

    public String getName() { return name; }
    public CompanyResponseDto setName(String name) { this.name = name; return this; }

    public String getIndustry() { return industry; }
    public CompanyResponseDto setIndustry(String industry) { this.industry = industry; return this; }

    public String getAddress() { return address; }
    public CompanyResponseDto setAddress(String address) { this.address = address; return this; }

    public String getPhone() { return phone; }
    public CompanyResponseDto setPhone(String phone) { this.phone = phone; return this; }

    public String getWebsite() { return website; }
    public CompanyResponseDto setWebsite(String website) { this.website = website; return this; }

    public BigDecimal getTotalDonated() { return totalDonated; }
    public CompanyResponseDto setTotalDonated(BigDecimal totalDonated) { this.totalDonated = totalDonated; return this; }

    public Double getAverageRating() { return averageRating; }
    public CompanyResponseDto setAverageRating(Double averageRating) { this.averageRating = averageRating; return this; }

    public Integer getContactCount() { return contactCount; }
    public CompanyResponseDto setContactCount(Integer contactCount) { this.contactCount = contactCount; return this; }

    public Timestamp getCreatedAt() { return createdAt; }
    public CompanyResponseDto setCreatedAt(Timestamp createdAt) { this.createdAt = createdAt; return this; }
}
