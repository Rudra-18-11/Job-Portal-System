package com.luis.jobportal.service;

import com.luis.jobportal.dto.UpdateProfileRequest;
import com.luis.jobportal.dto.UserProfileResponse;
import com.luis.jobportal.entity.Role;
import com.luis.jobportal.entity.User;
import com.luis.jobportal.exception.BadRequestException;
import com.luis.jobportal.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final CurrentUserService currentUserService;

    public UserService(UserRepository userRepository, CurrentUserService currentUserService) {
        this.userRepository = userRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getCurrentProfile() {
        return DtoMapper.toUserProfile(currentUserService.getRequiredCurrentUser());
    }

    @Transactional
    public UserProfileResponse updateCurrentProfile(UpdateProfileRequest request) {
        User user = currentUserService.getRequiredCurrentUser();
        if (user.getRole() == Role.RECRUITER
                && (request.companyName() == null || request.companyName().isBlank())) {
            throw new BadRequestException("Company name is required for recruiter accounts");
        }

        user.setFullName(request.fullName().trim());
        user.setCompanyName(trimToNull(request.companyName()));
        user.setHeadline(trimToNull(request.headline()));
        user.setSkills(trimToNull(request.skills()));
        user.setLocation(trimToNull(request.location()));

        User updated = userRepository.save(user);
        return DtoMapper.toUserProfile(updated);
    }

    private static String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
