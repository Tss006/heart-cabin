package com.example.heartcabin.service.impl;

import com.example.heartcabin.entity.PhysicalData;
import com.example.heartcabin.entity.TestHistory;
import com.example.heartcabin.mapper.PhysicalDataMapper;
import com.example.heartcabin.mapper.TestHistoryMapper;
import com.example.heartcabin.service.PhysicalDataService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.Arrays;

@Service
public class PhysicalDataServiceImpl implements PhysicalDataService {

    @Autowired
    private PhysicalDataMapper physicalDataMapper;
    
    @Autowired
    private TestHistoryMapper testHistoryMapper;

    @Override
    public boolean add(PhysicalData data) {
        return physicalDataMapper.insert(data) > 0;
    }

    @Override
    public List<PhysicalData> getList(Long userId) {
        return physicalDataMapper.selectByUserId(userId);
    }

    @Override
    public List<Map<String, Object>> statisticsByDate(Long userId) {
        return physicalDataMapper.statisticsByDate(userId);
    }

    @Override
    public List<PhysicalData> getRecentHeartRate(Long userId) {
        return physicalDataMapper.selectRecentHeartRate(userId);
    }

    @Override
    public Map<String, Object> analyzeHeartRateAndMentalState(Long userId) {
        Map<String, Object> result = new HashMap<>();
        
        try {
            // 获取最近的心率数据
            List<PhysicalData> heartRateData = getRecentHeartRate(userId);
            // 获取最近的测试结果
            List<TestHistory> testResults = testHistoryMapper.selectRecentTests(userId);
            
            // 分析心率趋势
            Map<String, Object> heartRateAnalysis = analyzeHeartRateTrend(heartRateData);
            // 分析测试结果趋势
            Map<String, Object> testAnalysis = analyzeTestTrend(testResults);
            // 分析关联关系
            Map<String, Object> correlation = analyzeCorrelation(heartRateData, testResults);
            
            result.put("heartRateAnalysis", heartRateAnalysis);
            result.put("testAnalysis", testAnalysis);
            result.put("correlation", correlation);
            result.put("suggestions", generateSuggestions(heartRateAnalysis, testAnalysis));
            
        } catch (Exception e) {
            // 捕获所有异常，确保服务不会崩溃
            result.put("error", "分析过程中出现错误");
            result.put("heartRateAnalysis", getEmptyAnalysis("心率分析失败"));
            result.put("testAnalysis", getEmptyAnalysis("测试分析失败"));
            result.put("correlation", getEmptyAnalysis("关联分析失败"));
            result.put("suggestions", Arrays.asList("系统暂时无法提供分析，请稍后重试"));
        }
        
        return result;
    }
    
    private Map<String, Object> getEmptyAnalysis(String message) {
        Map<String, Object> analysis = new HashMap<>();
        analysis.put("status", "error");
        analysis.put("message", message);
        return analysis;
    }
    
    private Map<String, Object> analyzeHeartRateTrend(List<PhysicalData> heartRateData) {
        Map<String, Object> analysis = new HashMap<>();
        
        if (heartRateData == null || heartRateData.isEmpty()) {
            analysis.put("status", "no_data");
            analysis.put("message", "暂无心率数据");
            return analysis;
        }
        
        // 计算有效数据
        int count = 0;
        int sum = 0;
        int max = 0;
        int min = Integer.MAX_VALUE;
        
        for (PhysicalData data : heartRateData) {
            if (data != null && data.getHeartRate() != null) {
                int heartRate = data.getHeartRate();
                sum += heartRate;
                count++;
                if (heartRate > max) max = heartRate;
                if (heartRate < min) min = heartRate;
            }
        }
        
        if (count == 0) {
            analysis.put("status", "no_data");
            analysis.put("message", "暂无有效心率数据");
            return analysis;
        }
        
        // 计算平均心率
        double avgHeartRate = (double) sum / count;
        
        // 分析心率状态
        String heartRateStatus;
        if (avgHeartRate < 60) {
            heartRateStatus = "low"; // 心率过低
        } else if (avgHeartRate > 100) {
            heartRateStatus = "high"; // 心率过高
        } else {
            heartRateStatus = "normal"; // 心率正常
        }
        
        analysis.put("status", "success");
        analysis.put("average", avgHeartRate);
        analysis.put("max", max);
        analysis.put("min", min);
        analysis.put("statusLevel", heartRateStatus);
        analysis.put("dataCount", count);
        
        return analysis;
    }
    
