package com.mobylab.springbackend.controller;

import com.mobylab.springbackend.service.CompanyService;
import com.mobylab.springbackend.service.dto.CompanyDto;
import com.mobylab.springbackend.service.dto.CompanyResponseDto;
import com.mobylab.springbackend.service.dto.PageResponseDto;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/companies")
public class CompanyController implements SecuredRestController {

    private static final Logger logger = LoggerFactory.getLogger(CompanyController.class);

    @Autowired
    private CompanyService companyService;

    @GetMapping
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER') or hasAuthority('USER') or hasAuthority('VIEWER')")
    public ResponseEntity<PageResponseDto<CompanyResponseDto>> getCompanies(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String search) {
        logger.info("Request to get companies, page={}, pageSize={}, search={}", page, pageSize, search);
        return ResponseEntity.ok(companyService.getCompanies(page, pageSize, search));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER') or hasAuthority('USER') or hasAuthority('VIEWER')")
    public ResponseEntity<CompanyResponseDto> getCompanyById(@PathVariable UUID id) {
        logger.info("Request to get company with id {}", id);
        return ResponseEntity.ok(companyService.getCompanyById(id));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER')")
    public ResponseEntity<CompanyResponseDto> createCompany(@Valid @RequestBody CompanyDto companyDto) {
        logger.info("Request to create company {}", companyDto.getName());
        return new ResponseEntity<>(companyService.createCompany(companyDto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER')")
    public ResponseEntity<CompanyResponseDto> updateCompany(@PathVariable UUID id, @Valid @RequestBody CompanyDto companyDto) {
        logger.info("Request to update company with id {}", id);
        return ResponseEntity.ok(companyService.updateCompany(id, companyDto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER')")
    public ResponseEntity<Void> deleteCompany(@PathVariable UUID id) {
        logger.info("Request to delete company with id {}", id);
        companyService.deleteCompany(id);
        return ResponseEntity.noContent().build();
    }
}
