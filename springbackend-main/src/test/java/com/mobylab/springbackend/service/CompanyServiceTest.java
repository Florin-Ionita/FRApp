package com.mobylab.springbackend.service;

import com.mobylab.springbackend.entity.Company;
import com.mobylab.springbackend.exception.ResourceNotFoundException;
import com.mobylab.springbackend.mapper.CompanyMapper;
import com.mobylab.springbackend.repository.CompanyRepository;
import com.mobylab.springbackend.repository.DonationRepository;
import com.mobylab.springbackend.repository.FeedbackRepository;
import com.mobylab.springbackend.service.dto.CompanyDto;
import com.mobylab.springbackend.service.dto.CompanyResponseDto;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CompanyServiceTest {

    @Mock
    private CompanyRepository companyRepository;
    @Mock
    private DonationRepository donationRepository;
    @Mock
    private FeedbackRepository feedbackRepository;
    @Mock
    private CompanyMapper companyMapper;

    @InjectMocks
    private CompanyService companyService;

    @Test
    void createCompany_shouldReturnResponseDto() {
        CompanyDto dto = new CompanyDto().setName("Test Corp").setIndustry("Tech");
        Company entity = new Company().setName("Test Corp").setIndustry("Tech");
        CompanyResponseDto responseDto = new CompanyResponseDto().setName("Test Corp").setIndustry("Tech");

        when(companyMapper.toEntity(dto)).thenReturn(entity);
        when(companyRepository.save(entity)).thenReturn(entity);
        when(companyMapper.toResponseDto(entity, BigDecimal.ZERO, null)).thenReturn(responseDto);

        CompanyResponseDto result = companyService.createCompany(dto);

        assertNotNull(result);
        assertEquals("Test Corp", result.getName());
        verify(companyRepository).save(entity);
    }

    @Test
    void getCompanyById_shouldThrowWhenNotFound() {
        UUID id = UUID.randomUUID();
        when(companyRepository.findById(id)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> companyService.getCompanyById(id));
    }

    @Test
    void deleteCompany_shouldDeleteWhenExists() {
        UUID id = UUID.randomUUID();
        when(companyRepository.existsById(id)).thenReturn(true);

        companyService.deleteCompany(id);

        verify(companyRepository).deleteById(id);
    }

    @Test
    void deleteCompany_shouldThrowWhenNotExists() {
        UUID id = UUID.randomUUID();
        when(companyRepository.existsById(id)).thenReturn(false);

        assertThrows(ResourceNotFoundException.class, () -> companyService.deleteCompany(id));
    }
}