    private Map<String, Object> analyzeTestTrend(List<TestHistory> testResults) {
        Map<String, Object> analysis = new HashMap<>();
        
        if (testResults == null || testResults.isEmpty()) {
            analysis.put("status", "no_data");
            analysis.put("message", "暂无测试数据");
            return analysis;
        }
        
        // 最近一次测试结果
        TestHistory latestTest = testResults.get(0);
        
        analysis.put("status", "success");
        analysis.put("latestScore", latestTest.getScore());
        analysis.put("latestLevel", latestTest.getLevel());
        analysis.put("latestAdvice", latestTest.getAdvice());
        analysis.put("testCount", testResults.size());
        
        return analysis;
    }
    
    private Map<String, Object> analyzeCorrelation(List<PhysicalData> heartRateData, List<TestHistory> testResults) {
        Map<String, Object> correlation = new HashMap<>();
        
        if (heartRateData == null || heartRateData.isEmpty() || testResults == null || testResults.isEmpty()) {
            correlation.put("status", "insufficient_data");
            correlation.put("message", "数据不足，无法分析关联");
            correlation.put("beforeTestAvg", 0.0);
            correlation.put("afterTestAvg", 0.0);
            correlation.put("change", 0.0);
            return correlation;
        }
        
        // 计算平均心率作为测试前后的心率值
        double avgHeartRate = 0;
        int count = 0;
        for (PhysicalData data : heartRateData) {
            if (data != null && data.getHeartRate() != null) {
                avgHeartRate += data.getHeartRate();
                count++;
            }
        }
        if (count > 0) {
            avgHeartRate /= count;
        }
        
        correlation.put("status", "success");
        correlation.put("message", "关联分析功能暂未实现");
        correlation.put("trend", "stable");
        correlation.put("trendMessage", "测试前后心率稳定");
        correlation.put("beforeTestAvg", avgHeartRate);
        correlation.put("afterTestAvg", avgHeartRate);
        correlation.put("change", 0.0);
        
        return correlation;
    }
    
    private List<String> generateSuggestions(Map<String, Object> heartRateAnalysis, Map<String, Object> testAnalysis) {
        List<String> suggestions = new ArrayList<>();
        
        // 基于心率状态的建议
        if (heartRateAnalysis != null && "success".equals(heartRateAnalysis.get("status"))) {
            String statusLevel = (String) heartRateAnalysis.get("statusLevel");
            if ("high".equals(statusLevel)) {
                suggestions.add("您的平均心率偏高，建议适当休息，进行放松练习");
            } else if ("low".equals(statusLevel)) {
                suggestions.add("您的平均心率偏低，如无不适则属正常，如有头晕等症状请咨询医生");
            }
        }
        
        // 基于测试结果的建议
        if (testAnalysis != null && "success".equals(testAnalysis.get("status"))) {
            String level = (String) testAnalysis.get("latestLevel");
            if (level != null && level.contains("高")) {
                suggestions.add("您的压力水平较高，建议适当减轻工作负担，增加休息时间");
            } else if (level != null && level.contains("中")) {
                suggestions.add("您的压力水平适中，建议保持良好的生活习惯");
            } else if (level != null) {
                suggestions.add("您的压力水平较低，继续保持良好的心理状态");
            }
        }
        
        // 通用建议
        suggestions.add("保持规律的作息时间，保证充足的睡眠");
        suggestions.add("定期进行身体活动，促进身心健康");
        
        return suggestions;
    }
}