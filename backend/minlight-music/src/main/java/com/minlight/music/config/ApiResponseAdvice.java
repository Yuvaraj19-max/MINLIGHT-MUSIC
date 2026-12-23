
package com.minlight.music.config;

import com.minlight.music.dto.ApiResponse;
import org.springframework.core.MethodParameter;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.converter.HttpMessageConverter;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.mvc.method.annotation.ResponseBodyAdvice;

import java.util.Map;

@RestControllerAdvice
public class ApiResponseAdvice implements ResponseBodyAdvice<Object> {

    @Override
    public boolean supports(
            MethodParameter returnType,
            Class<? extends HttpMessageConverter<?>> converterType) {
        return true;
    }

    @Override
    public Object beforeBodyWrite(
            Object body,
            MethodParameter returnType,
            MediaType contentType,
            Class<? extends HttpMessageConverter<?>> converterType,
            ServerHttpRequest request,
            ServerHttpResponse response) {

        String path = request.getURI().getPath();

        // Exclude audio streaming endpoint from ApiResponse wrapping
        if (path.matches("/api/songs/\\d+/audio")) {
            return body;
        }

        if (body == null
                || body instanceof ApiResponse<?>
                || body instanceof Resource
                || body instanceof byte[]
                || body instanceof String) {
            return body;
        }

        if (body instanceof Map<?, ?> map && map.containsKey("error")) {
            Object message = map.containsKey("message")
                    ? map.get("message")
                    : "Request failed";

            return ApiResponse.failure(String.valueOf(message), body);
        }

        return ApiResponse.success(body);
    }
}
