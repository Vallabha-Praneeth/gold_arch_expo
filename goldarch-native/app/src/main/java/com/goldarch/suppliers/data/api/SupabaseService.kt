package com.goldarch.suppliers.data.api

import com.goldarch.suppliers.domain.model.Activity
import com.goldarch.suppliers.domain.model.Category
import com.goldarch.suppliers.domain.model.Deal
import com.goldarch.suppliers.domain.model.Project
import com.goldarch.suppliers.domain.model.ProjectBomItem
import com.goldarch.suppliers.domain.model.Quote
import com.goldarch.suppliers.domain.model.Supplier
import com.goldarch.suppliers.domain.model.Task
import retrofit2.http.GET
import retrofit2.http.Query

interface SupabaseService {
    @GET("suppliers")
    suspend fun getSuppliers(@Query("select") select: String = "*"): List<Supplier>

    @GET("suppliers")
    suspend fun getSupplierById(
        @Query("id") filter: String,
        @Query("select") select: String = "*"
    ): List<Supplier>

    @GET("quotes")
    suspend fun getQuotes(@Query("select") select: String = "*"): List<Quote>

    @GET("quotes")
    suspend fun getQuoteById(
        @Query("id") filter: String,
        @Query("select") select: String = "*"
    ): List<Quote>

    @GET("project_bom_items")
    suspend fun getMaterials(@Query("select") select: String = "*"): List<ProjectBomItem>

    @GET("project_bom_items")
    suspend fun getMaterialById(
        @Query("id") filter: String,
        @Query("select") select: String = "*"
    ): List<ProjectBomItem>

    @GET("projects")
    suspend fun getProjects(@Query("select") select: String = "*"): List<Project>

    @GET("projects")
    suspend fun getProjectById(
        @Query("id") filter: String,
        @Query("select") select: String = "*"
    ): List<Project>

    @GET("deals")
    suspend fun getDeals(@Query("select") select: String = "*"): List<Deal>

    @GET("deals")
    suspend fun getDealById(
        @Query("id") filter: String,
        @Query("select") select: String = "*"
    ): List<Deal>

    @GET("categories")
    suspend fun getCategories(@Query("select") select: String = "*"): List<Category>

    @GET("tasks")
    suspend fun getTasks(@Query("select") select: String = "*"): List<Task>

    @GET("tasks")
    suspend fun getTaskById(
        @Query("id") filter: String,
        @Query("select") select: String = "*"
    ): List<Task>

    @GET("activities")
    suspend fun getActivities(@Query("select") select: String = "*"): List<Activity>

    @GET("activities")
    suspend fun getActivityById(
        @Query("id") filter: String,
        @Query("select") select: String = "*"
    ): List<Activity>
}
