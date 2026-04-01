package com.mobylab.springbackend.service.dto;

import jakarta.validation.constraints.NotBlank;

public class CompanyDto {

    @NotBlank(message = "Company name is required")
    private String name;
    private String industry;
    private String address;
    private String phone;
    private String website;

    public String getName() { return name; }
    public CompanyDto setName(String name) { this.name = name; return this; }

    public String getIndustry() { return industry; }
    public CompanyDto setIndustry(String industry) { this.industry = industry; return this; }

    public String getAddress() { return address; }
    public CompanyDto setAddress(String address) { this.address = address; return this; }

    public String getPhone() { return phone; }
    public CompanyDto setPhone(String phone) { this.phone = phone; return this; }

    public String getWebsite() { return website; }
    public CompanyDto setWebsite(String website) { this.website = website; return this; }
}
