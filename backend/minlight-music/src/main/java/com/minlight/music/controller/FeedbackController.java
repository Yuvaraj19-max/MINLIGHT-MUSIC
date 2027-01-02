package com.minlight.music.controller;

import com.minlight.music.dto.FeedbackRequest;
import com.minlight.music.dto.FeedbackResponse;
import com.minlight.music.entity.AppFeedback;
import com.minlight.music.repository.AppFeedbackRepository;
import com.minlight.music.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@RestController
@RequestMapping("/api/feedback")
public class FeedbackController {
    private final AppFeedbackRepository feedbackRepository;
    private final UserRepository userRepository;

    public FeedbackController(AppFeedbackRepository feedbackRepository, UserRepository userRepository) {
        this.feedbackRepository = feedbackRepository;
        this.userRepository = userRepository;
    }

    @PostMapping
    public ResponseEntity<FeedbackResponse> submit(
            @Valid @RequestBody FeedbackRequest request,
            Authentication authentication) {
        var user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        AppFeedback feedback = new AppFeedback();
        feedback.setUser(user);
        feedback.setRelationshipToYuvaraj(request.relationshipToYuvaraj().trim());
        feedback.setComment(request.comment().trim());
        AppFeedback saved = feedbackRepository.save(feedback);
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(saved));
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<List<FeedbackResponse>> getAll() {
        return ResponseEntity.ok(feedbackRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(this::toResponse).toList());
    }

    private FeedbackResponse toResponse(AppFeedback feedback) {
        return new FeedbackResponse(
                feedback.getId(),
                feedback.getUser().getId(),
                feedback.getUser().getName(),
                feedback.getUser().getEmail(),
                feedback.getRelationshipToYuvaraj(),
                feedback.getComment(),
                feedback.getCreatedAt());
    }
}
