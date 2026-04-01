package com.mobylab.springbackend.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendDonationThresholdEmail(String to, String projectName, String companyName,
                                           BigDecimal amount, BigDecimal totalRaised, BigDecimal goalAmount) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject("Project '" + projectName + "' passed 50% of goal!");
            message.setText("Company " + companyName + " donated " + amount +
                    ". Total raised: " + totalRaised + "/" + goalAmount +
                    " (" + totalRaised.multiply(BigDecimal.valueOf(100)).divide(goalAmount, 2, java.math.RoundingMode.HALF_UP) + "%).");
            message.setFrom("noreply@fundraisingapp.com");
            mailSender.send(message);
            logger.info("Donation threshold email sent for project {}", projectName);
        } catch (Exception e) {
            logger.error("Failed to send donation threshold email for project {}: {}", projectName, e.getMessage());
        }
    }
}
