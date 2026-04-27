package com.example.heartcabin.controller;

import com.example.heartcabin.common.Result;
import com.example.heartcabin.entity.Music;
import com.example.heartcabin.service.MusicService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/music")
public class MusicController {

    @Autowired
    private MusicService musicService;

    private String getMusicFolderPath() {
        return System.getProperty("user.dir") + "/src/main/resources/static/music/";
    }

    @GetMapping("/all")
    public Result<List<Music>> getAll() {
        return Result.success("获取音乐列表成功", musicService.getAll());
    }

    @GetMapping("/type")
    public Result<List<Music>> getByType(@RequestParam String type) {
        return Result.success("获取分类音乐成功", musicService.getByType(type));
    }

    @GetMapping("/recommend")
    public Result<List<Music>> recommend(@RequestParam Integer totalScore) {
        String type;
        if (totalScore <= 25) {
            type = "relax";
        } else if (totalScore <= 40) {
            type = "light";
        } else if (totalScore <= 55) {
            type = "relieve";
        } else {
            type = "calm";
        }
        return getByType(type);
    }

    @PostMapping("/upload")
    public Result<String> uploadMusic(@RequestParam("file") MultipartFile file, @RequestParam("type") String type, @RequestParam("name") String name) {
        if (file.isEmpty()) {
            return Result.fail(400, "请选择文件");
        }

        String fileName = file.getOriginalFilename();
        if (fileName == null || !fileName.endsWith(".mp3")) {
            return Result.fail(400, "请上传MP3格式的音乐文件");
        }

        // 构建文件名：类型_名称.mp3
        String newFileName = type + "_" + name + ".mp3";

        String folderPath = getMusicFolderPath();
        File folder = new File(folderPath);
        if (!folder.exists()) {
            folder.mkdirs();
        }

        File dest = new File(folderPath + newFileName);
        try {
            file.transferTo(dest);
            // 保存到数据库
            Music music = new Music();
            music.setTitle(name);
            music.setAuthor("未知作者"); // 可以根据需要从前端获取
            music.setType(type);
            music.setUrl("/music/" + newFileName);
            music.setCreate_time(LocalDateTime.now());
            musicService.save(music);
            return Result.success("上传成功");
        } catch (IOException e) {
            e.printStackTrace();
            return Result.fail(500, "上传失败: " + e.getMessage());
        }
    }

    @DeleteMapping("/delete")
    public Result<String> deleteMusic(@RequestParam Long id) {
        if (id == null) {
            return Result.fail(400, "请提供音乐ID");
        }

        try {
            // 从数据库获取音乐信息
            Music music = musicService.getById(id);
            if (music == null) {
                return Result.fail(404, "音乐不存在");
            }

            // 删除音乐文件
            String fileName = music.getUrl().replace("/music/", "");
            String filePath = getMusicFolderPath() + fileName;
            File file = new File(filePath);
            if (file.exists()) {
                file.delete();
            }

            // 从数据库删除
            musicService.deleteById(id);
            return Result.success("删除成功");
        } catch (Exception e) {
            e.printStackTrace();
            return Result.fail(500, "删除失败: " + e.getMessage());
        }
    }
}