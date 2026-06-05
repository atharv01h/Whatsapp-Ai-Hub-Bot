package com.whatsapp.aihub.exception;

public class AiProviderException extends RuntimeException {
    private final String provider;

    public AiProviderException(String provider, String message) {
        super(message);
        this.provider = provider;
    }

    public AiProviderException(String provider, String message, Throwable cause) {
        super(message, cause);
        this.provider = provider;
    }

    public String getProvider() {
        return provider;
    }
}
