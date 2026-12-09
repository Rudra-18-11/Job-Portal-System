package com.luis.jobportal.dto;

import com.luis.jobportal.entity.Role;
import java.time.Instant;

public record UserProfileResponse(
        Long id,
        String fullName,
        String email,
        Role role,
        String companyName,
        String headline,
        String skills,
        String location,
        Instant createdAt
) {
}
