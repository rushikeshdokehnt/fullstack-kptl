package com.kptl.serviceimpl;

import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.kptl.entity.UserMaster;
import com.kptl.entity.UserRole;
import com.kptl.exception.ResourceNotFoundException;
import com.kptl.repository.UserMasterRepository;
import com.kptl.repository.UserRoleRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Slf4j
public class CustomUserDetailsServiceImpl
        implements UserDetailsService {

    private final UserMasterRepository userRepository;
    private final UserRoleRepository userRolerepository;

    @Override
    public UserDetails loadUserByUsername(String email)
            throws UsernameNotFoundException {
		log.info("[CustomUserDetailsServiceImpl] loadUserByUsername called");

        UserMaster user =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new UsernameNotFoundException(
                                        "User not found"));

        UserRole userRole =
                userRolerepository
                        .findByUserMasterUserId(user.getUserId()).orElseThrow(()->new ResourceNotFoundException("Role not mapped for user"));

        String password =
                user.getPassword() != null
                        ? user.getPassword()
                        : "{noop}SOCIAL_LOGIN";

        return org.springframework.security.core.userdetails.User
                .builder()
                .username(user.getEmail())
                .password(password)
                .roles(userRole.getRoleMaster().getRoleName())
                .build();
    }
}