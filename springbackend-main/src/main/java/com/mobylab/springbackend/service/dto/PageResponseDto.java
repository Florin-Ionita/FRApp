package com.mobylab.springbackend.service.dto;

import java.util.List;

public class PageResponseDto<T> {

    private List<T> content;
    private int page;
    private int pageSize;
    private long totalElements;
    private int totalPages;

    public List<T> getContent() { return content; }
    public PageResponseDto<T> setContent(List<T> content) { this.content = content; return this; }

    public int getPage() { return page; }
    public PageResponseDto<T> setPage(int page) { this.page = page; return this; }

    public int getPageSize() { return pageSize; }
    public PageResponseDto<T> setPageSize(int pageSize) { this.pageSize = pageSize; return this; }

    public long getTotalElements() { return totalElements; }
    public PageResponseDto<T> setTotalElements(long totalElements) { this.totalElements = totalElements; return this; }

    public int getTotalPages() { return totalPages; }
    public PageResponseDto<T> setTotalPages(int totalPages) { this.totalPages = totalPages; return this; }
}
