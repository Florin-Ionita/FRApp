package com.mobylab.springbackend.controller;

import com.mobylab.springbackend.service.DashboardService;
import com.mobylab.springbackend.service.dto.DashboardResponseDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/dashboard")
public class DashboardController implements SecuredRestController {

    private static final Logger logger = LoggerFactory.getLogger(DashboardController.class);

    @Autowired
    private DashboardService dashboardService;

    @GetMapping("/stats")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER') or hasAuthority('USER') or hasAuthority('VIEWER')")
    public ResponseEntity<DashboardResponseDto> getStats() {
        logger.info("Request to get dashboard stats");
        return ResponseEntity.ok(dashboardService.getStats());
    }

    @GetMapping("/top-projects")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER') or hasAuthority('USER') or hasAuthority('VIEWER')")
    public ResponseEntity<List<DashboardResponseDto.TopProjectDto>> getTopProjects(@RequestParam(defaultValue = "5") int limit) {
        logger.info("Request to get top {} projects", limit);
        return ResponseEntity.ok(dashboardService.getTopProjects(limit));
    }

    @GetMapping("/top-companies")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER') or hasAuthority('USER') or hasAuthority('VIEWER')")
    public ResponseEntity<List<DashboardResponseDto.TopCompanyDto>> getTopCompanies(@RequestParam(defaultValue = "5") int limit) {
        logger.info("Request to get top {} companies", limit);
        return ResponseEntity.ok(dashboardService.getTopCompanies(limit));
    }

    @GetMapping("/monthly-donations")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER') or hasAuthority('USER') or hasAuthority('VIEWER')")
    public ResponseEntity<List<DashboardResponseDto.MonthlyDonationDto>> getMonthlyDonations() {
        logger.info("Request to get monthly donations");
        return ResponseEntity.ok(dashboardService.getMonthlyDonations());
    }
}
