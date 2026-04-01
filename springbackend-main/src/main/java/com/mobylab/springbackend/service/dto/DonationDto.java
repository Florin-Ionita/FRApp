package com.mobylab.springbackend.service.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public class DonationDto {

    @NotNull(message = "Company ID is required")
    private UUID companyId;
    @NotNull(message = "Project ID is required")
    private UUID projectId;
    @NotNull(message = "Amount is required")
    @Positive(message = "Amount must be positive")
    private BigDecimal amount;
    @NotNull(message = "Donation date is required")
    private LocalDate donationDate;
    private String notes;

    public UUID getCompanyId() { return companyId; }
    public DonationDto setCompanyId(UUID companyId) { this.companyId = companyId; return this; }

    public UUID getProjectId() { return projectId; }
    public DonationDto setProjectId(UUID projectId) { this.projectId = projectId; return this; }

    public BigDecimal getAmount() { return amount; }
    public DonationDto setAmount(BigDecimal amount) { this.amount = amount; return this; }

    public LocalDate getDonationDate() { return donationDate; }
    public DonationDto setDonationDate(LocalDate donationDate) { this.donationDate = donationDate; return this; }

    public String getNotes() { return notes; }
    public DonationDto setNotes(String notes) { this.notes = notes; return this; }
}
