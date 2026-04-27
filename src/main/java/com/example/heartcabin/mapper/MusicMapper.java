package com.example.heartcabin.mapper;

import com.example.heartcabin.entity.Music;
import org.apache.ibatis.annotations.*;
import java.util.List;

public interface MusicMapper {
    @Select("SELECT * FROM music")
    List<Music> getAll();

    @Select("SELECT * FROM music WHERE type=#{type}")
    List<Music> getByType(String type);

    @Insert("INSERT INTO music (title, author, type, url, create_time) VALUES (#{title}, #{author}, #{type}, #{url}, #{create_time})")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    void save(Music music);

    @Delete("DELETE FROM music WHERE id=#{id}")
    void deleteById(Long id);

    @Select("SELECT * FROM music WHERE id=#{id}")
    Music getById(Long id);
}