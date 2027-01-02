
package com.minlight.music.dto;

import java.util.Set;

public class UserProfileResponse {

    private Long id;
    private String name;
    private String email;
    private String profileImage;
    private Set<String> roles;

    public UserProfileResponse(
            Long id,
            String name,
            String email,
            String profileImage,
            Set<String> roles) {

        this.id = id;
        this.name = name;
        this.email = email;
        this.profileImage = profileImage;
        this.roles = roles;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getProfileImage() {
        return profileImage;
    }

    public Set<String> getRoles() {
        return roles;
    }
}
