
package com.minlight.music.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class YouTubeService {

    @Value("${youtube.api.key:}")
    private String apiKey;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    private static final String BASE_URL =
            "https://www.googleapis.com/youtube/v3/search";

    public Map<String, Object> searchSongs(
            String query,
            String language,
            int maxResults,
            String pageToken) {

        if (query == null || query.isBlank()) {
            throw new IllegalArgumentException(
                    "Search query cannot be empty");
        }

        int limit = Math.max(1, Math.min(maxResults, 50));

        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException(
                    "YouTube integration is not configured. Set YOUTUBE_API_KEY on the backend.");
        }

        try {

            String selectedLanguage =
                    language == null || language.isBlank()
                            ? "All"
                            : language.trim();

            String searchQuery =
                    selectedLanguage.equalsIgnoreCase("All")
                            ? query.trim() + " songs"
                            : query.trim() + " " + selectedLanguage + " songs";

            UriComponentsBuilder urlBuilder =
                    UriComponentsBuilder
                            .fromUriString(BASE_URL)
                            .queryParam("part", "snippet")
                            .queryParam("type", "video")
                            .queryParam("videoEmbeddable", "true")
                            .queryParam("regionCode", "IN")
                            .queryParam("q", searchQuery)
                            .queryParam("maxResults", limit)
                            .queryParam("key", apiKey);

            if (pageToken != null && !pageToken.isBlank()) {
                urlBuilder.queryParam("pageToken", pageToken);
            }

            String url = urlBuilder
                    .build()
                    .encode()
                    .toUriString();

            String json = restTemplate.getForObject(
                    url, String.class);

            JsonNode root = objectMapper.readTree(json);
            JsonNode items = root.path("items");

            List<Map<String, Object>> songs =
                    new ArrayList<>();

            if (items.isArray()) {

                for (JsonNode item : items) {

                    JsonNode id = item.path("id");
                    JsonNode snippet = item.path("snippet");

                    String videoId =
                            id.path("videoId").asText("");

                    if (videoId.isBlank()) {
                        continue;
                    }

                    JsonNode thumbnails =
                            snippet.path("thumbnails");

                    String image = thumbnails
                            .path("high")
                            .path("url")
                            .asText("");

                    if (image.isBlank()) {
                        image = thumbnails
                                .path("medium")
                                .path("url")
                                .asText("");
                    }

                    if (image.isBlank()) {
                        image = thumbnails
                                .path("default")
                                .path("url")
                                .asText("");
                    }

                    Map<String, Object> song =
                            new LinkedHashMap<>();

                    song.put("externalId", videoId);
                    song.put("title",
                            snippet.path("title").asText());
                    song.put("artistName",
                            snippet.path("channelTitle").asText());
                    song.put("coverImage", image);
                    song.put("embedUrl",
                            "https://www.youtube.com/embed/" + videoId);
                    song.put("source", "YOUTUBE");

                    songs.add(song);
                }
            }

            Map<String, Object> response =
                    new LinkedHashMap<>();

            response.put("songs", songs);

            response.put("totalResults",
                    root.path("pageInfo")
                            .path("totalResults")
                            .asInt(0));

            response.put("nextPageToken",
                    root.path("nextPageToken").asText(""));

            return response;

        } catch (Exception e) {

            e.printStackTrace();

            throw new RuntimeException(
                    "Unable to search YouTube songs: "
                            + e.getMessage(), e);
        }
    }
}
