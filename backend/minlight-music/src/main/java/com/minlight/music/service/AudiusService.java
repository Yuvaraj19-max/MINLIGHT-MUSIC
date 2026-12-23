
package com.minlight.music.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class AudiusService {

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    private static final String BASE_URL =
            "https://api.audius.co/v1";

    // Get one track
    public Map<String, Object> getTrack(String trackId) {

        if (trackId == null ||
                !trackId.matches("[A-Za-z0-9_-]+")) {
            throw new IllegalArgumentException(
                    "Invalid Audius track ID");
        }

        try {
            String url = BASE_URL + "/tracks/" + trackId;

            String json = restTemplate.getForObject(
                    url, String.class);

            JsonNode root = objectMapper.readTree(json);
            JsonNode track = root.path("data");

            if (track.isMissingNode() || track.isNull()) {
                throw new IllegalArgumentException(
                        "Audius track not found");
            }

            if (!track.path("is_streamable").asBoolean()) {
                throw new IllegalArgumentException(
                        "Track is not streamable");
            }

            return mapTrack(track);

        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException(
                    "Unable to fetch track from Audius: "
                            + e.getMessage(), e);
        }
    }

    // Get trending tracks
    public Map<String, Object> getTrendingTracks(
            int limit, int offset) {

        limit = validateLimit(limit);
        offset = Math.max(offset, 0);

        String url = UriComponentsBuilder
               .fromUriString(BASE_URL + "/tracks/trending")
                .queryParam("limit", limit)
                .queryParam("offset", offset)
                .build()
                .encode()
                .toUriString();

        return fetchTrackList(url, limit, offset);
    }

    // Search tracks
    public Map<String, Object> searchTracks(
            String query, int limit, int offset) {

        if (query == null || query.isBlank()) {
            throw new IllegalArgumentException(
                    "Search query cannot be empty");
        }

        limit = validateLimit(limit);
        offset = Math.max(offset, 0);

        String url = UriComponentsBuilder
               .fromUriString(BASE_URL + "/tracks/search")  
                .queryParam("query", query.trim())
                .queryParam("limit", limit)
                .queryParam("offset", offset)
                .build()
                .encode()
                .toUriString();

        return fetchTrackList(url, limit, offset);
    }

    // Common method for fetching multiple tracks
    private Map<String, Object> fetchTrackList(
            String url, int limit, int offset) {

        try {
            String json = restTemplate.getForObject(
                    url, String.class);

            JsonNode root = objectMapper.readTree(json);
            JsonNode tracks = root.path("data");

            List<Map<String, Object>> result =
                    new ArrayList<>();

            if (tracks.isArray()) {
                for (JsonNode track : tracks) {

                    if (!track.path("is_streamable")
                            .asBoolean(false)) {
                        continue;
                    }

                    result.add(mapTrack(track));
                }
            }

            Map<String, Object> response =
                    new LinkedHashMap<>();

            response.put("tracks", result);
            response.put("limit", limit);
            response.put("offset", offset);
            response.put("hasMore",
                    tracks.isArray() && tracks.size() >= limit);

            return response;

        } catch (Exception e) {
            throw new RuntimeException(
                    "Unable to fetch Audius tracks: "
                            + e.getMessage(), e);
        }
    }

    // Convert Audius track JSON into our app format
    private Map<String, Object> mapTrack(JsonNode track) {

        JsonNode user = track.path("user");
        JsonNode artwork = track.path("artwork");

        String artist = user.path("name").asText("");

        if (artist.isBlank()) {
            artist = user.path("handle")
                    .asText("Unknown Artist");
        }

        String cover = artwork.path("480x480").asText("");

        if (cover.isBlank()) {
            cover = artwork.path("1000x1000").asText("");
        }

        if (cover.isBlank()) {
            cover = artwork.path("150x150").asText("");
        }

        String trackId = track.path("id").asText();

        Map<String, Object> result = new LinkedHashMap<>();

        result.put("externalId", trackId);
        result.put("title", track.path("title").asText());
        result.put("artistName", artist);
        result.put("coverImage", cover);
        result.put("audioUrl",
                BASE_URL + "/tracks/" + trackId + "/stream");
        result.put("durationSeconds",
                track.path("duration").asInt(0));
        result.put("source", "AUDIUS");
        result.put("permalink",
                track.path("permalink").asText());

        return result;
    }

    private int validateLimit(int limit) {
        return Math.max(1, Math.min(limit, 50));
    }
}
