package com.mobylab.springbackend.service.dto;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.util.UUID;

public class DonationResponseDto {

    private UUID id;
    private UUID companyId;
    private String companyName;
    private UUID projectId;
    private String projectName;
    private BigDecimal amount;
    private LocalDate donationDate;
    private String notes;
    private Timestamp createdAt;

    public UUID getId() { return id; }
    public DonationResponseDto setId(UUID id) { this.id = id; return this; }

    public UUID getCompanyId() { return companyId; }
    public DonationResponseDto setCompanyId(UUID companyId) { this.companyId = companyId; return this; }

    public String getCompanyName() { return companyName; }
    public DonationResponseDto setCompanyName(String companyName) { this.companyName = companyName; return this; }

    public UUID getProjectId() { return projectId; }
    public DonationResponseDto setProjectId(UUID projectId) { this.projectId = projectId; return this; }

    public String getProjectName() { return projectName; }
    public DonationResponseDto setProjectName(String projectName) { this.projectName = projectName; return this; }

    public BigDecimal getAmount() { return amount; }
    public DonationResponseDto setAmount(BigDecimal amount) { this.amount = amount; return this; }

    public LocalDate getDonationDate() { return donationDate; }
    public DonationResponseDto setDonationDate(LocalDate donationDate) { this.donationDate = donationDate; return this; }

    public String getNotes() { return notes; }
    public DonationResponseDto setNotes(String notes) { this.notes = notes; return this; }

    public Timestamp getCreatedAt() { return createdAt; }
    public DonationResponseDto setCreatedAt(Timestamp createdAt) { this.createdAt = createdAt; return this; }
}
