package com.mobylab.springbackend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "donations", schema = "project")
public class Donation {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id")
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @Column(name = "amount", nullable = false, precision = 15, scale = 2)
    private BigDecimal amount;

    @Column(name = "donation_date", nullable = false)
    private LocalDate donationDate;

    @Column(name = "notes")
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Timestamp createdAt;

    public UUID getId() {
        return id;
    }

    public Donation setId(UUID id) {
        this.id = id;
        return this;
    }

    public Company getCompany() {
        return company;
    }

    public Donation setCompany(Company company) {
        this.company = company;
        return this;
    }

    public Project getProject() {
        return project;
    }

    public Donation setProject(Project project) {
        this.project = project;
        return this;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public Donation setAmount(BigDecimal amount) {
        this.amount = amount;
        return this;
    }

    public LocalDate getDonationDate() {
        return donationDate;
    }

    public Donation setDonationDate(LocalDate donationDate) {
        this.donationDate = donationDate;
        return this;
    }

    public String getNotes() {
        return notes;
    }

    public Donation setNotes(String notes) {
        this.notes = notes;
        return this;
    }

    public Timestamp getCreatedAt() {
        return createdAt;
    }

    public Donation setCreatedAt(Timestamp createdAt) {
        this.createdAt = createdAt;
        return this;
    }
}
