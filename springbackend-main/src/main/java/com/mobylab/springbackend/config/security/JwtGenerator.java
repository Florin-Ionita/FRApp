package com.mobylab.springbackend.config.security;

import com.mobylab.springbackend.entity.User;
import com.mobylab.springbackend.repository.UserRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.stereotype.Component;

import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Component
public class JwtGenerator {

    @Value("${token.secret}")
    private String JWT_SECRET;
    @Value("${token.ttl}")
    private long JWT_EXPIRY;

    @Autowired
    private UserRepository userRepository;


    public String generateToken(Authentication authentication) {
        String email = authentication.getName();

        List<String> roles = authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList());

        Optional<User> userOpt = userRepository.findUserByEmail(email);
        String userId = userOpt.map(u -> u.getId().toString()).orElse("");
        String userName = userOpt.map(User::getUsername).orElse("");

        Date currentDate = new Date();
        Date expireDate = new Date(currentDate.getTime() + JWT_EXPIRY);
        return Jwts.builder()
                .setSubject(email)
                .claim("nameid", userId)
                .claim("name", userName)
                .claim("roles", roles)
                .setIssuedAt(new Date())
                .setIssuer("http://localhost:8090")
                .setExpiration(expireDate)
                .signWith(SignatureAlgorithm.HS512, JWT_SECRET)
                .compact();
    }

    public String getUsernameFromJWT(String token) {
        Claims claims = Jwts.parser()
                .setSigningKey(JWT_SECRET)
                .parseClaimsJws(token)
                .getBody();
        return claims.getSubject();
    }

    public boolean validateToken(String token) {
        try {
            Jwts.parser().setSigningKey(JWT_SECRET).parseClaimsJws(token);
            return true;
        } catch (Exception ex) {
            throw new AuthenticationCredentialsNotFoundException("JWT was expired or incorrect");
        }
    }
}
