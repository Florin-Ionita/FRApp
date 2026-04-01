package com.mobylab.springbackend.mapper;

import com.mobylab.springbackend.entity.Company;
import com.mobylab.springbackend.entity.Donation;
import com.mobylab.springbackend.entity.Project;
import com.mobylab.springbackend.service.dto.DonationDto;
import com.mobylab.springbackend.service.dto.DonationResponseDto;
import org.springframework.stereotype.Component;

import java.sql.Timestamp;
import java.time.Instant;

@Component
public class DonationMapper {

    public DonationResponseDto toResponseDto(Donation donation) {
        return new DonationResponseDto()
                .setId(donation.getId())
                .setCompanyId(donation.getCompany().getId())
                .setCompanyName(donation.getCompany().getName())
                .setProjectId(donation.getProject().getId())
                .setProjectName(donation.getProject().getName())
                .setAmount(donation.getAmount())
                .setDonationDate(donation.getDonationDate())
                .setNotes(donation.getNotes())
                .setCreatedAt(donation.getCreatedAt());
    }

    public Donation toEntity(DonationDto dto, Company company, Project project) {
        return new Donation()
                .setCompany(company)
                .setProject(project)
                .setAmount(dto.getAmount())
                .setDonationDate(dto.getDonationDate())
                .setNotes(dto.getNotes())
                .setCreatedAt(Timestamp.from(Instant.now()));
    }
}
