package com.mobylab.springbackend.mapper;

import com.mobylab.springbackend.entity.Company;
import com.mobylab.springbackend.service.dto.CompanyDto;
import com.mobylab.springbackend.service.dto.CompanyResponseDto;
import com.mobylab.springbackend.service.dto.ContactPersonResponseDto;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Component
public class CompanyMapper {

    public CompanyResponseDto toResponseDto(Company company, BigDecimal totalDonated, Double averageRating) {
        return new CompanyResponseDto()
                .setId(company.getId())
                .setName(company.getName())
                .setIndustry(company.getIndustry())
                .setAddress(company.getAddress())
                .setPhone(company.getPhone())
                .setWebsite(company.getWebsite())
                .setTotalDonated(totalDonated != null ? totalDonated : BigDecimal.ZERO)
                .setAverageRating(averageRating)
                .setContactCount(company.getContactPersons() != null ? company.getContactPersons().size() : 0)
                .setCreatedAt(company.getCreatedAt());
    }

    public Company toEntity(CompanyDto dto) {
        return new Company()
                .setName(dto.getName())
                .setIndustry(dto.getIndustry())
                .setAddress(dto.getAddress())
                .setPhone(dto.getPhone())
                .setWebsite(dto.getWebsite())
                .setCreatedAt(Timestamp.from(Instant.now()));
    }

    public void updateEntity(Company company, CompanyDto dto) {
        company.setName(dto.getName())
               .setIndustry(dto.getIndustry())
               .setAddress(dto.getAddress())
               .setPhone(dto.getPhone())
               .setWebsite(dto.getWebsite());
    }
}
