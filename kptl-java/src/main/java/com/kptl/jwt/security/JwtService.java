package com.kptl.jwt.security;

import java.security.Key;
import java.util.Date;

import lombok.extern.slf4j.Slf4j;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.kptl.entity.UserRole;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;



@Service
@Slf4j
public class JwtService {

	 @Value("${jwt.secret}")
	    private String secretKey;

	    @Value("${jwt.expiration}")
	    private long expiration;

    private Key getSignKey() {

        return Keys.hmacShaKeyFor(
        		secretKey.getBytes()
        );
    }

    public String generateToken(
            UserRole userRole) {
		log.info("[JwtServiceImpl] generateToken called");

        return Jwts.builder()

                .claim(
                        "email",
                        userRole.getUserMaster().getEmail()
                )

                .claim(
                        "userId",
                        userRole.getUserMaster().getUserId()
                )

                .claim(
                        "role",
                        userRole.getRoleMaster().getRoleName()
                )
                
                .claim(
                        "roleId",
                        userRole.getRoleMaster().getRoleId()
                )

//                .claim(
//                        "signupType",
//                        userRole.getUserMaster().getSignupType()
//                )

                .setIssuedAt(new Date())

//                .setExpiration(
//                        new Date(
//                                System.currentTimeMillis()
//                                        + 1000 * 60 * 60* 24
//                        )
//                )

                .signWith(
                        getSignKey(),
                        SignatureAlgorithm.HS256
                )

                .compact();
    }


    public Claims extractClaims(
            String token) {
		log.info("[JwtServiceImpl] extractClaims called");

        return Jwts.parserBuilder()

                .setSigningKey(getSignKey())

                .build()

                .parseClaimsJws(token)

                .getBody();
    }


    public String extractEmail(
            String token) {
		log.info("[JwtServiceImpl] extractEmail called");

        return extractClaims(token)
                .get("email", String.class);
    }


    public Long extractUserId(
            String token) {
		log.info("[JwtServiceImpl] extractUserId called");

        return extractClaims(token)
                .get("userId", Long.class);
    }


    public String extractRole(
            String token) {
		log.info("[JwtServiceImpl] extractRole called");

        return extractClaims(token)
                .get("role", String.class);
    }


//    public boolean isTokenValid(
//            String token) {
//
//        try {
//
//            return !isTokenExpired(token);
//
//        } catch (Exception e) {
//
//            return false;
//        }
//    }
    
    public boolean isTokenValid(String token) {
		log.info("[JwtServiceImpl] isTokenValid called");

        try {

            extractClaims(token);

            return true;

        } catch (Exception e) {

            return false;
        }
    }


//    public boolean isTokenExpired(
//            String token) {
//
//        return extractClaims(token)
//
//                .getExpiration()
//
//                .before(new Date());
//    }
}