package com.goldarch.suppliers.domain.repository

import com.goldarch.suppliers.domain.model.Activity
import com.goldarch.suppliers.domain.model.Category
import com.goldarch.suppliers.domain.model.Deal
import com.goldarch.suppliers.domain.model.Project
import com.goldarch.suppliers.domain.model.ProjectBomItem
import com.goldarch.suppliers.domain.model.Quote
import com.goldarch.suppliers.domain.model.Supplier
import com.goldarch.suppliers.domain.model.Task

interface SupabaseRepository {
    suspend fun getSuppliers(): List<Supplier>
    suspend fun getSupplier(id: String): Supplier?
    suspend fun getQuotes(): List<Quote>
    suspend fun getQuote(id: String): Quote?
    suspend fun getProjects(): List<Project>
    suspend fun getProject(id: String): Project?
    suspend fun getDeals(): List<Deal>
    suspend fun getDeal(id: String): Deal?
    suspend fun getMaterials(): List<ProjectBomItem>
    suspend fun getMaterial(id: String): ProjectBomItem?
    suspend fun getCategories(): List<Category>
    suspend fun getTasks(): List<Task>
    suspend fun getTask(id: String): Task?
    suspend fun getActivities(): List<Activity>
    suspend fun getActivity(id: String): Activity?
}
