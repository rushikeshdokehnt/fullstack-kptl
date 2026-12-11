package com.kptl.jwt.security;

import java.io.IOException;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class JwtAuthFilter extends OncePerRequestFilter {

	private final JwtService jwtService;

	private final UserDetailsService userDetailsService;

	@Override
	protected void doFilterInternal(

			HttpServletRequest request,

			HttpServletResponse response,

			FilterChain filterChain)

			throws ServletException, IOException {

		String authHeader = request.getHeader("Authorization");

		if (authHeader == null ||

				!authHeader.startsWith("Bearer ")) {

			filterChain.doFilter(request, response);

			return;
		}

		String token = authHeader.substring(7);

		if (!jwtService.isTokenValid(token)) {

			filterChain.doFilter(request, response);

			return;
		}

		String email = jwtService.extractEmail(token);

		Long userId = jwtService.extractUserId(token);

		String role = jwtService.extractRole(token);

		UserDetails user = userDetailsService.loadUserByUsername(email);

		request.setAttribute("userId", userId);

		request.setAttribute("email", email);

		request.setAttribute("role", role);

		UsernamePasswordAuthenticationToken auth =

				new UsernamePasswordAuthenticationToken(

						user,

						null,

						user.getAuthorities());

		SecurityContextHolder.getContext()

				.setAuthentication(auth);

		filterChain.doFilter(request, response);
	}
}