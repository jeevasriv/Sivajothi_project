package com.sj.config;

import com.sj.entity.Account;
import com.sj.repository.AccountRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {
  @Bean
  PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(); }

  @Bean
  UserDetailsService userDetailsService(AccountRepository accounts, PasswordEncoder encoder,
      @Value("${APP_PASSWORD:Sivajothi@123}") String staffPassword,
      @Value("${ADMIN_USERNAME:Admin1234@gmail.com}") String adminUsername,
      @Value("${ADMIN_PASSWORD:}") String adminPassword) {
    if (adminPassword.isBlank()) {
      throw new IllegalStateException("ADMIN_PASSWORD must be set before the application can start.");
    }
    var team = new InMemoryUserDetailsManager(
        User.withUsername(adminUsername.toLowerCase(java.util.Locale.ROOT)).password(encoder.encode(adminPassword)).roles("ADMIN").build(),
        User.withUsername("staff").password(encoder.encode(staffPassword)).roles("STORE", "SALES").build());
    return username -> {
      if (team.userExists(username)) return team.loadUserByUsername(username);
      Account account = accounts.findById(username.toLowerCase()).orElseThrow(() -> new UsernameNotFoundException(username));
      return User.withUsername(account.email).password(account.passwordHash).disabled(Boolean.FALSE.equals(account.active)).roles("CUSTOMER").build();
    };
  }

  @Bean
  AuthenticationProvider authenticationProvider(UserDetailsService users, PasswordEncoder encoder) {
    DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
    provider.setUserDetailsService(users);
    provider.setPasswordEncoder(encoder);
    return provider;
  }

  @Bean
  SecurityFilterChain security(HttpSecurity http) throws Exception {
    return http.csrf(csrf -> csrf.disable())
        .httpBasic(Customizer.withDefaults())
        .authorizeHttpRequests(auth -> auth
            .requestMatchers("/api/admin/**").hasRole("ADMIN")
            .requestMatchers("/api/blogs/**", "/api/content", "/api/enquiries", "/api/media/**").permitAll()
            .requestMatchers("/api/products", "/api/products/**").permitAll()
            .requestMatchers("/api/quotations", "/api/register").permitAll()
            .requestMatchers("/error").permitAll()
            .anyRequest().authenticated())
        .build();
  }
}
