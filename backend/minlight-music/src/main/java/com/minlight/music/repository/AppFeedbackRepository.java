package com.minlight.music.repository;

import com.minlight.music.entity.AppFeedback;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AppFeedbackRepository extends JpaRepository<AppFeedback, Long> {
    List<AppFeedback> findAllByOrderByCreatedAtDesc();
}
