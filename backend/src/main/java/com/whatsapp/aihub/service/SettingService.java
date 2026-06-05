package com.whatsapp.aihub.service;

import com.whatsapp.aihub.entity.Setting;
import com.whatsapp.aihub.repository.SettingRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class SettingService {

    private final SettingRepository settingRepository;

    public Optional<String> get(String key) {
        return settingRepository.findByKey(key).map(Setting::getValue);
    }

    public String get(String key, String defaultValue) {
        return settingRepository.findByKey(key).map(Setting::getValue).orElse(defaultValue);
    }

    public boolean getBoolean(String key, boolean defaultValue) {
        return settingRepository.findByKey(key)
                .map(s -> Boolean.parseBoolean(s.getValue())).orElse(defaultValue);
    }

    public int getInt(String key, int defaultValue) {
        return settingRepository.findByKey(key).map(s -> {
            try { return Integer.parseInt(s.getValue()); }
            catch (NumberFormatException e) { return defaultValue; }
        }).orElse(defaultValue);
    }

    public double getDouble(String key, double defaultValue) {
        return settingRepository.findByKey(key).map(s -> {
            try { return Double.parseDouble(s.getValue()); }
            catch (NumberFormatException e) { return defaultValue; }
        }).orElse(defaultValue);
    }

    @Transactional
    public void set(String key, String value) {
        settingRepository.findByKey(key).ifPresentOrElse(
                s -> { s.setValue(value); settingRepository.save(s); },
                () -> settingRepository.save(Setting.builder().key(key).value(value).type("string").build())
        );
    }

    @Transactional
    public void setAll(Map<String, String> settings) {
        settings.forEach(this::set);
    }

    public Map<String, String> getAll() {
        return settingRepository.findAll().stream()
                .collect(Collectors.toMap(Setting::getKey, s -> s.getValue() != null ? s.getValue() : ""));
    }
}
