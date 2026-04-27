package com.example.heartcabin.controller;

import com.example.heartcabin.common.Result;
import com.example.heartcabin.entity.PhysicalData;
import com.example.heartcabin.service.PhysicalDataService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Random;
import java.util.Map;
import java.util.HashMap;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@RestController
@RequestMapping("/report")
public class PhysicalDataController {

    @Autowired
    private PhysicalDataService physicalDataService;

    // 新增生理数据（手环上传）
    @PostMapping("/add")
    public Result<?> add(@RequestBody PhysicalData data) {
        if (data.getRecordDate() == null || data.getRecordDate().trim().isEmpty()) {
            data.setRecordDate(LocalDate.now().toString());
        }
        if (data.getDataSource() == null || data.getDataSource().trim().isEmpty()) {
            data.setDataSource("manual");
        }
        boolean ok = physicalDataService.add(data);
        return ok ? Result.success("上传成功", null) : Result.fail("上传失败");
    }

    // 查询我的所有数据
    @GetMapping("/data")
    public Result<List<PhysicalData>> getData(@RequestParam Long userId) {
        List<PhysicalData> list = physicalDataService.getList(userId);
        return Result.success("查询成功", list);
    }

    // 按日期统计（给ECharts折线图）
    @GetMapping("/statistics")
    public Result<List<Map<String, Object>>> statistics(@RequestParam Long userId) {
        List<Map<String, Object>> list = physicalDataService.statisticsByDate(userId);
        return Result.success("统计成功", list);
    }
    
    // 心率与心理状态关联分析
    @GetMapping("/analysis/heart-rate")
    public Result<Map<String, Object>> analyzeHeartRateAndMentalState(@RequestParam Long userId) {
        Map<String, Object> analysis = physicalDataService.analyzeHeartRateAndMentalState(userId);
        return Result.success("分析成功", analysis);
    }
    
    // 模拟小米手环实时数据（物联网演示专用）
    @GetMapping("/simulate/realtime")
    public Result getRealtimeSimulateData() {
        Random random = new Random();
        Map<String, Object> data = new HashMap<>();

        data.put("deviceName", "小米手环 9 Pro");
        data.put("heartRate", 60 + random.nextInt(40));
        data.put("steps", 6000 + random.nextInt(6000));
        data.put("sleepHours", 5.5 + random.nextDouble() * 3);
        data.put("battery", 70 + random.nextInt(30));
        data.put("syncTime", LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));

        return Result.success(data);
    }
    
    // 保存心率分析数据
    @PostMapping("/save-heart-rate-analysis")
    public Result<?> saveHeartRateAnalysis(@RequestBody Map<String, Object> request) {
        try {
            // 从请求中获取用户ID和心率分析数据
            Long userId = Long.parseLong(request.get("userId").toString());
            Map<String, Object> heartRateData = (Map<String, Object>) request.get("heartRateData");
            
            // 这里可以根据需要将数据保存到数据库
            // 目前我们只是记录日志，实际应用中需要实现具体的保存逻辑
            System.out.println("保存心率分析数据 for user " + userId + ": " + heartRateData);
            
            // 可以在这里添加保存到数据库的逻辑
            // 例如：physicalDataService.saveHeartRateAnalysis(userId, heartRateData);
            
            return Result.success("心率分析数据保存成功");
        } catch (Exception e) {
            e.printStackTrace();
            return Result.fail("心率分析数据保存失败: " + e.getMessage());
        }
    }
}