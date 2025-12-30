package com.goldarch.suppliers.data.repository

import com.goldarch.suppliers.data.api.SupabaseService
import com.goldarch.suppliers.domain.model.Activity
import com.goldarch.suppliers.domain.model.Category
import com.goldarch.suppliers.domain.model.Deal
import com.goldarch.suppliers.domain.model.Project
import com.goldarch.suppliers.domain.model.ProjectBomItem
import com.goldarch.suppliers.domain.model.Quote
import com.goldarch.suppliers.domain.model.Supplier
import com.goldarch.suppliers.domain.model.Task
import com.goldarch.suppliers.domain.repository.SupabaseRepository

class SupabaseRepositoryImpl(private val service: SupabaseService) : SupabaseRepository {
    override suspend fun getSuppliers(): List<Supplier> = service.getSuppliers()

    override suspend fun getSupplier(id: String): Supplier? {
        val result = service.getSupplierById(filter = "eq.$id")
        return result.firstOrNull()
    }

    override suspend fun getQuotes(): List<Quote> = service.getQuotes()

    override suspend fun getQuote(id: String): Quote? {
        val result = service.getQuoteById(filter = "eq.$id")
        return result.firstOrNull()
    }

    override suspend fun getProjects(): List<Project> = service.getProjects()

    override suspend fun getProject(id: String): Project? {
        val result = service.getProjectById(filter = "eq.$id")
        return result.firstOrNull()
    }

    override suspend fun getDeals(): List<Deal> = service.getDeals()

    override suspend fun getDeal(id: String): Deal? {
        val result = service.getDealById(filter = "eq.$id")
        return result.firstOrNull()
    }

    override suspend fun getMaterials(): List<ProjectBomItem> = service.getMaterials()

    override suspend fun getMaterial(id: String): ProjectBomItem? {
        val result = service.getMaterialById(filter = "eq.$id")
        return result.firstOrNull()
    }

    override suspend fun getCategories(): List<Category> = service.getCategories()

    override suspend fun getTasks(): List<Task> = service.getTasks()

    override suspend fun getTask(id: String): Task? {
        val result = service.getTaskById(filter = "eq.$id")
        return result.firstOrNull()
    }

    override suspend fun getActivities(): List<Activity> = service.getActivities()

    override suspend fun getActivity(id: String): Activity? {
        val result = service.getActivityById(filter = "eq.$id")
        return result.firstOrNull()
    }
}
