package com.minlight.music.controller;

import com.minlight.music.dto.RecommendationFeedResponse;
import com.minlight.music.service.RecommendationService;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping("/api/recommendations")
public class RecommendationController {

    private final RecommendationService recommendationService;

    public RecommendationController(RecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }

    @GetMapping
    public ResponseEntity<RecommendationFeedResponse> getRecommendations(
            @RequestParam(defaultValue = "24") @Min(1) @Max(50) int limit) {
        return ResponseEntity.ok(recommendationService.getRecommendations(limit));
    }
}
